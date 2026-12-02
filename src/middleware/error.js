'use strict';
const { AppError } = require('../lib/errors');
const config = require('../config');

function notFoundHandler(req, res) {
  res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: `接口不存在：${req.method} ${req.path}` } });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      ok: false,
      error: { code: err.code, message: err.message, details: err.details ?? null },
    });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: { code: 'BAD_JSON', message: '请求体不是合法 JSON' } });
  }
  console.error('[unhandled]', err);
  return res.status(500).json({
    ok: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: config.env === 'production' ? '服务暂时不可用' : String(err && err.message ? err.message : err),
    },
  });
}

module.exports = { notFoundHandler, errorHandler };
