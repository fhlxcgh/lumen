'use strict';
const { getDb } = require('../db');
const { notFound } = require('../lib/errors');
const { safeJsonParse } = require('../lib/validate');

const SELECT = `
  SELECT p.*, s.id AS sku_id, s.name AS sku_name, s.price_cents AS sku_price, s.stock
  FROM products p
  JOIN skus s ON s.product_id = p.id AND s.active = 1
  WHERE p.active = 1`;

function toDto(row) {
  return {
    id: row.id,
    skuId: row.sku_id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category,
    color: row.color,
    art: row.art,
    badge: row.badge,
    priceCents: row.sku_price,
    compareAtCents: row.compare_at_cents,
    rating: row.rating,
    ratingCount: row.rating_count,
    description: row.description,
    specs: safeJsonParse(row.specs_json, []),
    stock: row.stock,
    inStock: row.stock > 0,
  };
}

function list({ category, q, sort } = {}) {
  const where = [];
  const params = [];
  if (category && category !== 'all') {
    where.push('p.category = ?');
    params.push(category);
  }
  if (q) {
    where.push('(p.name LIKE ? OR p.subtitle LIKE ? OR p.description LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  const orderBy = {
    price_asc: 'p.price_cents ASC',
    price_desc: 'p.price_cents DESC',
    rating: 'p.rating DESC, p.rating_count DESC',
    featured: 'p.sort_order ASC',
  }[sort] || 'p.sort_order ASC';

  const sql = `${SELECT}${where.length ? ` AND ${where.join(' AND ')}` : ''} ORDER BY ${orderBy}`;
  return getDb().prepare(sql).all(...params).map(toDto);
}

function getBySlug(slug) {
  const row = getDb().prepare(`${SELECT} AND p.slug = ?`).get(slug);
  if (!row) throw notFound('商品不存在或已下架');
  return toDto(row);
}

function findById(productId) {
  const row = getDb().prepare(`${SELECT} AND p.id = ?`).get(productId);
  return row ? toDto(row) : null;
}

function categories() {
  return getDb().prepare(`
    SELECT category, COUNT(*) AS count
    FROM products WHERE active = 1
    GROUP BY category ORDER BY MIN(sort_order)`).all();
}

module.exports = { list, getBySlug, findById, categories, toDto };
