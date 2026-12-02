-- LUMEN 电商数据库结构（SQLite）
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  phone         TEXT,
  role          TEXT NOT NULL DEFAULT 'customer',
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS addresses (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver   TEXT NOT NULL,
  phone      TEXT NOT NULL,
  province   TEXT NOT NULL,
  city       TEXT NOT NULL,
  district   TEXT NOT NULL,
  detail     TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id);

CREATE TABLE IF NOT EXISTS products (
  id               TEXT PRIMARY KEY,
  slug             TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  subtitle         TEXT NOT NULL DEFAULT '',
  category         TEXT NOT NULL,
  price_cents      INTEGER NOT NULL,
  compare_at_cents INTEGER,
  rating           REAL NOT NULL DEFAULT 5,
  rating_count     INTEGER NOT NULL DEFAULT 0,
  badge            TEXT,
  color            TEXT NOT NULL DEFAULT '',
  art              TEXT NOT NULL DEFAULT '',
  description      TEXT NOT NULL DEFAULT '',
  specs_json       TEXT NOT NULL DEFAULT '[]',
  sort_order       INTEGER NOT NULL DEFAULT 0,
  active           INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_cat ON products(category, sort_order);

CREATE TABLE IF NOT EXISTS skus (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  stock       INTEGER NOT NULL DEFAULT 0,
  active      INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_skus_product ON skus(product_id);

CREATE TABLE IF NOT EXISTS coupons (
  code         TEXT PRIMARY KEY,
  type         TEXT NOT NULL,              -- fixed | free_ship
  value_cents  INTEGER NOT NULL DEFAULT 0,
  min_subtotal INTEGER NOT NULL DEFAULT 0,
  max_uses     INTEGER NOT NULL DEFAULT 9999,
  used_count   INTEGER NOT NULL DEFAULT 0,
  active       INTEGER NOT NULL DEFAULT 1,
  expires_at   TEXT,
  description  TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS orders (
  id                 TEXT PRIMARY KEY,
  order_no           TEXT NOT NULL UNIQUE,
  user_id            TEXT NOT NULL REFERENCES users(id),
  status             TEXT NOT NULL,        -- pending_payment | paid | shipped | delivered | refunding | refunded | cancelled
  subtotal_cents     INTEGER NOT NULL,
  shipping_cents     INTEGER NOT NULL,
  discount_cents     INTEGER NOT NULL DEFAULT 0,
  total_cents        INTEGER NOT NULL,
  currency           TEXT NOT NULL DEFAULT 'CNY',
  coupon_code        TEXT,
  receiver_json      TEXT NOT NULL,
  remark             TEXT,
  idempotency_key    TEXT,
  carrier            TEXT,
  tracking_no        TEXT,
  paid_at            TEXT,
  shipped_at         TEXT,
  delivered_at       TEXT,
  cancelled_at       TEXT,
  expires_at         TEXT,
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_idem ON orders(user_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id               TEXT PRIMARY KEY,
  order_id         TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       TEXT NOT NULL,
  sku_id           TEXT NOT NULL,
  name             TEXT NOT NULL,
  sku_name         TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  qty              INTEGER NOT NULL,
  line_total_cents INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS payments (
  id             TEXT PRIMARY KEY,
  intent_no      TEXT NOT NULL UNIQUE,
  order_id       TEXT NOT NULL REFERENCES orders(id),
  provider       TEXT NOT NULL,
  channel        TEXT NOT NULL,
  amount_cents   INTEGER NOT NULL,
  status         TEXT NOT NULL,            -- pending | succeeded | failed | refunded
  transaction_id TEXT,
  raw_json       TEXT,
  paid_at        TEXT,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);

-- 回调事件幂等表：同一 event_id 只处理一次
CREATE TABLE IF NOT EXISTS gateway_events (
  id          TEXT PRIMARY KEY,            -- provider:event_id
  provider    TEXT NOT NULL,
  topic       TEXT NOT NULL,               -- payment | logistics
  payload     TEXT NOT NULL,
  received_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipments (
  id          TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(id),
  carrier     TEXT NOT NULL,
  carrier_name TEXT NOT NULL,
  tracking_no TEXT NOT NULL UNIQUE,
  status      TEXT NOT NULL,               -- created | picked_up | in_transit | out_for_delivery | delivered | exception
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipments_order ON shipments(order_id);

CREATE TABLE IF NOT EXISTS shipment_events (
  id          TEXT PRIMARY KEY,
  shipment_id TEXT NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  status      TEXT NOT NULL,
  description TEXT NOT NULL,
  location    TEXT NOT NULL DEFAULT '',
  happened_at TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_shipment ON shipment_events(shipment_id, happened_at);

CREATE TABLE IF NOT EXISTS refunds (
  id          TEXT PRIMARY KEY,
  refund_no   TEXT NOT NULL UNIQUE,
  order_id    TEXT NOT NULL REFERENCES orders(id),
  payment_id  TEXT,
  amount_cents INTEGER NOT NULL,
  reason      TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL,               -- requested | succeeded | rejected
  provider_refund_no TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_refunds_order ON refunds(order_id);

CREATE TABLE IF NOT EXISTS inventory_logs (
  id         TEXT PRIMARY KEY,
  sku_id     TEXT NOT NULL,
  delta      INTEGER NOT NULL,
  reason     TEXT NOT NULL,
  order_id   TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subscribers (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);
