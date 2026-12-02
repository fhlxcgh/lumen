'use strict';
const crypto = require('node:crypto');

const pad = (n, len = 2) => String(n).padStart(len, '0');

function stamp(date = new Date()) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function randomCode(len = 6) {
  const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  const bytes = crypto.randomBytes(len);
  for (let i = 0; i < len; i += 1) out += chars[bytes[i] % chars.length];
  return out;
}

const orderNo = (date = new Date()) => `LM${stamp(date)}${randomCode(6)}`;
const intentNo = (date = new Date()) => `PI${stamp(date)}${randomCode(8)}`;
const refundNo = (date = new Date()) => `RF${stamp(date)}${randomCode(6)}`;
const trackingNo = (carrier) => `${carrier}${Date.now().toString().slice(-9)}${randomCode(3)}`;

module.exports = { orderNo, intentNo, refundNo, trackingNo, randomCode, stamp };
