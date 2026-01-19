const path = require('path');
const sqlite3 = require('sqlite3').verbose();

/**
 * Resolve the SQLite database file path from env.
 * The database container provides SQLITE_DB env var.
 */
function resolveDbPath() {
  const configured = process.env.SQLITE_DB;
  if (!configured) {
    // Fall back to local dev DB file inside container workspace.
    return path.join(process.cwd(), 'data', 'todo.sqlite');
  }
  return configured;
}

let db;

/**
 * Get (and lazily create) the sqlite3 Database instance.
 * @returns {sqlite3.Database}
 */
function getDb() {
  if (!db) {
    const dbPath = resolveDbPath();
    db = new sqlite3.Database(dbPath);
    // Enforce foreign keys.
    db.exec('PRAGMA foreign_keys = ON;');
  }
  return db;
}

// Promise wrappers for sqlite3 callback APIs
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().run(sql, params, function onRun(err) {
      if (err) return reject(err);
      return resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().get(sql, params, (err, row) => {
      if (err) return reject(err);
      return resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().all(sql, params, (err, rows) => {
      if (err) return reject(err);
      return resolve(rows);
    });
  });
}

module.exports = {
  getDb,
  run,
  get,
  all,
};
