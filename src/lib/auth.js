'use strict';
const crypto = require('node:crypto');
const config = require('../config');
const { unauthorized } = require('./errors');

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64, SCRYPT).toString('hex');
  return `scrypt$${SCRYPT.N}$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [scheme, n, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64, { ...SCRYPT, N: Number(n) || SCRYPT.N });
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function signJwt(payload, ttlSeconds = config.jwt.ttlSeconds) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + ttlSeconds, iss: 'lumen' };
  const head = b64url(JSON.stringify(header));
  const data = b64url(JSON.stringify(body));
  const sig = crypto.createHmac('sha256', config.jwt.secret).update(`${head}.${data}`).digest('base64url');
  return `${head}.${data}.${sig}`;
}

function verifyJwt(token) {
  if (typeof token !== 'string') throw unauthorized('登录凭证无效');
  const parts = token.split('.');
  if (parts.length !== 3) throw unauthorized('登录凭证无效');
  const [head, data, sig] = parts;
  const expected = crypto.createHmac('sha256', config.jwt.secret).update(`${head}.${data}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw unauthorized('登录凭证无效');

  let payload;
  try { payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')); } catch { throw unauthorized('登录凭证无效'); }
  if (!payload.exp || payload.exp * 1000 < Date.now()) throw unauthorized('登录已过期，请重新登录');
  return payload;
}

module.exports = { hashPassword, verifyPassword, signJwt, verifyJwt };
