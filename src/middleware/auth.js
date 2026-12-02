'use strict';
const { getDb } = require('../db');
const { verifyJwt } = require('../lib/auth');
const { unauthorized, forbidden } = require('../lib/errors');
const config = require('../config');
const crypto = require('node:crypto');

function readToken(req) {
  const header = req.get('authorization') || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

/** 有 token 就解析，无 token 放行（用于可选登录的接口） */
function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next();
  try {
    const payload = verifyJwt(token);
    const user = getDb().prepare('SELECT id, email, name, phone, role FROM users WHERE id = ?').get(payload.sub);
    if (user) req.user = user;
  } catch {
    /* 静默忽略：可选登录 */
  }
  return next();
}

function requireAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next(unauthorized());
  const payload = verifyJwt(token);
  const user = getDb().prepare('SELECT id, email, name, phone, role FROM users WHERE id = ?').get(payload.sub);
  if (!user) return next(unauthorized('账号不存在'));
  req.user = user;
  return next();
}

/** 运营台：x-admin-token 与配置一致（长度相同才比较，防时序侧信道） */
function requireAdmin(req, _res, next) {
  const given = Buffer.from(String(req.get('x-admin-token') || ''));
  const expected = Buffer.from(config.adminToken);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return next(forbidden('运营令牌无效'));
  }
  return next();
}

module.exports = { optionalAuth, requireAuth, requireAdmin, readToken };
