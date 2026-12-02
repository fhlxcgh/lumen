'use strict';
const express = require('express');
const { getDb, now, uuid } = require('../db');
const { hashPassword, verifyPassword, signJwt } = require('../lib/auth');
const v = require('../lib/validate');
const { conflict, unauthorized, notFound, forbidden } = require('../lib/errors');
const { requireAuth } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');

const router = express.Router();
const authLimiter = rateLimit({ max: 10, windowMs: 60_000 });

function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, phone: u.phone || '', role: u.role };
}

function issue(u) {
  return { token: signJwt({ sub: u.id, email: u.email }), user: publicUser(u) };
}

router.post('/auth/register', authLimiter, (req, res, next) => {
  try {
    const email = v.email(req.body.email);
    const password = v.password(req.body.password);
    const name = v.str(req.body.name, '昵称', { max: 30 });
    const phone = req.body.phone ? v.phone(req.body.phone) : null;
    const db = getDb();
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
      throw conflict('EMAIL_TAKEN', '该邮箱已注册，请直接登录');
    }
    const id = uuid();
    db.prepare('INSERT INTO users (id, email, password_hash, name, phone, role, created_at) VALUES (?,?,?,?,?,?,?)')
      .run(id, email, hashPassword(password), name, phone, 'customer', now());
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    res.status(201).json({ ok: true, data: issue(user) });
  } catch (err) { next(err); }
});

router.post('/auth/login', authLimiter, (req, res, next) => {
  try {
    const email = v.email(req.body.email);
    const password = String(req.body.password || '');
    const user = getDb().prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      throw unauthorized('邮箱或密码不正确');
    }
    res.json({ ok: true, data: issue(user) });
  } catch (err) { next(err); }
});

router.get('/auth/me', requireAuth, (req, res) => {
  res.json({ ok: true, data: { user: publicUser(req.user) } });
});

// ---------- 收货地址 ----------
router.get('/addresses', requireAuth, (req, res) => {
  const rows = getDb().prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC').all(req.user.id);
  res.json({ ok: true, data: rows.map((a) => ({
    id: a.id, receiver: a.receiver, phone: a.phone, province: a.province,
    city: a.city, district: a.district, detail: a.detail, isDefault: !!a.is_default,
  })) });
});

router.post('/addresses', requireAuth, (req, res, next) => {
  try {
    const a = v.address(req.body);
    const db = getDb();
    const id = uuid();
    const isDefault = req.body.isDefault ? 1 : 0;
    db.exec('BEGIN');
    try {
      if (isDefault) db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
      db.prepare('INSERT INTO addresses (id, user_id, receiver, phone, province, city, district, detail, is_default, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .run(id, req.user.id, a.receiver, a.phone, a.province, a.city, a.district, a.detail, isDefault, now());
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
    res.status(201).json({ ok: true, data: { id, ...a, isDefault: !!isDefault } });
  } catch (err) { next(err); }
});

router.delete('/addresses/:id', requireAuth, (req, res, next) => {
  try {
    const row = getDb().prepare('SELECT user_id FROM addresses WHERE id = ?').get(req.params.id);
    if (!row) throw notFound('地址不存在');
    if (row.user_id !== req.user.id) throw forbidden('无权删除该地址');
    getDb().prepare('DELETE FROM addresses WHERE id = ?').run(req.params.id);
    res.json({ ok: true, data: { deleted: req.params.id } });
  } catch (err) { next(err); }
});

// ---------- 订阅 ----------
router.post('/subscribe', (req, res, next) => {
  try {
    const email = v.email(req.body.email);
    const db = getDb();
    db.prepare('INSERT OR IGNORE INTO subscribers (id, email, created_at) VALUES (?,?,?)').run(uuid(), email, now());
    res.status(201).json({ ok: true, data: { email, subscribed: true } });
  } catch (err) { next(err); }
});

module.exports = router;
