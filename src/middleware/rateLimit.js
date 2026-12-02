'use strict';
const config = require('../config');
const { tooMany } = require('../lib/errors');

/** 极简滑动窗口限流（单实例内存版，够用于登录/下单防刷） */
function rateLimit({ windowMs = config.rateLimit.windowMs, max = 30, key = (req) => req.ip } = {}) {
  const hits = new Map();
  return function limiter(req, res, next) {
    const k = `${key(req)}:${req.method}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const list = (hits.get(k) || []).filter((t) => now - t < windowMs);
    list.push(now);
    hits.set(k, list);
    res.set('X-RateLimit-Limit', String(max));
    res.set('X-RateLimit-Remaining', String(Math.max(0, max - list.length)));
    if (list.length > max) return next(tooMany());
    return next();
  };
}

module.exports = { rateLimit };
