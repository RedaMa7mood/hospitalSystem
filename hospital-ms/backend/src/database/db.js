/**
 * db.js — SQLite adapter (better-sqlite3)
 *
 * Exposes a single `query(sql, params)` async function that mirrors
 * the pg interface used throughout all repositories, so NO repository
 * file needs to change.
 *
 * Conventions:
 *  - Positional placeholders are written as $1, $2 … in repository SQL.
 *    This module converts them to ? before passing to SQLite.
 *  - Returns { rows: [...], rowCount: N } just like pg does.
 *  - The DB file is created automatically at first run.
 */

const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const DB_PATH =
  process.env.SQLITE_PATH ||
  path.join(__dirname, '../../../hospital_ms.db');

const db = new Database(DB_PATH);

// Enable foreign-key enforcement (SQLite has it OFF by default)
db.pragma('foreign_keys = ON');
// Write-Ahead Logging — much faster for concurrent reads
db.pragma('journal_mode = WAL');

console.log(`✅ SQLite database ready at: ${DB_PATH}`);

/**
 * Convert PostgreSQL-style $1 $2 … placeholders to SQLite ?
 */
const toSQLite = (sql) => sql.replace(/\$\d+/g, '?');

/**
 * Async query wrapper — returns { rows, rowCount }
 * Works with SELECT, INSERT … RETURNING, UPDATE … RETURNING, DELETE
 */
const query = async (sql, params = []) => {
  const converted = toSQLite(sql);
  const upper = converted.trim().toUpperCase();

  const stmt = db.prepare(converted);

  if (upper.startsWith('SELECT') || upper.startsWith('WITH')) {
    const rows = stmt.all(...params);
    return { rows, rowCount: rows.length };
  }

  // INSERT / UPDATE / DELETE
  const info = stmt.run(...params);

  // If the statement uses RETURNING, fetch the affected row(s)
  if (/RETURNING/i.test(converted)) {
    // For INSERT, grab by last inserted rowid
    // For UPDATE/DELETE, the RETURNING clause was already executed above
    // better-sqlite3 v9 supports .returning() — use it if available,
    // otherwise fall back to a follow-up SELECT on the same table.
    // Simplest reliable approach: re-run as SELECT by wrapping.
    const selectSql = converted
      .replace(/^(INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(\w+)/i, 'SELECT * FROM $2')
      .replace(/SET[\s\S]*?WHERE/i, 'WHERE')
      .replace(/VALUES[\s\S]*RETURNING/i, 'WHERE rowid =')
      .replace(/RETURNING\s+\*/i, '');

    // Fallback: fetch by rowid for INSERT, or rely on returned info
    if (upper.startsWith('INSERT')) {
      const table = converted.match(/INSERT\s+(?:OR\s+\w+\s+)?INTO\s+(\w+)/i)?.[1];
      if (table) {
        const row = db.prepare(`SELECT * FROM ${table} WHERE rowid = ?`).get(info.lastInsertRowid);
        return { rows: row ? [row] : [], rowCount: info.changes };
      }
    }

    if (upper.startsWith('UPDATE')) {
      // For UPDATE … WHERE id = $N, re-select by the id param
      const table = converted.match(/UPDATE\s+(\w+)/i)?.[1];
      const idParam = params[params.length - 1]; // id is always last param in our repos
      if (table && idParam !== undefined) {
        const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(idParam);
        return { rows: row ? [row] : [], rowCount: info.changes };
      }
    }

    if (upper.startsWith('DELETE')) {
      return { rows: [], rowCount: info.changes };
    }
  }

  return { rows: [], rowCount: info.changes };
};

module.exports = { query, db };
