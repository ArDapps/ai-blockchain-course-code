import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync('../data/activity.db');

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS blocks (
    hash TEXT PRIMARY KEY,
    number INTEGER NOT NULL,
    time INTEGER NOT NULL,
    live INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS payments (
    block TEXT NOT NULL REFERENCES blocks (hash),
    position INTEGER NOT NULL,
    sender TEXT NOT NULL,
    receiver TEXT NOT NULL,
    PRIMARY KEY (block, position)
  );
`);

export const addBlock = db.prepare(`
  INSERT INTO blocks (hash, number, time) VALUES (?, ?, ?)
  ON CONFLICT (hash) DO UPDATE SET live = 1
`);
export const addPayment = db.prepare(`
  INSERT OR IGNORE INTO payments VALUES (?, ?, ?, ?)
`);
export const newest = db.prepare(`
  SELECT number, hash FROM blocks
  WHERE live = 1 ORDER BY number DESC LIMIT 1
`);
export const retire = db.prepare(`
  UPDATE blocks SET live = 0 WHERE hash = ?
`);
