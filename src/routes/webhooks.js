'use strict';
const express = require('express');
const logistics = require('../services/logistics.service');
const { badRequest } = require('../lib/errors');

const router = express.Router();

/** 承运商轨迹推送（签名：x-lumen-signature，同支付回调格式） */
router.post('/webhooks/logistics/:provider', (req, res, next) => {
  try {
    const provider = req.params.provider;
    if (!['mock', 'kuaidi100'].includes(provider)) throw badRequest('未知物流渠道');
    const result = logistics.handleWebhook(provider, {
      rawBody: req.rawBody || JSON.stringify(req.body || {}),
      signature: req.get('x-lumen-signature'),
    });
    res.json({ ok: true, data: result });
  } catch (err) { next(err); }
});

module.exports = router;
