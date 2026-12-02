'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

// ---- 环境必须先于 config 加载 ----
const DB_FILE = path.join(os.tmpdir(), `lumen-api-${Date.now()}-${process.pid}.db`);
process.env.NODE_ENV = 'test';
process.env.DB_FILE = DB_FILE;
process.env.ADMIN_TOKEN = 'test-admin-token';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.PAYMENT_DRIVER = 'mock';
process.env.LOGISTICS_DRIVER = 'mock';
process.env.MOCK_PAY_SECRET = 'test-pay-secret';
process.env.MOCK_LOGISTICS_SECRET = 'test-logistics-secret';
process.env.LOGISTICS_AUTO_ADVANCE = 'false';

const config = require('../src/config');
const { createApp } = require('../src/app');
const { seed } = require('../src/db/seed');
const { getDb, closeDb } = require('../src/db');
const { sign } = require('../src/lib/sign');

let server;
let base;
const ctx = {};

async function req(pathname, { method = 'GET', body, token, headers = {} } = {}) {
  const init = { method, headers: { ...headers } };
  if (body !== undefined) init.headers['content-type'] = 'application/json';
  if (token) init.headers.authorization = `Bearer ${token}`;
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await fetch(base + pathname, init);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { status: res.status, json };
}

const address = { receiver: '张三', phone: '13800138000', province: '四川', city: '乐山市', district: '市中区', detail: '春华路 88 号' };
const stockOf = (skuId) => getDb().prepare('SELECT stock FROM skus WHERE id = ?').get(skuId).stock;

function signed(pathname, secret, payload, { tamper = false } = {}) {
  const raw = JSON.stringify(payload);
  const signature = sign(secret, raw);
  return fetch(base + pathname, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-lumen-signature': tamper ? sign(secret, raw + ' ') : signature },
    body: raw,
  }).then(async (r) => ({ status: r.status, json: await r.json() }));
}

test.before(async () => {
  seed();
  const app = createApp();
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDb();
  for (const f of [DB_FILE, `${DB_FILE}-wal`, `${DB_FILE}-shm`]) fs.rmSync(f, { force: true });
});

// ---------------------------------------------------------------- 商品
test('商品目录：列表 / 详情 / 404', async () => {
  const list = await req('/api/products');
  assert.equal(list.status, 200);
  assert.equal(list.json.data.items.length, 8);
  assert.equal(list.json.data.items[0].id, 'p1');
  assert.equal(list.json.data.items[0].priceCents, 129900);

  const audio = await req('/api/products?category=audio');
  assert.deepEqual(audio.json.data.items.map((i) => i.id), ['p1', 'p2']);

  const detail = await req('/api/products/halo');
  assert.equal(detail.json.data.name, 'LUMEN Halo 头戴降噪耳机');
  assert.equal(detail.json.data.specs.length, 5);

  const missing = await req('/api/products/not-exist');
  assert.equal(missing.status, 404);
  assert.equal(missing.json.error.code, 'NOT_FOUND');
});

// ---------------------------------------------------------------- 报价
test('购物车报价：满额免运费 + 优惠券', async () => {
  const q = await req('/api/cart/quote', {
    method: 'POST',
    body: { items: [{ skuId: 'p1', qty: 1 }, { skuId: 'p7', qty: 2 }], couponCode: 'LUMEN50', province: '四川' },
  });
  assert.equal(q.status, 200);
  assert.equal(q.json.data.subtotalCents, 189700);
  assert.equal(q.json.data.shippingCents, 0);
  assert.equal(q.json.data.discountCents, 5000);
  assert.equal(q.json.data.totalCents, 184700);
});

test('购物车报价：偏远地区运费与运费券', async () => {
  const remote = await req('/api/cart/quote', {
    method: 'POST', body: { items: [{ skuId: 'p7', qty: 1 }], province: '新疆' },
  });
  assert.equal(remote.json.data.shippingCents, 2000);
  assert.equal(remote.json.data.totalCents, 31900);

  const freeShip = await req('/api/cart/quote', {
    method: 'POST', body: { items: [{ skuId: 'p7', qty: 1 }], province: '新疆', couponCode: 'FREESHIP' },
  });
  assert.equal(freeShip.json.data.shippingCents, 0);
  assert.equal(freeShip.json.data.totalCents, 29900);
});

