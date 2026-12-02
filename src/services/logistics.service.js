'use strict';
const config = require('../config');
const { getDb, tx, now } = require('../db');
const { AppError, badRequest, notFound, conflict } = require('../lib/errors');
const { verify: verifyHmac } = require('../lib/sign');
const adapters = require('../integrations/logistics');
const orders = require('./order.service');
const { safeJsonParse } = require('../lib/validate');

const STATUS_LABEL = {
  created: '待揽收',
  picked_up: '已揽收',
  in_transit: '运输中',
  out_for_delivery: '派送中',
  delivered: '已签收',
  exception: '异常',
};

function tracking(userId, orderNoValue) {
  const order = orders.detail(orderNoValue, { userId });
  if (!order.shipment) {
    return { orderNo: order.orderNo, status: 'awaiting_shipment', shipment: null, timeline: [] };
  }
  return {
    orderNo: order.orderNo,
    status: order.shipment.status,
    statusLabel: STATUS_LABEL[order.shipment.status] || order.shipment.status,
    shipment: order.shipment,
    timeline: order.shipment.events.map((e) => ({ ...e, label: STATUS_LABEL[e.status] || e.status })),
  };
}

/** 承运商轨迹回调：验签 → 幂等 → 追加轨迹 → 联动订单状态 */
function handleWebhook(provider, { rawBody, signature }) {
  const db = getDb();
  if (config.logistics.driver !== provider) {
    throw badRequest(`当前物流驱动为 ${config.logistics.driver}，不接受 ${provider} 的回调`);
  }
  const checked = verifyHmac(config.logistics.mock.secret, rawBody, signature);
  if (!checked.ok) throw new AppError(401, 'INVALID_SIGNATURE', `物流回调验签失败：${checked.reason}`);

  let payload;
  try { payload = JSON.parse(rawBody); } catch { throw badRequest('物流回调不是合法 JSON'); }

  const events = Array.isArray(payload.events)
    ? payload.events
    : [{ trackingNo: payload.trackingNo, status: payload.status, description: payload.description, location: payload.location, happenedAt: payload.happenedAt }];

  if (!events.length) throw badRequest('物流回调缺少轨迹');
  if (!payload.eventId) throw badRequest('物流回调缺少 eventId');

  const key = `logistics:${payload.eventId}`;
  if (db.prepare('SELECT 1 FROM gateway_events WHERE id = ?').get(key)) {
    return { handled: true, duplicated: true };
  }

  let last = null;
  tx((handle) => {
    for (const e of events) {
      if (!e.trackingNo) throw badRequest('物流轨迹缺少 trackingNo');
      if (!STATUS_LABEL[e.status]) throw badRequest(`未知物流状态：${e.status}`);
      orders.addShipmentEvent(handle, e.trackingNo, {
        status: e.status,
        description: e.description || STATUS_LABEL[e.status],
        location: e.location || '',
        happenedAt: e.happenedAt || now(),
      });
      last = e;
    }
    handle.prepare('INSERT INTO gateway_events (id, provider, topic, payload, received_at) VALUES (?,?,?,?,?)')
      .run(key, provider, 'logistics', rawBody, now());
  });

  return { handled: true, duplicated: false, trackingNo: last && last.trackingNo, status: last && last.status };
}

/** Mock 承运商推进一条轨迹（运营台 / 承运商控制台） */
function advance(trackingNoValue) {
  const db = getDb();
  const shipment = db.prepare('SELECT * FROM shipments WHERE tracking_no = ?').get(trackingNoValue);
  if (!shipment) throw notFound('运单不存在');
  const order = db.prepare('SELECT receiver_json FROM orders WHERE id = ?').get(shipment.order_id);
  const event = adapters.nextEvent(trackingNoValue, safeJsonParse(order?.receiver_json, {}));
  if (!event) throw conflict('SHIPMENT_COMPLETED', '该运单已签收，无更多轨迹');

  tx((handle) => {
    orders.addShipmentEvent(handle, trackingNoValue, event);
  });

  const s = db.prepare('SELECT status FROM shipments WHERE tracking_no = ?').get(trackingNoValue);
  return { trackingNo: trackingNoValue, event, shipmentStatus: s.status };
}

function listShipments({ limit = 30 } = {}) {
  const db = getDb();
  return db.prepare(`
    SELECT sh.*, o.order_no FROM shipments sh JOIN orders o ON o.id = sh.order_id
    ORDER BY sh.created_at DESC LIMIT ?`).all(limit).map((s) => ({
    orderNo: s.order_no,
    carrier: s.carrier,
    carrierName: s.carrier_name,
    trackingNo: s.tracking_no,
    status: s.status,
    statusLabel: STATUS_LABEL[s.status] || s.status,
    createdAt: s.created_at,
  }));
}

function shipmentDetail(trackingNoValue) {
  const db = getDb();
  const s = db.prepare('SELECT sh.*, o.order_no FROM shipments sh JOIN orders o ON o.id = sh.order_id WHERE sh.tracking_no = ?').get(trackingNoValue);
  if (!s) throw notFound('运单不存在');
  const events = db.prepare('SELECT * FROM shipment_events WHERE shipment_id = ? ORDER BY happened_at ASC').all(s.id);
  return {
    orderNo: s.order_no,
    carrier: s.carrier,
    carrierName: s.carrier_name,
    trackingNo: s.tracking_no,
    status: s.status,
    statusLabel: STATUS_LABEL[s.status] || s.status,
    events: events.map((e) => ({
      status: e.status, label: STATUS_LABEL[e.status] || e.status,
      description: e.description, location: e.location, happenedAt: e.happened_at,
    })),
  };
}

module.exports = { tracking, handleWebhook, advance, listShipments, shipmentDetail, STATUS_LABEL };
