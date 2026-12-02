'use strict';
const config = require('../config');
const { getDb, tx, now, uuid } = require('../db');
const { badRequest, notFound, forbidden, conflict, unprocessable } = require('../lib/errors');
const cart = require('./cart.service');
const logistics = require('../integrations/logistics');
const { orderNo, refundNo, trackingNo } = require('../lib/ids');
const { safeJsonParse } = require('../lib/validate');

const TTL_MS = config.commerce.orderTtlMinutes * 60 * 1000;

function autoCancelExpired(db = getDb()) {
  const rows = db.prepare("SELECT * FROM orders WHERE status = 'pending_payment' AND expires_at IS NOT NULL AND expires_at < ?").all(now());
  for (const row of rows) {
    cancelOrder(db, row, '超时未支付');
  }
  return rows.length;
}

function restoreStock(db, orderId, reason) {
  const items = db.prepare('SELECT sku_id, qty FROM order_items WHERE order_id = ?').all(orderId);
  for (const it of items) {
    db.prepare('UPDATE skus SET stock = stock + ? WHERE id = ?').run(it.qty, it.sku_id);
    db.prepare('INSERT INTO inventory_logs (id, sku_id, delta, reason, order_id, created_at) VALUES (?,?,?,?,?,?)')
      .run(uuid(), it.sku_id, it.qty, reason, orderId, now());
  }
}

function cancelOrder(db, order, reason) {
  const ts = now();
  db.prepare("UPDATE orders SET status = 'cancelled', cancelled_at = ?, updated_at = ? WHERE id = ? AND status = 'pending_payment'")
    .run(ts, ts, order.id);
  restoreStock(db, order.id, `cancel:${reason}`);
  if (order.coupon_code) {
    db.prepare('UPDATE coupons SET used_count = MAX(0, used_count - 1) WHERE code = ?').run(order.coupon_code);
  }
}

