'use strict';
const express = require('express');
const config = require('../config');
const payments = require('../services/payment.service');
const { optionalAuth } = require('../middleware/auth');
const { badRequest } = require('../lib/errors');

const router = express.Router();

/** 可用支付渠道（前端渲染用） */
router.get('/payments/channels', (_req, res) => {
  const driver = config.payment.driver;
  if (driver === 'alipay') {
    return res.json({ ok: true, data: { driver, channels: [{ id: 'alipay', label: '支付宝' }] } });
  }
  return res.json({
    ok: true,
    data: {
      driver,
      channels: [
        { id: 'wechat', label: '微信支付' },
        { id: 'alipay', label: '支付宝' },
        { id: 'unionpay', label: '银联云闪付' },
      ],
    },
  });
});

router.get('/payments/:intentNo', optionalAuth, (req, res, next) => {
  try {
    res.json({ ok: true, data: payments.getIntent(req.params.intentNo, { userId: req.user ? req.user.id : undefined }) });
  } catch (err) { next(err); }
});

/**
 * 支付异步通知（网关 → 服务端）
 * mock: JSON + x-lumen-signature；alipay: form-urlencoded + RSA2
 */
router.post('/payments/notify/:provider', (req, res, next) => {
  try {
    const provider = req.params.provider;
    if (!['mock', 'alipay'].includes(provider)) throw badRequest('未知支付渠道');
    const result = payments.handleNotify(provider, {
      rawBody: req.rawBody || JSON.stringify(req.body || {}),
      signature: req.get('x-lumen-signature'),
      payload: req.body || {},
    });
    // 支付宝要求返回纯文本 success
    if (provider === 'alipay') return res.type('text/plain').send('success');
    return res.json({ ok: true, data: result });
  } catch (err) { next(err); }
});

module.exports = router;
