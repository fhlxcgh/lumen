'use strict';
const config = require('../config');
const { getDb, now } = require('../db');
const { unprocessable } = require('../lib/errors');

const { freeShipCents, shipFeeCents, remoteShipFeeCents, remoteProvinces } = config.commerce;

function isRemote(province = '') {
  return remoteProvinces.some((p) => String(province).includes(p));
}

/** 运费规则：满 ¥399 免运费；偏远地区固定 ¥20；否则 ¥12 */
function quote(province, subtotalCents = 0) {
  const remote = isRemote(province);
  let feeCents = 0;
  if (remote) feeCents = remoteShipFeeCents;
  else if (subtotalCents < freeShipCents) feeCents = shipFeeCents;

  return {
    province: province || '',
    remote,
    feeCents,
    freeShipThresholdCents: freeShipCents,
    estimatedDays: remote ? '3–5 个工作日' : '1–2 个工作日',
    note: remote
      ? '偏远地区由顺丰陆运发出，时效 3–5 个工作日'
      : feeCents === 0
        ? '已满足包邮条件，工作日 16:00 前下单当日发出'
        : `再买 ¥${((freeShipCents - subtotalCents) / 100).toFixed(0)} 即可免运费`,
  };
}

/** 优惠券校验：返回可抵扣金额（分）与运费减免标记 */
function resolveCoupon(code, subtotalCents, db = getDb()) {
  if (!code) return null;
  const row = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(String(code).toUpperCase());
  if (!row) throw unprocessable('COUPON_INVALID', '优惠码不存在或已失效');
  if (row.expires_at && row.expires_at < now()) throw unprocessable('COUPON_EXPIRED', '优惠码已过期');
  if (row.used_count >= row.max_uses) throw unprocessable('COUPON_EXHAUSTED', '优惠码已被领完');
  if (subtotalCents < row.min_subtotal) {
    throw unprocessable('COUPON_THRESHOLD', `该优惠码需满 ¥${(row.min_subtotal / 100).toFixed(0)} 可用`);
  }
  return {
    code: row.code,
    type: row.type,
    valueCents: row.value_cents,
    description: row.description,
    freeShip: row.type === 'free_ship',
    discountCents: row.type === 'fixed' ? Math.min(row.value_cents, subtotalCents) : 0,
  };
}

module.exports = { quote, isRemote, resolveCoupon };
