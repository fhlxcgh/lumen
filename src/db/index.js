'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const config = require('../config');

let db = null;

function applySchema(handle) {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  handle.exec(sql);
}

function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const handle = new DatabaseSync(file);
  handle.exec('PRAGMA journal_mode = WAL;');
  handle.exec('PRAGMA foreign_keys = ON;');
  handle.exec('PRAGMA busy_timeout = 5000;');
  applySchema(handle);
  return handle;
}

function getDb() {
  if (!db) db = open(config.dbFile);
  return db;
}

function closeDb() {
  if (db) {
    try { db.close(); } catch { /* noop */ }
    db = null;
  }
}

/** 事务：回调内抛错自动回滚 */
function tx(fn) {
  const handle = getDb();
  handle.exec('BEGIN IMMEDIATE');
  try {
    const result = fn(handle);
    handle.exec('COMMIT');
    return result;
  } catch (err) {
    try { handle.exec('ROLLBACK'); } catch { /* noop */ }
    throw err;
  }
}

const now = () => new Date().toISOString();
const uuid = () => require('node:crypto').randomUUID();

module.exports = { getDb, open, closeDb, tx, now, uuid, applySchema };
