'use strict';
const config = require('../config');
const { getDb, tx, now, uuid } = require('../db');
const { AppError, badRequest, notFound, conflict, unprocessable } = require('../lib/errors');
const paymentAdapter = require('../integrations/payment');
const orders = require('./order.service');
const { refundNo } = require('../lib/ids');
const { verify: verifyHmac } = require('../lib/sign');

const PAYABLE = new Set(['pending_payment']);

async function createIntent(userId, orderNoValue, channel) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(orderNoValue);
  if (!row) throw notFound('订单不存在');
  if (row.user_id !== userId) throw new AppError(403, 'FORBIDDEN', '无权支付该订单');
  if (!PAYABLE.has(row.status)) {
    if (['paid', 'shipped', 'delivered'].includes(row.status)) {
      throw conflict('ORDER_ALREADY_PAID', '订单已支付');
    }
    throw conflict('ORDER_STATE', '该订单当前状态不可支付');
  }
  if (row.expires_at && row.expires_at < now()) {
    orders.autoCancelExpired(db);
    throw conflict('ORDER_EXPIRED', '订单已超时关闭，请重新下单');
  }

  const orderDto = orders.toDto(row, db);

  // 复用同一订单的待支付意图，避免重复下单产生多条支付单
  const existing = db.prepare("SELECT * FROM payments WHERE order_id = ? AND status = 'pending' AND channel = ? ORDER BY created_at DESC LIMIT 1")
    .get(row.id, channel);
  const driver = paymentAdapter.current();

  if (existing) {
    const intent = existing.intent_no;
    return {
      intentNo: intent,
      provider: existing.provider,
      channel,
      amountCents: existing.amount_cents,
      redirectUrl: existing.provider === 'mock' ? `/mock/pay/${intent}` : rebuildAlipayUrl(orderDto),
      reused: true,
    };
  }

  const created = await driver.createPayment({ order: orderDto, channel });
  const ts = now();
  db.prepare(`INSERT INTO payments (id, intent_no, order_id, provider, channel, amount_cents, status, created_at, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(uuid(), created.intentNo, row.id, created.provider, channel, created.amountCents, 'pending', ts, ts);

  return { ...created, reused: false };
}

function rebuildAlipayUrl(orderDto) {
  // 支付宝页面支付 URL 带签名时效，不落库，按需重建
  const c = config.payment.alipay;
  const { rsa2Sign } = require('../lib/sign');
  const params = {
    app_id: c.appId,
    method: 'alipay.trade.page.pay',
    format: 'JSON',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    version: '1.0',
    notify_url: c.notifyUrl,
    return_url: c.returnUrl,
    biz_content: JSON.stringify({
      out_trade_no: orderDto.orderNo,
      total_amount: (orderDto.totalCents / 100).toFixed(2),
      subject: `LUMEN 订单 ${orderDto.orderNo}`,
      product_code: 'FAST_INSTANT_TRADE_PAY',
    }),
  };
  const content = Object.keys(params).sort().filter((k) => params[k] !== '' && params[k] != null)
    .map((k) => `${k}=${params[k]}`).join('&');
  params.sign = rsa2Sign(content, c.privateKey);
  return `${c.gateway}?${new URLSearchParams(params)}`;
}

function getIntent(intentNoValue, { userId } = {}) {
  const db = getDb();
  const p = db.prepare('SELECT * FROM payments WHERE intent_no = ?').get(intentNoValue);
  if (!p) throw notFound('支付单不存在');
  const order = db.prepare('SELECT order_no, user_id FROM orders WHERE id = ?').get(p.order_id);
  if (userId && order.user_id !== userId) throw new AppError(403, 'FORBIDDEN', '无权查看该支付单');
  return {
    intentNo: p.intent_no,
    provider: p.provider,
    channel: p.channel,
    amountCents: p.amount_cents,
    status: p.status,
    orderNo: order.order_no,
    paidAt: p.paid_at,
  };
}

/** 只允许支付单跳转到自己订单的金额与状态 */
function assertAmount(payment, amountCents) {
  if (Number(amountCents) !== payment.amount_cents) {
    throw unprocessable('AMOUNT_MISMATCH', '回调金额与支付单不一致', {
      expected: payment.amount_cents, received: Number(amountCents),
    });
  }
}

/**
 * 统一异步通知处理：验签 → 幂等去重 → 更新支付单 → 订单转已支付并出运单
 * @returns {{handled:boolean, duplicated?:boolean, orderNo?:string}}
 */
function handleNotify(provider, { rawBody, signature, payload }) {
  const db = getDb();
  const driver = paymentAdapter.current();
  if (driver.name !== provider) {
    throw badRequest(`当前支付驱动为 ${driver.name}，不接受 ${provider} 的回调`);
  }

  let event;
  if (provider === 'mock') {
    const checked = verifyHmac(config.payment.mock.secret, rawBody, signature);
    if (!checked.ok) throw new AppError(401, 'INVALID_SIGNATURE', `回调验签失败：${checked.reason}`);
    event = JSON.parse(rawBody);
    if (!event.eventId || !event.intentNo) throw badRequest('回调缺少 eventId / intentNo');
  } else {
    if (!driver.verifyNotify(payload)) throw new AppError(401, 'INVALID_SIGNATURE', '支付宝回调验签失败');
    const success = payload.trade_status === 'TRADE_SUCCESS' || payload.trade_status === 'TRADE_FINISHED';
    event = {
      eventId: `${payload.out_trade_no}:${payload.trade_status}:${payload.gmt_payment || payload.notify_time}`,
      intentNo: payload.out_trade_no,
      status: success ? 'succeeded' : 'failed',
      transactionId: payload.trade_no,
      amountCents: Math.round(Number(payload.total_amount) * 100),
      paidAt: payload.gmt_payment,
      raw: payload,
    };
  }

  const payment = db.prepare('SELECT * FROM payments WHERE intent_no = ?').get(event.intentNo);
  if (!payment) throw notFound('支付单不存在');

  // 幂等：事件已处理过直接返回
  if (db.prepare('SELECT 1 FROM gateway_events WHERE id = ?').get(`payment:${event.eventId}`)) {
    return { handled: true, duplicated: true, orderNo: db.prepare('SELECT order_no FROM orders WHERE id = ?').get(payment.order_id)?.order_no };
  }

  // 已成功则直接幂等返回（防并发重复通知）
  if (payment.status === 'succeeded') {
    return { handled: true, duplicated: true, orderNo: db.prepare('SELECT order_no FROM orders WHERE id = ?').get(payment.order_id)?.order_no };
  }

  if (event.status !== 'succeeded') {
    db.prepare("UPDATE payments SET status = 'failed', raw_json = ?, updated_at = ? WHERE id = ?")
      .run(JSON.stringify(event.raw || event), now(), payment.id);
    return { handled: true, orderNo: db.prepare('SELECT order_no FROM orders WHERE id = ?').get(payment.order_id)?.order_no };
  }

  assertAmount(payment, event.amountCents);

  db.prepare("UPDATE payments SET status = 'succeeded', transaction_id = ?, paid_at = ?, raw_json = ?, updated_at = ? WHERE id = ?")
    .run(event.transactionId || null, event.paidAt || now(), JSON.stringify(event.raw || event), now(), payment.id);

  const orderDto = orders.markPaid(payment.order_id, { channel: payment.channel, transactionId: event.transactionId });

  db.prepare('INSERT OR IGNORE INTO gateway_events (id, provider, topic, payload, received_at) VALUES (?,?,?,?,?)')
    .run(`payment:${event.eventId}`, provider, 'payment', JSON.stringify(event), now());

  return { handled: true, duplicated: false, orderNo: orderDto.orderNo, order: orderDto };
}

function listRefunds({ status } = {}) {
  const db = getDb();
  const rows = status
    ? db.prepare('SELECT r.*, o.order_no FROM refunds r JOIN orders o ON o.id = r.order_id WHERE r.status = ? ORDER BY r.created_at DESC').all(status)
    : db.prepare('SELECT r.*, o.order_no FROM refunds r JOIN orders o ON o.id = r.order_id ORDER BY r.created_at DESC').all();
  return rows.map((r) => ({
    refundNo: r.refund_no,
    orderNo: r.order_no,
    amountCents: r.amount_cents,
    reason: r.reason,
    status: r.status,
    providerRefundNo: r.provider_refund_no,
    createdAt: r.created_at,
  }));
}

async function approveRefund(refundNoValue) {
  const db = getDb();
  const refund = db.prepare('SELECT * FROM refunds WHERE refund_no = ?').get(refundNoValue);
  if (!refund) throw notFound('退款单不存在');
  if (refund.status !== 'requested') throw conflict('REFUND_STATE', '该退款单已处理');
  const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(refund.payment_id);
  if (!payment) throw conflict('PAYMENT_STATE', '支付单不存在');
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(refund.order_id);

  const result = await paymentAdapter.current().refund({
    payment: { ...payment, order_no: order.order_no },
    amountCents: refund.amount_cents,
    reason: refund.reason,
  });

  tx((handle) => {
    const ts = now();
    handle.prepare("UPDATE refunds SET status = 'succeeded', provider_refund_no = ?, updated_at = ? WHERE id = ?")
      .run(result.providerRefundNo, ts, refund.id);
    handle.prepare("UPDATE payments SET status = 'refunded', updated_at = ? WHERE id = ?").run(ts, payment.id);
    handle.prepare("UPDATE orders SET status = 'refunded', updated_at = ? WHERE id = ?").run(ts, order.id);
    orders.restoreStock(handle, order.id, 'refund');
  });

  return { refundNo: refund.refund_no, status: 'succeeded', providerRefundNo: result.providerRefundNo };
}

function rejectRefund(refundNoValue, note) {
  const db = getDb();
  const refund = db.prepare('SELECT * FROM refunds WHERE refund_no = ?').get(refundNoValue);
  if (!refund) throw notFound('退款单不存在');
  if (refund.status !== 'requested') throw conflict('REFUND_STATE', '该退款单已处理');
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(refund.order_id);
  const restored = order.delivered_at ? 'delivered' : (order.shipped_at ? 'shipped' : 'paid');
  tx((handle) => {
    const ts = now();
    handle.prepare("UPDATE refunds SET status = 'rejected', reason = ?, updated_at = ? WHERE id = ?")
      .run(`${refund.reason}｜驳回：${note || '不满足退款条件'}`, ts, refund.id);
    handle.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(restored, ts, order.id);
  });
  return { refundNo: refund.refund_no, status: 'rejected', orderStatus: restored };
}

module.exports = { createIntent, getIntent, handleNotify, listRefunds, approveRefund, rejectRefund, refundNo };