function create({ user, items, address, couponCode, remark, idempotencyKey }) {
  const db = getDb();

  // 幂等：同一用户同一键重复提交直接返回原订单
  if (idempotencyKey) {
    const existed = db.prepare('SELECT order_no FROM orders WHERE user_id = ? AND idempotency_key = ?').get(user.id, idempotencyKey);
    if (existed) return { order: detail(existed.order_no, { userId: user.id }), replayed: true };
  }

  return tx((handle) => {
    const q = cart.quote({ items, couponCode, province: address.province });
    const ts = now();
    const id = uuid();
    const no = orderNo();
    const expiresAt = new Date(Date.now() + TTL_MS).toISOString();

    const dec = handle.prepare('UPDATE skus SET stock = stock - ? WHERE id = ? AND stock >= ?');
    for (const line of q.lines) {
      const r = dec.run(line.qty, line.skuId, line.qty);
      if (r.changes !== 1) {
        throw unprocessable('OUT_OF_STOCK', `「${line.name}」库存不足，请调整数量`, { skuId: line.skuId });
      }
    }

    if (q.coupon) {
      const c = handle.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ? AND used_count < max_uses').run(q.coupon.code);
      if (c.changes !== 1) throw unprocessable('COUPON_EXHAUSTED', '优惠码已被领完');
    }

    handle.prepare(`INSERT INTO orders
      (id, order_no, user_id, status, subtotal_cents, shipping_cents, discount_cents, total_cents, currency,
       coupon_code, receiver_json, remark, idempotency_key, expires_at, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(id, no, user.id, 'pending_payment', q.subtotalCents, q.shippingCents, q.discountCents, q.totalCents,
        q.currency, q.coupon ? q.coupon.code : null, JSON.stringify(address), remark || null,
        idempotencyKey || null, expiresAt, ts, ts);

    const insItem = handle.prepare(`INSERT INTO order_items
      (id, order_id, product_id, sku_id, name, sku_name, unit_price_cents, qty, line_total_cents)
      VALUES (?,?,?,?,?,?,?,?,?)`);
    const log = handle.prepare('INSERT INTO inventory_logs (id, sku_id, delta, reason, order_id, created_at) VALUES (?,?,?,?,?,?)');
    for (const line of q.lines) {
      insItem.run(uuid(), id, line.productId, line.skuId, line.name, line.skuName, line.unitPriceCents, line.qty, line.lineTotalCents);
      log.run(uuid(), line.skuId, -line.qty, 'order_create', id, ts);
    }

    return { order: detail(no, { userId: user.id }), replayed: false };
  });
}

function itemsOf(db, orderId) {
  return db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId).map((r) => ({
    skuId: r.sku_id,
    productId: r.product_id,
    name: r.name,
    skuName: r.sku_name,
    unitPriceCents: r.unit_price_cents,
    qty: r.qty,
    lineTotalCents: r.line_total_cents,
  }));
}

function shipmentOf(db, orderId) {
  const s = db.prepare('SELECT * FROM shipments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1').get(orderId);
  if (!s) return null;
  const events = db.prepare('SELECT * FROM shipment_events WHERE shipment_id = ? ORDER BY happened_at ASC, created_at ASC').all(s.id)
    .map((e) => ({ status: e.status, description: e.description, location: e.location, happenedAt: e.happened_at }));
  return {
    carrier: s.carrier,
    carrierName: s.carrier_name,
    trackingNo: s.tracking_no,
    status: s.status,
    createdAt: s.created_at,
    events,
  };
}

function paymentOf(db, orderId) {
  const p = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1').get(orderId);
  if (!p) return null;
  return {
    intentNo: p.intent_no, provider: p.provider, channel: p.channel,
    amountCents: p.amount_cents, status: p.status, paidAt: p.paid_at,
  };
}

function toDto(row, db) {
  return {
    orderNo: row.order_no,
    status: row.status,
    currency: row.currency,
    subtotalCents: row.subtotal_cents,
    shippingCents: row.shipping_cents,
    discountCents: row.discount_cents,
    totalCents: row.total_cents,
    couponCode: row.coupon_code,
    items: itemsOf(db, row.id),
    address: safeJsonParse(row.receiver_json, {}),
    remark: row.remark,
    carrier: row.carrier,
    trackingNo: row.tracking_no,
    payment: paymentOf(db, row.id),
    shipment: shipmentOf(db, row.id),
    createdAt: row.created_at,
    paidAt: row.paid_at,
    shippedAt: row.shipped_at,
    deliveredAt: row.delivered_at,
    cancelledAt: row.cancelled_at,
    expiresAt: row.expires_at,
  };
}

function detail(orderNoValue, { userId } = {}) {
  const db = getDb();
  autoCancelExpired(db);
  const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(orderNoValue);
  if (!row) throw notFound('订单不存在');
  if (userId && row.user_id !== userId) throw forbidden('无权查看该订单');
  return toDto(row, db);
}

function list(userId, { limit = 20, status } = {}) {
  const db = getDb();
  autoCancelExpired(db);
  const params = [userId];
  let sql = 'SELECT order_no FROM orders WHERE user_id = ?';
  if (status) { sql += ' AND status = ?'; params.push(status); }
  sql += ' ORDER BY created_at DESC LIMIT ?';
  params.push(limit);
  return db.prepare(sql).all(...params).map((r) => detail(r.order_no, { userId }));
}

function cancel(userId, no) {
  return tx((db) => {
    const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(no);
    if (!row) throw notFound('订单不存在');
    if (row.user_id !== userId) throw forbidden('无权操作该订单');
    if (row.status !== 'pending_payment') throw conflict('ORDER_STATE', '该订单当前状态不可取消');
    cancelOrder(db, row, 'user');
    return toDto(db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id), db);
  });
}

/** 支付成功后：改单状态 + 自动向承运商下单（出库面单） */
function markPaid(orderId, { channel, transactionId }) {
  return tx((db) => {
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!row) throw notFound('订单不存在');
    if (row.status === 'paid' || row.status === 'shipped' || row.status === 'delivered') {
      return toDto(row, db);
    }
    if (row.status !== 'pending_payment') throw conflict('ORDER_STATE', `订单状态 ${row.status} 不可支付`);

    const ts = now();
    db.prepare("UPDATE orders SET status = 'paid', paid_at = ?, updated_at = ? WHERE id = ?").run(ts, ts, orderId);

    const shipment = logistics.createShipment({
      orderNo: row.order_no,
      address: safeJsonParse(row.receiver_json, {}),
      items: itemsOf(db, orderId),
      channel,
    });

    db.prepare(`INSERT INTO shipments (id, order_id, carrier, carrier_name, tracking_no, status, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(uuid(), orderId, shipment.carrier, shipment.carrierName, shipment.trackingNo, shipment.status, ts, ts);

    if (shipment.initialEvent) {
      addShipmentEvent(db, shipment.trackingNo, shipment.initialEvent);
    }
    db.prepare('UPDATE orders SET carrier = ?, tracking_no = ?, updated_at = ? WHERE id = ?')
      .run(shipment.carrier, shipment.trackingNo, ts, orderId);

    return toDto(db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId), db);
  });
}

/** 追加物流轨迹并联动订单状态 */
function addShipmentEvent(db, trackingNoValue, event) {
  const s = db.prepare('SELECT * FROM shipments WHERE tracking_no = ?').get(trackingNoValue);
  if (!s) throw notFound('运单不存在');
  const ts = now();
  db.prepare(`INSERT INTO shipment_events (id, shipment_id, status, description, location, happened_at, created_at)
    VALUES (?,?,?,?,?,?,?)`)
    .run(uuid(), s.id, event.status, event.description, event.location || '', event.happenedAt || ts, ts);

  const rank = { created: 0, picked_up: 1, in_transit: 2, out_for_delivery: 3, delivered: 4, exception: 2 };
  if ((rank[event.status] ?? 0) >= (rank[s.status] ?? 0)) {
    db.prepare('UPDATE shipments SET status = ?, updated_at = ? WHERE id = ?').run(event.status, ts, s.id);
  }

  if (event.status === 'picked_up' || event.status === 'in_transit') {
    db.prepare("UPDATE orders SET status = 'shipped', shipped_at = COALESCE(shipped_at, ?), updated_at = ? WHERE id = ? AND status = 'paid'")
      .run(ts, ts, s.order_id);
  }
  if (event.status === 'delivered') {
    db.prepare("UPDATE orders SET status = 'delivered', delivered_at = ?, updated_at = ? WHERE id = ? AND status IN ('paid','shipped')")
      .run(ts, ts, s.order_id);
  }
  return s;
}

/** 补出运单：已支付但缺运单（如推送失败）时手工补单 */
function ensureShipment(no, carrier) {
  return tx((db) => {
    const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(no);
    if (!row) throw notFound('订单不存在');
    if (!['paid', 'shipped', 'delivered'].includes(row.status)) {
      throw conflict('ORDER_STATE', '订单未支付，不能出运单');
    }
    const existing = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(row.id);
    if (existing) return toDto(row, db);

    const shipment = logistics.createShipment({
      orderNo: row.order_no,
      address: safeJsonParse(row.receiver_json, {}),
      items: itemsOf(db, row.id),
      channel: carrier || row.carrier,
    });
    if (carrier && config.logistics.mock.carriers[carrier]) {
      shipment.carrier = carrier;
      shipment.carrierName = config.logistics.mock.carriers[carrier];
      shipment.trackingNo = trackingNo(carrier);
    }
    const ts = now();
    db.prepare(`INSERT INTO shipments (id, order_id, carrier, carrier_name, tracking_no, status, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(uuid(), row.id, shipment.carrier, shipment.carrierName, shipment.trackingNo, shipment.status, ts, ts);
    if (shipment.initialEvent) addShipmentEvent(db, shipment.trackingNo, shipment.initialEvent);
    db.prepare('UPDATE orders SET carrier = ?, tracking_no = ?, updated_at = ? WHERE id = ?')
      .run(shipment.carrier, shipment.trackingNo, ts, row.id);
    return toDto(db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id), db);
  });
}

function requestRefund(userId, no, reason) {
  return tx((db) => {
    const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(no);
    if (!row) throw notFound('订单不存在');
    if (row.user_id !== userId) throw forbidden('无权操作该订单');
    if (!['paid', 'shipped', 'delivered'].includes(row.status)) {
      throw conflict('ORDER_STATE', '当前订单状态不支持退款');
    }
    const ts = now();
    const payment = db.prepare("SELECT * FROM payments WHERE order_id = ? AND status = 'succeeded' ORDER BY created_at DESC LIMIT 1").get(row.id);
    if (!payment) throw conflict('PAYMENT_STATE', '未找到可退款的成功支付记录');

    const id = uuid();
    db.prepare(`INSERT INTO refunds (id, refund_no, order_id, payment_id, amount_cents, reason, status, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(id, refundNo(), row.id, payment.id, payment.amount_cents, reason || '用户申请退款', 'requested', ts, ts);
    db.prepare("UPDATE orders SET status = 'refunding', updated_at = ? WHERE id = ?").run(ts, row.id);
    return toDto(db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id), db);
  });
}

module.exports = {
  create, detail, list, cancel, markPaid, addShipmentEvent, requestRefund, ensureShipment,
  autoCancelExpired, restoreStock, toDto, itemsOf, shipmentOf,
};
