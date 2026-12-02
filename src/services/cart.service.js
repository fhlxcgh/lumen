'use strict';
const config = require('../config');
const { getDb } = require('../db');
const { unprocessable, badRequest } = require('../lib/errors');
const shipping = require('./shipping.service');

/**
 * 服务端报价：价格、库存、运费、优惠全部以数据库为准，客户端只提交 skuId + qty。
 * 下单时会再算一次（避免报价与下单之间的篡改/库存变化）。
 */
function quote({ items, couponCode, province } = {}) {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT s.id AS sku_id, s.name AS sku_name, s.price_cents, s.stock, s.active,
           p.id AS product_id, p.name, p.art, p.color, p.category
    FROM skus s JOIN products p ON p.id = s.product_id
    WHERE s.id = ?`);

  const lines = [];
  let subtotalCents = 0;

  for (const item of items) {
    const row = stmt.get(item.skuId);
    if (!row || !row.active) throw unprocessable('SKU_NOT_FOUND', `商品 ${item.skuId} 不存在或已下架`);
    if (item.qty > config.commerce.maxQtyPerLine) {
      throw badRequest(`单个商品最多购买 ${config.commerce.maxQtyPerLine} 件`);
    }
    if (row.stock < item.qty) {
      throw unprocessable('OUT_OF_STOCK', `「${row.name}」库存不足，仅剩 ${row.stock} 件`, {
        skuId: row.sku_id, stock: row.stock, requested: item.qty,
      });
    }
    const lineTotalCents = row.price_cents * item.qty;
    subtotalCents += lineTotalCents;
    lines.push({
      skuId: row.sku_id,
      productId: row.product_id,
      name: row.name,
      skuName: row.sku_name,
      color: row.color,
      art: row.art,
      category: row.category,
      unitPriceCents: row.price_cents,
      qty: item.qty,
      lineTotalCents,
      stock: row.stock,
    });
  }

  const ship = shipping.quote(province, subtotalCents);
  const coupon = shipping.resolveCoupon(couponCode, subtotalCents, db);
  const shippingCents = coupon && coupon.freeShip ? 0 : ship.feeCents;
  const discountCents = coupon ? coupon.discountCents : 0;
  const totalCents = Math.max(0, subtotalCents + shippingCents - discountCents);

  return {
    currency: config.commerce.currency,
    lines,
    itemCount: lines.reduce((n, l) => n + l.qty, 0),
    subtotalCents,
    shippingCents,
    discountCents,
    totalCents,
    freeShipThresholdCents: ship.freeShipThresholdCents,
    shipping: { ...ship, feeCents: shippingCents },
    coupon: coupon ? { code: coupon.code, description: coupon.description, type: coupon.type } : null,
  };
}

module.exports = { quote };
