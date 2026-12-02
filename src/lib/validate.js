'use strict';
const crypto = require('node:crypto');
const { badRequest } = require('./errors');

const money = (cents) => `¥${(cents / 100).toFixed(2).replace(/\.00$/, '')}`;

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^1[3-9]\d{9}$/;

function str(value, field, { min = 1, max = 200, trim = true, required = true } = {}) {
  if (value === undefined || value === null) {
    if (required) throw badRequest(`缺少参数：${field}`);
    return '';
  }
  let s = String(value);
  if (trim) s = s.trim();
  if (required && s.length < min) throw badRequest(`${field}不能为空`);
  if (s.length > max) throw badRequest(`${field}长度不能超过 ${max} 个字符`);
  return s;
}

function email(value) {
  const s = str(value, '邮箱', { max: 120 }).toLowerCase();
  if (!EMAIL_RE.test(s)) throw badRequest('邮箱格式不正确');
  return s;
}

function phone(value, field = '手机号') {
  const s = str(value, field, { max: 20 }).replace(/[\s-]/g, '');
  if (!PHONE_RE.test(s)) throw badRequest(`${field}格式不正确（需 11 位手机号）`);
  return s;
}

function password(value) {
  const s = String(value ?? '');
  if (s.length < 8 || s.length > 72) throw badRequest('密码长度需为 8–72 位');
  if (!/[a-zA-Z]/.test(s) || !/\d/.test(s)) throw badRequest('密码需同时包含字母和数字');
  return s;
}

function int(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER, fallback } = {}) {
  if (value === undefined || value === null || value === '') {
    if (fallback !== undefined) return fallback;
    throw badRequest(`缺少参数：${field}`);
  }
  const n = Number(value);
  if (!Number.isInteger(n)) throw badRequest(`${field}需为整数`);
  if (n < min || n > max) throw badRequest(`${field}需在 ${min}–${max} 之间`);
  return n;
}

/** 购物车明细：只接受 skuId + qty，价格一律服务端重算 */
function cartItems(raw) {
  if (!Array.isArray(raw) || raw.length === 0) throw badRequest('购物车为空');
  if (raw.length > 50) throw badRequest('单笔订单商品种类过多');
  const seen = new Map();
  return raw.map((it) => {
    if (!it || typeof it !== 'object') throw badRequest('购物车明细格式不正确');
    const skuId = str(it.skuId, '商品编号', { max: 40 });
    const qty = int(it.qty, '购买数量', { min: 1, max: 99 });
    if (seen.has(skuId)) throw badRequest('购物车存在重复商品');
    seen.set(skuId, true);
    return { skuId, qty };
  });
}

function address(raw) {
  if (!raw || typeof raw !== 'object') throw badRequest('请填写收货地址');
  return {
    receiver: str(raw.receiver, '收货人', { max: 30 }),
    phone: phone(raw.phone, '收货人手机号'),
    province: str(raw.province, '省份', { max: 30 }),
    city: str(raw.city, '城市', { max: 30 }),
    district: str(raw.district, '区县', { max: 30 }),
    detail: str(raw.detail, '详细地址', { max: 120 }),
  };
}

function idempotencyKey(raw) {
  if (raw === undefined || raw === null || raw === '') return crypto.randomUUID();
  return str(raw, '幂等键', { max: 80 });
}

function safeJsonParse(text, fallback) {
  try { return JSON.parse(text); } catch { return fallback; }
}

module.exports = { money, str, email, phone, password, int, cartItems, address, idempotencyKey, safeJsonParse, EMAIL_RE, PHONE_RE };
