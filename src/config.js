'use strict';
/**
 * 配置：优先读环境变量，其次读项目根目录 .env（无需 dotenv 依赖）。
 * 所有金额单位统一为「分」，避免浮点误差。
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

loadEnvFile(path.join(ROOT, '.env'));

const env = process.env;
const bool = (v, d) => (v === undefined ? d : /^(1|true|yes|on)$/i.test(String(v)));
const int = (v, d) => (v === undefined || v === '' ? d : Number.parseInt(v, 10));

const isTest = env.NODE_ENV === 'test';

module.exports = {
  root: ROOT,
  env: env.NODE_ENV || 'development',
  isTest,
  port: int(env.PORT, 3000),
  // 对外可访问地址，用于 Mock 收银台回调自身
  publicBaseUrl: env.PUBLIC_BASE_URL || '',
  dbFile: env.DB_FILE || path.join(ROOT, 'data', 'lumen.db'),

  jwt: {
    secret: env.JWT_SECRET || 'lumen-dev-jwt-secret-change-me',
    ttlSeconds: int(env.JWT_TTL_SECONDS, 7 * 24 * 3600),
  },

  adminToken: env.ADMIN_TOKEN || 'lumen-dev-admin-token',

  // Mock 收银台 / 承运商控制台：生产环境默认关闭
  enableSandbox: bool(env.ENABLE_SANDBOX, (env.NODE_ENV || 'development') !== 'production'),

  commerce: {
    currency: 'CNY',
    freeShipCents: int(env.FREE_SHIP_CENTS, 39900),
    shipFeeCents: int(env.SHIP_FEE_CENTS, 1200),
    remoteShipFeeCents: int(env.REMOTE_SHIP_FEE_CENTS, 2000),
    remoteProvinces: ['新疆', '西藏', '内蒙古', '青海', '宁夏', '海南', '香港', '澳门', '台湾'],
    maxQtyPerLine: 20,
    orderTtlMinutes: int(env.ORDER_TTL_MINUTES, 30),
  },

  payment: {
    driver: env.PAYMENT_DRIVER || 'mock',
    mock: {
      secret: env.MOCK_PAY_SECRET || 'mock-pay-secret-change-me',
      // 本渠道可用支付方式
      channels: ['wechat', 'alipay', 'unionpay'],
    },
    alipay: {
      appId: env.ALIPAY_APP_ID || '',
      privateKey: (env.ALIPAY_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      alipayPublicKey: (env.ALIPAY_PUBLIC_KEY || '').replace(/\\n/g, '\n'),
      gateway: env.ALIPAY_GATEWAY || 'https://openapi.alipay.com/gateway.do',
      notifyUrl: env.ALIPAY_NOTIFY_URL || '',
      returnUrl: env.ALIPAY_RETURN_URL || '',
    },
  },

  logistics: {
    driver: env.LOGISTICS_DRIVER || 'mock',
    mock: {
      secret: env.MOCK_LOGISTICS_SECRET || 'mock-logistics-secret-change-me',
      carriers: {
        SF: '顺丰速运',
        JD: '京东物流',
        YTO: '圆通速递',
      },
    },
    kuaidi100: {
      key: env.KUAIDI100_KEY || '',
      customer: env.KUAIDI100_CUSTOMER || '',
      callbackUrl: env.KUAIDI100_CALLBACK_URL || '',
    },
    // 演示模式下自动推进轨迹（默认关闭，运营台可手动推进）
    autoAdvance: bool(env.LOGISTICS_AUTO_ADVANCE, false),
    autoAdvanceIntervalMs: int(env.LOGISTICS_AUTO_ADVANCE_MS, 20000),
  },

  rateLimit: {
    windowMs: int(env.RATE_LIMIT_WINDOW_MS, 60_000),
    maxAuthAttempts: int(env.RATE_LIMIT_AUTH_MAX, 10),
  },
};
