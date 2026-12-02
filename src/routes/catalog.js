'use strict';
const express = require('express');
const catalog = require('../services/catalog.service');
const cart = require('../services/cart.service');
const shipping = require('../services/shipping.service');
const v = require('../lib/validate');

const router = express.Router();

router.get('/products', (req, res, next) => {
  try {
    const items = catalog.list({
      category: req.query.category ? String(req.query.category) : undefined,
      q: req.query.q ? String(req.query.q).slice(0, 40) : undefined,
      sort: req.query.sort ? String(req.query.sort) : 'featured',
    });
    res.json({ ok: true, data: { items, total: items.length, categories: catalog.categories() } });
  } catch (err) { next(err); }
});

router.get('/products/:slug', (req, res, next) => {
  try {
    res.json({ ok: true, data: catalog.getBySlug(req.params.slug) });
  } catch (err) { next(err); }
});

router.get('/categories', (_req, res, next) => {
  try { res.json({ ok: true, data: catalog.categories() }); } catch (err) { next(err); }
});

router.get('/shipping/quote', (req, res, next) => {
  try {
    const province = req.query.province ? String(req.query.province) : '';
    const subtotal = req.query.subtotal ? v.int(req.query.subtotal, '商品小计', { min: 0 }) : 0;
    res.json({ ok: true, data: shipping.quote(province, subtotal) });
  } catch (err) { next(err); }
});

/** 购物车报价：客户端只传 skuId+qty，价格/库存/运费/优惠券全部服务端计算 */
router.post('/cart/quote', (req, res, next) => {
  try {
    const items = v.cartItems(req.body.items);
    const data = cart.quote({
      items,
      couponCode: req.body.couponCode ? String(req.body.couponCode) : undefined,
      province: req.body.province ? String(req.body.province) : '',
    });
    res.json({ ok: true, data });
  } catch (err) { next(err); }
});

module.exports = router;
