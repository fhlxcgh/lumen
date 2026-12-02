'use strict';
class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const badRequest = (msg, details) => new AppError(400, 'BAD_REQUEST', msg, details);
const unauthorized = (msg = '请先登录') => new AppError(401, 'UNAUTHORIZED', msg);
const forbidden = (msg = '没有权限执行该操作') => new AppError(403, 'FORBIDDEN', msg);
const notFound = (msg = '资源不存在') => new AppError(404, 'NOT_FOUND', msg);
const conflict = (code, msg, details) => new AppError(409, code, msg, details);
const unprocessable = (code, msg, details) => new AppError(422, code, msg, details);
const tooMany = (msg = '操作过于频繁，请稍后再试') => new AppError(429, 'RATE_LIMITED', msg);

module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict, unprocessable, tooMany };
