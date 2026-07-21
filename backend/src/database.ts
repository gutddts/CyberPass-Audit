import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from './config';

const dbDir = path.dirname(config.DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(config.DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      department TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      target_id INTEGER,
      password_label TEXT,
      score INTEGER NOT NULL,
      strength TEXT NOT NULL,
      entropy REAL NOT NULL,
      length INTEGER NOT NULL,
      has_uppercase INTEGER NOT NULL DEFAULT 0,
      has_lowercase INTEGER NOT NULL DEFAULT 0,
      has_digits INTEGER NOT NULL DEFAULT 0,
      has_special INTEGER NOT NULL DEFAULT 0,
      is_common_password INTEGER NOT NULL DEFAULT 0,
      is_compromised INTEGER NOT NULL DEFAULT 0,
      breach_count INTEGER NOT NULL DEFAULT 0,
      warnings TEXT,
      suggestions TEXT,
      compliance_nist INTEGER NOT NULL DEFAULT 0,
      compliance_cis INTEGER NOT NULL DEFAULT 0,
      compliance_pci INTEGER NOT NULL DEFAULT 0,
      crack_time_seconds REAL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (target_id) REFERENCES audit_targets(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS compliance_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_history_id INTEGER NOT NULL,
      standard TEXT NOT NULL,
      passed INTEGER NOT NULL DEFAULT 0,
      details TEXT,
      checked_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (audit_history_id) REFERENCES audit_history(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_audit_history_user_id ON audit_history(user_id);
    CREATE INDEX IF NOT EXISTS idx_audit_history_created_at ON audit_history(created_at);
    CREATE INDEX IF NOT EXISTS idx_audit_targets_user_id ON audit_targets(user_id);
    CREATE INDEX IF NOT EXISTS idx_compliance_reports_audit_id ON compliance_reports(audit_history_id);
  `);
}

export default db;
