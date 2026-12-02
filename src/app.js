'use strict';
const path = require('node:path');
const express = require('express');
const config = require('./config');
const { getDb } = require('./db');
const { notFoundHandler, errorHandler } = require('./middleware/error');

const catalogRoutes = require('./routes/catalog');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhooks');
const mockRoutes = require('./routes/mock');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    next();
  });

  const rawSaver = (req, _res, buf) => { if (buf && buf.length) req.rawBody = buf.toString('utf8'); };
  app.use(express.json({ limit: '256kb', verify: rawSaver }));
  app.use(express.urlencoded({ extended: false, limit: '256kb', verify: rawSaver }));

  app.get('/api/health', (_req, res) => {
    const db = getDb();
    const products = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
    const orders = db.prepare('SELECT COUNT(*) AS c FROM orders').get().c;
    res.json({
      ok: true,
      data: {
        status: 'ok',
        env: config.env,
        now: new Date().toISOString(),
        products,
        orders,
        paymentDriver: config.payment.driver,
        logisticsDriver: config.logistics.driver,
        version: require('../package.json').version,
      },
    });
  });

  app.use('/api', catalogRoutes);
  app.use('/api', authRoutes);
  app.use('/api', orderRoutes);
  app.use('/api', paymentRoutes);
  app.use('/api', adminRoutes);
  app.use('/api', webhookRoutes);

  // Mock 收银台 / 承运商控制台（页面 + 接口）；生产默认关闭
  if (config.enableSandbox) app.use(mockRoutes);

  const publicDir = path.join(config.root, 'public');
  app.use(express.static(publicDir, { extensions: ['html'], maxAge: config.isTest ? 0 : '1h' }));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
