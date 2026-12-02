'use strict';
const config = require('./config');
const { createApp } = require('./app');
const { seed } = require('./db/seed');
const { getDb, closeDb } = require('./db');
const logistics = require('./services/logistics.service');

function bootstrap() {
  const seeded = seed();
  if (seeded.inserted) console.log(`[db] 初始化商品 ${seeded.inserted} 条`);
  getDb();
  return createApp();
}

const app = bootstrap();
const server = app.listen(config.port, () => {
  console.log(`\n  LUMEN Shop 已启动`);
  console.log(`  本地访问    http://localhost:${config.port}`);
  console.log(`  运营后台    http://localhost:${config.port}/admin.html   (令牌见 .env: ADMIN_TOKEN)`);
  console.log(`  承运商台    http://localhost:${config.port}/mock/carrier`);
  console.log(`  支付驱动    ${config.payment.driver}    物流驱动 ${config.logistics.driver}\n`);

  if (config.env === 'production') {
    if (!config.enableSandbox && config.payment.driver === 'mock') {
      console.warn('  ⚠ 生产环境使用 mock 支付但已关闭沙箱收银台：支付将无法完成，请切换到 alipay。\n');
    }
    if (config.jwt.secret.startsWith('lumen-dev') || config.adminToken.startsWith('lumen-dev')) {
      console.warn('  ⚠ 正在使用默认 JWT_SECRET / ADMIN_TOKEN，上线前务必替换。\n');
    }
  }
});

let timer = null;
if (config.logistics.autoAdvance && config.logistics.driver === 'mock') {
  timer = setInterval(async () => {
    try {
      const db = getDb();
      const rows = db.prepare("SELECT tracking_no FROM shipments WHERE status NOT IN ('delivered') LIMIT 5").all();
      for (const r of rows) {
        try { logistics.advance(r.tracking_no); } catch { /* 已签收则忽略 */ }
      }
    } catch (err) { console.error('[auto-advance]', err.message); }
  }, config.logistics.autoAdvanceIntervalMs);
  timer.unref();
  console.log(`[logistics] 自动推进轨迹已开启（每 ${config.logistics.autoAdvanceIntervalMs / 1000}s）`);
}

function shutdown(signal) {
  console.log(`\n[${signal}] 正在关闭…`);
  if (timer) clearInterval(timer);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = { app, server };
