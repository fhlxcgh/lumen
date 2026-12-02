'use strict';
/**
 * 支付适配器：createPayment / verifyNotify / refund。
 * mock：完整模拟收银台 + 异步通知（带 HMAC 签名，可验签、可重放测试）。
 * alipay：真实支付宝「电脑网站支付」RSA2 签名与异步通知验签，需商户密钥。
 */
const crypto = require('node:crypto');
const config = require('../../config');
const { intentNo } = require('../../lib/ids');
const { rsa2Sign, rsa2Verify } = require('../../lib/sign');
const { AppError } = require('../../lib/errors');

const CHANNEL_LABEL = { wechat: '微信支付', alipay: '支付宝', unionpay: '银联' };

const mock = {
  name: 'mock',
  async createPayment({ order, channel }) {
    if (!config.payment.mock.channels.includes(channel)) {
      throw new AppError(400, 'CHANNEL_UNSUPPORTED', `Mock 渠道不支持该支付方式：${channel}`);
    }
    const no = intentNo();
    return {
      intentNo: no,
      provider: 'mock',
      channel,
      amountCents: order.totalCents,
      // 收银台页（同源），由前端跳转
      redirectUrl: `/mock/pay/${no}`,
      expiresInSeconds: 30 * 60,
    };
  },
  /** 支付宝异步通知是 form 表单；mock 是 JSON，统一在 service 层转成事件对象 */
  verifyNotify() {
    return true; // 由 service 层用 HMAC 校验后调用
  },
  async refund({ payment, amountCents }) {
    return {
      providerRefundNo: `MRF${Date.now()}${crypto.randomBytes(2).toString('hex')}`,
      amountCents,
      status: 'succeeded',
      refundedAt: new Date().toISOString(),
    };
  },
};

/** 支付宝电脑网站支付（page pay） */
const alipay = {
  name: 'alipay',
  requireConfigured() {
    const c = config.payment.alipay;
    if (!c.appId || !c.privateKey) {
      throw new AppError(503, 'PAYMENT_NOT_CONFIGURED',
        '支付宝未配置：请设置 ALIPAY_APP_ID / ALIPAY_PRIVATE_KEY / ALIPAY_PUBLIC_KEY 后重启');
    }
  },
  async createPayment({ order, channel }) {
    this.requireConfigured();
    const c = config.payment.alipay;
    const biz = {
      out_trade_no: order.orderNo,
      total_amount: (order.totalCents / 100).toFixed(2),
      subject: `LUMEN 订单 ${order.orderNo}`,
      product_code: 'FAST_INSTANT_TRADE_PAY',
      timeout_express: `${config.commerce.orderTtlMinutes}m`,
    };
    const params = {
      app_id: c.appId,
      method: 'alipay.trade.page.pay',
      format: 'JSON',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      version: '1.0',
      notify_url: c.notifyUrl,
      return_url: c.returnUrl,
      biz_content: JSON.stringify(biz),
    };
    const content = Object.keys(params).sort().filter((k) => params[k] !== '' && params[k] != null)
      .map((k) => `${k}=${params[k]}`).join('&');
    params.sign = rsa2Sign(content, c.privateKey);
    const url = `${c.gateway}?${new URLSearchParams(params).toString()}`;
    return {
      intentNo: order.orderNo,
      provider: 'alipay',
      channel: 'alipay',
      amountCents: order.totalCents,
      redirectUrl: url,
      raw: { outTradeNo: order.orderNo, totalAmount: biz.total_amount, channel },
    };
  },
  /** 支付宝异步通知：剔除 sign / sign_type，按 key 排序拼接后 RSA2 验签 */
  verifyNotify(payload) {
    this.requireConfigured();
    const sign = payload.sign;
    const signType = payload.sign_type;
    if (!sign) return false;
    const content = Object.keys(payload).sort()
      .filter((k) => k !== 'sign' && k !== 'sign_type' && payload[k] !== '')
      .map((k) => `${k}=${payload[k]}`).join('&');
    const ok = signType === 'RSA2'
      ? rsa2Verify(content, sign, config.payment.alipay.alipayPublicKey)
      : false;
    // 附加校验：app_id 与金额（金额由 service 层比对订单）
    return ok && payload.app_id === config.payment.alipay.appId;
  },
  async refund({ payment, amountCents, reason }) {
    this.requireConfigured();
    const c = config.payment.alipay;
    const params = {
      app_id: c.appId,
      method: 'alipay.trade.refund',
      format: 'JSON',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      version: '1.0',
      biz_content: JSON.stringify({
        out_trade_no: payment.order_no,
        refund_amount: (amountCents / 100).toFixed(2),
        refund_reason: reason || '用户退款',
      }),
    };
    const content = Object.keys(params).sort().filter((k) => params[k] !== '' && params[k] != null)
      .map((k) => `${k}=${params[k]}`).join('&');
    params.sign = rsa2Sign(content, c.privateKey);
    const res = await fetch(c.gateway, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: new URLSearchParams(params).toString(),
    });
    const json = await res.json();
    const node = json.alipay_trade_refund_response || {};
    if (node.code !== '10000') {
      throw new AppError(502, 'REFUND_FAILED', node.sub_msg || node.msg || '支付宝退款失败');
    }
    return {
      providerRefundNo: node.trade_no || '',
      amountCents,
      status: 'succeeded',
      refundedAt: new Date().toISOString(),
      raw: node,
    };
  },
};

const DRIVERS = { mock, alipay };

function current() {
  const driver = DRIVERS[config.payment.driver];
  if (!driver) throw new Error(`未知支付驱动：${config.payment.driver}`);
  return driver;
}

module.exports = { current, CHANNEL_LABEL };
