'use strict';
/**
 * 演示数据：一个买家账号 + 三笔不同状态的订单（待支付 / 已发货 / 已签收并申请退款）
 * 用法：npm run demo
 */
const config = require('../src/config');
const { seed } = require('../src/db/seed');
const { getDb, now, uuid } = require('../src/db');
const { hashPassword } = require('../src/lib/auth');
const { sign } = require('../src/lib/sign');
const orders = require('../src/services/order.service');
const payments = require('../src/services/payment.service');
const logistics = require('../src/services/logistics.service');
const { randomCode } = require('../src/lib/ids');

const EMAIL = 'demo@lumen.test';
const PASSWORD = 'lumen1234';

const ADDRESS = {
  receiver: '林一',
  phone: '13800138000',
  province: '四川',
  city: '乐山市',
  district: '市中区',
  detail: '春华路 88 号 3 栋 1202',
};

async function payAndShip(orderNo, steps) {
  const db = getDb();
  const order = orders.detail(orderNo);
  const intent = await payments.createIntent(order.userId || db.prepare('SELECT user_id FROM orders WHERE order_no = ?').get(orderNo).user_id, orderNo, 'wechat');
  const event = {
    eventId: `demo_${Date.now()}_${randomCode(4)}`,
    intentNo: intent.intentNo,
    status: 'succeeded',
    transactionId: `TXN${Date.now()}${randomCode(3)}`,
    amountCents: intent.amountCents,
    paidAt: now(),
  };
  const raw = JSON.stringify(event);
  payments.handleNotify('mock', { rawBody: raw, signature: sign(config.payment.mock.secret, raw), payload: event });

  const paid = orders.detail(orderNo);
  const tno = paid.trackingNo;
  for (let i = 0; i < steps; i += 1) {
    if (!tno) break;
    try { logistics.advance(tno); } catch { break; }
  }
  return paid;
}

async function main() {
  seed();
  const db = getDb();

  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(EMAIL);
  if (!user) {
    const id = uuid();
    db.prepare('INSERT INTO users (id, email, password_hash, name, phone, role, created_at) VALUES (?,?,?,?,?,?,?)')
      .run(id, EMAIL, hashPassword(PASSWORD), '林一', '13800138000', 'customer', now());
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  }

  const existing = db.prepare('SELECT COUNT(*) AS c FROM orders WHERE user_id = ?').get(user.id).c;
  if (existing >= 3) {
    console.log('[demo] 演示订单已存在，跳过');
  } else {
    // 1) 已签收 + 申请退款
    const a = orders.create({
      user, items: [{ skuId: 'p3', qty: 1 }], address: ADDRESS, couponCode: null, remark: '请用礼盒包装',
    });
    await payAndShip(a.order.orderNo, 4);
    orders.requestRefund(user.id, a.order.orderNo, '桌面空间不够，想换成小一点的音箱');
    console.log('[demo] 已签收并申请退款：', a.order.orderNo);

    // 2) 已发货（运输中）
    const b = orders.create({
      user, items: [{ skuId: 'p1', qty: 1 }, { skuId: 'p5', qty: 1 }], address: ADDRESS, couponCode: 'LUMEN50',
    });
    await payAndShip(b.order.orderNo, 2);
    console.log('[demo] 已发货：', b.order.orderNo);

    // 3) 待支付
    const c = orders.create({ user, items: [{ skuId: 'p7', qty: 2 }], address: ADDRESS, couponCode: null });
    console.log('[demo] 待支付：', c.order.orderNo);
  }

  const stats = db.prepare("SELECT status, COUNT(*) AS c FROM orders GROUP BY status").all();
  console.log('\n[demo] 账号：' + EMAIL + ' / ' + PASSWORD);
  console.log('[demo] 订单分布：', stats.map((s) => `${s.status}=${s.c}`).join(' '));
  console.log('[demo] 运营令牌：' + config.adminToken);
}

main().catch((err) => {
  console.error('[demo] 失败：', err);
  process.exit(1);
});