test('报价校验：空车 / 非法优惠码 / 库存不足', async () => {
  const empty = await req('/api/cart/quote', { method: 'POST', body: { items: [] } });
  assert.equal(empty.status, 400);

  const coupon = await req('/api/cart/quote', {
    method: 'POST', body: { items: [{ skuId: 'p7', qty: 1 }], couponCode: 'NOPE' },
  });
  assert.equal(coupon.status, 422);
  assert.equal(coupon.json.error.code, 'COUPON_INVALID');

  const over = await req('/api/cart/quote', { method: 'POST', body: { items: [{ skuId: 'p3', qty: 10 }] } });
  assert.equal(over.status, 422);
  assert.equal(over.json.error.code, 'OUT_OF_STOCK');

  const tooMany = await req('/api/cart/quote', { method: 'POST', body: { items: [{ skuId: 'p3', qty: 99 }] } });
  assert.equal(tooMany.status, 400);
  assert.equal(tooMany.json.error.code, 'BAD_REQUEST');
});

// ---------------------------------------------------------------- 账号
test('注册 / 登录 / 鉴权', async () => {
  const weak = await req('/api/auth/register', { method: 'POST', body: { email: 'a@b.co', password: '12345678', name: 'A' } });
  assert.equal(weak.status, 400);

  const reg = await req('/api/auth/register', {
    method: 'POST', body: { email: 'buyer@lumen.test', password: 'lumen1234', name: '买家一号' },
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.json.data.token);
  ctx.token = reg.json.data.token;

  const dup = await req('/api/auth/register', {
    method: 'POST', body: { email: 'BUYER@lumen.test', password: 'lumen1234', name: '重复' },
  });
  assert.equal(dup.status, 409);

  const bad = await req('/api/auth/login', { method: 'POST', body: { email: 'buyer@lumen.test', password: 'wrong1234' } });
  assert.equal(bad.status, 401);

  const me = await req('/api/auth/me', { token: ctx.token });
  assert.equal(me.json.data.user.email, 'buyer@lumen.test');

  const noToken = await req('/api/orders');
  assert.equal(noToken.status, 401);

  const forged = await req('/api/orders', { token: 'a.b.c' });
  assert.equal(forged.status, 401);
});

// ---------------------------------------------------------------- 下单
test('下单：服务端计价 + 幂等 + 扣库存', async () => {
  const before = stockOf('p8');
  const payload = { items: [{ skuId: 'p8', qty: 2 }], address, couponCode: 'NEW100' };
  const headers = { 'idempotency-key': 'fixed-key-001' };

  const first = await req('/api/orders', { method: 'POST', body: payload, token: ctx.token, headers });
  assert.equal(first.status, 201);
  assert.equal(first.json.data.status, 'pending_payment');
  assert.equal(first.json.data.subtotalCents, 219800);
  assert.equal(first.json.data.discountCents, 10000);
  assert.equal(first.json.data.totalCents, 209800);
  assert.equal(stockOf('p8'), before - 2);
  ctx.orderNo = first.json.data.orderNo;

  const replay = await req('/api/orders', { method: 'POST', body: payload, token: ctx.token, headers });
  assert.equal(replay.status, 200);
  assert.equal(replay.json.data.orderNo, ctx.orderNo);
  assert.equal(replay.json.replayed, true);
  assert.equal(stockOf('p8'), before - 2, '幂等重放不得重复扣库存');
});

test('下单：客户篡改价格无效（只接受 skuId + qty）', async () => {
  const res = await req('/api/orders', {
    method: 'POST',
    token: ctx.token,
    body: { items: [{ skuId: 'p7', qty: 1, priceCents: 1 }], address },
  });
  assert.equal(res.status, 201);
  assert.equal(res.json.data.totalCents, 31100);
});

test('下单：超卖拦截', async () => {
  const res = await req('/api/orders', { method: 'POST', token: ctx.token, body: { items: [{ skuId: 'p1', qty: 20 }], address } });
  assert.equal(res.status, 422);
  assert.equal(res.json.error.code, 'OUT_OF_STOCK');
});

test('取消订单：回补库存与幂等冲突', async () => {
  const before = stockOf('p8');
  const created = await req('/api/orders', { method: 'POST', token: ctx.token, body: { items: [{ skuId: 'p8', qty: 3 }], address } });
  const no = created.json.data.orderNo;
  assert.equal(stockOf('p8'), before - 3);

  const cancelled = await req(`/api/orders/${no}/cancel`, { method: 'POST', token: ctx.token });
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.json.data.status, 'cancelled');
  assert.equal(stockOf('p8'), before);

  const again = await req(`/api/orders/${no}/cancel`, { method: 'POST', token: ctx.token });
  assert.equal(again.status, 409);
});

