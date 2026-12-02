'use strict';
const express = require('express');
const v = require('../lib/validate');
const { requireAuth } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');
const orders = require('../services/order.service');
const payments = require('../services/payment.service');
const logistics = require('../services/logistics.service');
const { badRequest } = require('../lib/errors');

const router = express.Router();
// 逐路由鉴权：router.use 会拦截同一挂载点下的其它 /api 路由

router.post('/orders', requireAuth, rateLimit({ max: 20 }), (req, res, next) => {
  try {
    const items = v.cartItems(req.body.items);
    const address = v.address(req.body.address);
    const result = orders.create({
      user: req.user,
      items,
      address,
      couponCode: req.body.couponCode ? String(req.body.couponCode).trim().toUpperCase() : null,
      remark: req.body.remark ? v.str(req.body.remark, '备注', { max: 200, required: false }) : null,
      idempotencyKey: v.idempotencyKey(req.get('idempotency-key')),
    });
    res.status(result.replayed ? 200 : 201).json({ ok: true, data: result.order, replayed: result.replayed });
  } catch (err) { next(err); }
});

router.get('/orders', requireAuth, (req, res, next) => {
  try {
    const limit = req.query.limit ? v.int(req.query.limit, 'limit', { min: 1, max: 50 }) : 20;
    res.json({ ok: true, data: orders.list(req.user.id, { limit, status: req.query.status ? String(req.query.status) : undefined }) });
  } catch (err) { next(err); }
});

router.get('/orders/:orderNo', requireAuth, (req, res, next) => {
  try { res.json({ ok: true, data: orders.detail(req.params.orderNo, { userId: req.user.id }) }); } catch (err) { next(err); }
});

router.post('/orders/:orderNo/pay', requireAuth, rateLimit({ max: 20 }), async (req, res, next) => {
  try {
    const channel = req.body.channel ? String(req.body.channel) : 'wechat';
    if (!['wechat', 'alipay', 'unionpay'].includes(channel)) throw badRequest('不支持的支付方式');
    const data = await payments.createIntent(req.user.id, req.params.orderNo, channel);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
});

router.post('/orders/:orderNo/cancel', requireAuth, (req, res, next) => {
  try { res.json({ ok: true, data: orders.cancel(req.user.id, req.params.orderNo) }); } catch (err) { next(err); }
});

router.post('/orders/:orderNo/refund', requireAuth, (req, res, next) => {
  try {
    const reason = req.body.reason ? v.str(req.body.reason, '退款原因', { max: 100 }) : '用户申请退款';
    res.status(201).json({ ok: true, data: orders.requestRefund(req.user.id, req.params.orderNo, reason) });
  } catch (err) { next(err); }
});

router.get('/orders/:orderNo/tracking', requireAuth, (req, res, next) => {
  try { res.json({ ok: true, data: logistics.tracking(req.user.id, req.params.orderNo) }); } catch (err) { next(err); }
});

module.exports = router;
