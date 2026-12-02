'use strict';
const express = require('express');
const { getDb } = require('../db');
const { requireAdmin } = require('../middleware/auth');
const orders = require('../services/order.service');
const payments = require('../services/payment.service');
const logistics = require('../services/logistics.service');
const v = require('../lib/validate');

const router = express.Router();
// 逐路由校验运营令牌

router.get('/admin/orders', requireAdmin, (req, res, next) => {
  try {
    const db = getDb();
    const limit = req.query.limit ? v.int(req.query.limit, 'limit', { min: 1, max: 100 }) : 50;
    const status = req.query.status ? String(req.query.status) : null;
    const params = [];
    let sql = `SELECT o.*, u.email, u.name AS user_name FROM orders o JOIN users u ON u.id = o.user_id`;
    if (status) { sql += ' WHERE o.status = ?'; params.push(status); }
    sql += ' ORDER BY o.created_at DESC LIMIT ?';
    params.push(limit);
    const rows = db.prepare(sql).all(...params);
    res.json({
      ok: true,
      data: rows.map((r) => ({
        orderNo: r.order_no, status: r.status, email: r.email, userName: r.user_name,
        totalCents: r.total_cents, carrier: r.carrier, trackingNo: r.tracking_no,
        createdAt: r.created_at, paidAt: r.paid_at,
      })),
    });
  } catch (err) { next(err); }
});

router.get('/admin/orders/:orderNo', requireAdmin, (req, res, next) => {
  try { res.json({ ok: true, data: orders.detail(req.params.orderNo) }); } catch (err) { next(err); }
});

/** 手工出运单（支付成功会自动出单，此接口用于补单/换承运商） */
router.post('/admin/orders/:orderNo/ship', requireAdmin, (req, res, next) => {
  try {
    const carrier = req.body.carrier ? String(req.body.carrier).toUpperCase() : undefined;
    res.json({ ok: true, data: orders.ensureShipment(req.params.orderNo, carrier) });
  } catch (err) { next(err); }
});

router.get('/admin/shipments', requireAdmin, (req, res, next) => {
  try { res.json({ ok: true, data: logistics.listShipments({ limit: 50 }) }); } catch (err) { next(err); }
});

router.post('/admin/shipments/:trackingNo/advance', requireAdmin, (req, res, next) => {
  try { res.json({ ok: true, data: logistics.advance(req.params.trackingNo) }); } catch (err) { next(err); }
});

router.get('/admin/refunds', requireAdmin, (req, res, next) => {
  try { res.json({ ok: true, data: payments.listRefunds({ status: req.query.status ? String(req.query.status) : undefined }) }); } catch (err) { next(err); }
});

router.post('/admin/refunds/:refundNo/approve', requireAdmin, async (req, res, next) => {
  try { res.json({ ok: true, data: await payments.approveRefund(req.params.refundNo) }); } catch (err) { next(err); }
});

router.post('/admin/refunds/:refundNo/reject', requireAdmin, (req, res, next) => {
  try {
    const note = req.body.note ? v.str(req.body.note, '驳回说明', { max: 100 }) : '';
    res.json({ ok: true, data: payments.rejectRefund(req.params.refundNo, note) });
  } catch (err) { next(err); }
});

router.get('/admin/stats', requireAdmin, (_req, res, next) => {
  try {
    const db = getDb();
    const byStatus = db.prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status').all();
    const revenue = db.prepare("SELECT COALESCE(SUM(total_cents),0) AS cents, COUNT(*) AS orders FROM orders WHERE paid_at IS NOT NULL AND status NOT IN ('refunded','cancelled')").get();
    const lowStock = db.prepare('SELECT s.id, s.stock, p.name FROM skus s JOIN products p ON p.id = s.product_id WHERE s.stock <= 10 ORDER BY s.stock ASC').all();
    res.json({
      ok: true,
      data: {
        ordersByStatus: Object.fromEntries(byStatus.map((r) => [r.status, r.count])),
        revenueCents: revenue.cents,
        paidOrders: revenue.orders,
        lowStock: lowStock.map((r) => ({ skuId: r.id, name: r.name, stock: r.stock })),
      },
    });
  } catch (err) { next(err); }
});

module.exports = router;
