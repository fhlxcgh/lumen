'use strict';
/**
 * 回调签名（Mock 网关 / Mock 承运商 / 快递100 webhook 共用）
 * 形式：x-lumen-signature: t=<unix秒>,v1=<hmac_sha256(`${t}.${rawBody}`)>
 */
const crypto = require('node:crypto');

const TOLERANCE_SECONDS = 300;

function sign(secret, rawBody, timestamp = Math.floor(Date.now() / 1000)) {
  const v1 = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  return `t=${timestamp},v1=${v1}`;
}

function verify(secret, rawBody, header, { tolerance = TOLERANCE_SECONDS } = {}) {
  if (typeof header !== 'string') return { ok: false, reason: '缺少签名头' };
  const map = Object.fromEntries(header.split(',').map((p) => {
    const i = p.indexOf('=');
    return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
  }));
  const t = Number(map.t);
  if (!Number.isFinite(t)) return { ok: false, reason: '签名时间戳无效' };
  if (Math.abs(Math.floor(Date.now() / 1000) - t) > tolerance) return { ok: false, reason: '签名已过期' };
  const body = typeof rawBody === 'string' ? rawBody : String(rawBody);
  const expected = crypto.createHmac('sha256', secret).update(`${t}.${body}`).digest('hex');
  const got = map.v1 || '';
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false, reason: '签名不匹配' };
  return { ok: true };
}

/** 支付宝 RSA2 签名（真实驱动使用） */
function rsa2Sign(content, privateKey) {
  return crypto.createSign('RSA-SHA256').update(content, 'utf8').sign(privateKey, 'base64');
}

function rsa2Verify(content, signature, publicKey) {
  return crypto.createVerify('RSA-SHA256').update(content, 'utf8').verify(publicKey, signature, 'base64');
}

module.exports = { sign, verify, rsa2Sign, rsa2Verify };