// ---------------------------------------------------------------- 支付
test('支付：回调验签、金额校验、幂等', async () => {
  const created = await req('/api/orders', { method: 'POST', token: ctx.token, body: { items: [{ skuId: 'p7', qty: 1 }], address } });
  const no = created.json.data.orderNo;

  const intent = await req(`/api/orders/${no}/pay`, { method: 'POST', token: ctx.token, body: { channel: 'wechat' } });
  assert.equal(intent.status, 200);
  assert.match(intent.json.data.redirectUrl, /^\/mock\/pay\/PI/);
  assert.equal(intent.json.data.amountCents, 31100);

  // 未登录不可支付
  const anon = await req(`/api/orders/${no}/pay`, { method: 'POST', body: { channel: 'wechat' } });
  assert.equal(anon.status, 401);

  const intentNo = intent.json.data.intentNo;
  const bad = await signed('/api/payments/notify/mock', config.payment.mock.secret, {
    eventId: 'evt_bad_sig', intentNo, status: 'succeeded', amountCents: 31100,
  }, { tamper: true });
  assert.equal(bad.status, 401);

  const wrongAmount = await signed('/api/payments/notify/mock', config.payment.mock.secret, {
    eventId: 'evt_wrong_amount', intentNo, status: 'succeeded', amountCents: 1,
  });
  assert.equal(wrongAmount.status, 422);
  assert.equal(wrongAmount.json.error.code, 'AMOUNT_MISMATCH');

  const event = { eventId: 'evt_paid_001', intentNo, status: 'succeeded', amountCents: 31100, transactionId: 'TXN001' };
  const ok = await signed('/api/payments/notify/mock', config.payment.mock.secret, event);
  assert.equal(ok.status, 200);
  assert.equal(ok.json.data.duplicated, false);

  const detail = await req(`/api/orders/${no}`, { token: ctx.token });
  assert.equal(detail.json.data.status, 'paid');
  assert.equal(detail.json.data.payment.status, 'succeeded');
  assert.ok(detail.json.data.shipment, '支付成功应自动出运单');
  ctx.paidOrderNo = no;
  ctx.trackingNo = detail.json.data.shipment.trackingNo;

  // 同一事件重放：幂等
  const replay = await signed('/api/payments/notify/mock', config.payment.mock.secret, event);
  assert.equal(replay.json.data.duplicated, true);
  const payCount = getDb().prepare("SELECT COUNT(*) AS c FROM payments WHERE order_id = (SELECT id FROM orders WHERE order_no = ?) AND status = 'succeeded'").get(no).c;
  assert.equal(payCount, 1);
});

test('支付：已支付订单不可再次下单支付', async () => {
  const res = await req(`/api/orders/${ctx.paidOrderNo}/pay`, { method: 'POST', token: ctx.token, body: { channel: 'wechat' } });
  assert.equal(res.status, 409);
  assert.equal(res.json.error.code, 'ORDER_ALREADY_PAID');
});

// ---------------------------------------------------------------- 物流
test('物流：轨迹回调验签 + 状态联动', async () => {
  const tno = ctx.trackingNo;
  const bad = await signed('/api/webhooks/logistics/mock', config.logistics.mock.secret, {
    eventId: 'logi_bad', events: [{ trackingNo: tno, status: 'picked_up' }],
  }, { tamper: true });
  assert.equal(bad.status, 401);

  const steps = [
    { status: 'picked_up', description: '快件已揽收' },
    { status: 'in_transit', description: '快件已发出' },
    { status: 'out_for_delivery', description: '正在派送' },
    { status: 'delivered', description: '已签收' },
  ];
  for (const [i, step] of steps.entries()) {
    const r = await signed('/api/webhooks/logistics/mock', config.logistics.mock.secret, {
      eventId: `logi_${i}`, events: [{ trackingNo: tno, ...step, location: '乐山市市中区' }],
    });
    assert.equal(r.status, 200);
  }

  const detail = await req(`/api/orders/${ctx.paidOrderNo}`, { token: ctx.token });
  assert.equal(detail.json.data.status, 'delivered');
  assert.equal(detail.json.data.shipment.status, 'delivered');

  const track = await req(`/api/orders/${ctx.paidOrderNo}/tracking`, { token: ctx.token });
  assert.equal(track.json.data.timeline.length, 5, '含出单 + 4 条轨迹');
  assert.equal(track.json.data.timeline.at(-1).status, 'delivered');
});

test('物流：运营台推进轨迹与越权拦截', async () => {
  const denied = await req(`/api/admin/shipments/${ctx.trackingNo}/advance`, { method: 'POST', body: {} });
  assert.equal(denied.status, 403);

  const done = await req(`/api/admin/shipments/${ctx.trackingNo}/advance`, {
    method: 'POST', body: {}, headers: { 'x-admin-token': config.adminToken },
  });
  assert.equal(done.status, 409, '已签收运单无更多轨迹');
});

// ---------------------------------------------------------------- 退款
test('退款：申请 → 审核通过 → 回补库存', async () => {
  const stockBefore = stockOf('p7');
  const requested = await req(`/api/orders/${ctx.paidOrderNo}/refund`, {
    method: 'POST', token: ctx.token, body: { reason: '不想要了' },
  });
  assert.equal(requested.status, 201);
  assert.equal(requested.json.data.status, 'refunding');

  const refunds = await req('/api/admin/refunds?status=requested', { headers: { 'x-admin-token': config.adminToken } });
  assert.equal(refunds.json.data.length, 1);
  const refundNo = refunds.json.data[0].refundNo;

  const forbidden = await req(`/api/admin/refunds/${refundNo}/approve`, { method: 'POST', body: {} });
  assert.equal(forbidden.status, 403);

  const approved = await req(`/api/admin/refunds/${refundNo}/approve`, {
    method: 'POST', body: {}, headers: { 'x-admin-token': config.adminToken },
  });
  assert.equal(approved.status, 200);
  assert.equal(approved.json.data.status, 'succeeded');

  const detail = await req(`/api/orders/${ctx.paidOrderNo}`, { token: ctx.token });
  assert.equal(detail.json.data.status, 'refunded');
  assert.equal(detail.json.data.payment.status, 'refunded');
  assert.equal(stockOf('p7'), stockBefore + 1);
});

test('退款：同一单不可重复申请', async () => {
  const again = await req(`/api/orders/${ctx.paidOrderNo}/refund`, { method: 'POST', token: ctx.token, body: {} });
  assert.equal(again.status, 409);
});

// ---------------------------------------------------------------- 运营
test('运营后台：令牌鉴权 + 统计 + 订单列表', async () => {
  const denied = await req('/api/admin/orders');
  assert.equal(denied.status, 403);

  const list = await req('/api/admin/orders', { headers: { 'x-admin-token': config.adminToken } });
  assert.equal(list.status, 200);
  assert.ok(list.json.data.length >= 3);
  assert.ok(list.json.data[0].orderNo);

  const stats = await req('/api/admin/stats', { headers: { 'x-admin-token': config.adminToken } });
  assert.equal(stats.status, 200);
  assert.ok(stats.json.data.ordersByStatus);
  assert.ok(Array.isArray(stats.json.data.lowStock));
  assert.ok(stats.json.data.revenueCents >= 0);
});

test('健康检查暴露驱动信息', async () => {
  const h = await req('/api/health');
  assert.equal(h.json.data.status, 'ok');
  assert.equal(h.json.data.paymentDriver, 'mock');
  assert.equal(h.json.data.logisticsDriver, 'mock');
  assert.equal(h.json.data.products, 8);
});

test('回调签名时间戳过期拒绝', async () => {
  const nowSec = Math.floor(Date.now() / 1000);
  const raw = JSON.stringify({ eventId: 'old', intentNo: 'PI000', status: 'succeeded', amountCents: 1 });
  const oldSign = `t=${nowSec - 400},v1=${crypto.createHmac('sha256', config.payment.mock.secret).update(`${nowSec - 400}.${raw}`).digest('hex')}`;
  const res = await fetch(`${base}/api/payments/notify/mock`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-lumen-signature': oldSign }, body: raw,
  });
  assert.equal(res.status, 401);
});
