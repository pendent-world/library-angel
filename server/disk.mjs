import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, chmodSync } from 'node:fs'
import { join } from 'node:path'
import { newState } from './books.mjs'
export function disk(root) {
  mkdirSync(root, { recursive: true, mode: 0o700 })
  const file = join(root, 'shelf.sqlite')
  const db = new DatabaseSync(file)
  chmodSync(file, 0o600)
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA secure_delete=ON;
 CREATE TABLE IF NOT EXISTS shelves(owner TEXT PRIMARY KEY,version INTEGER NOT NULL,data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS jackets(id TEXT PRIMARY KEY,title_key TEXT NOT NULL,record TEXT NOT NULL,jpeg BLOB);
 CREATE INDEX IF NOT EXISTS jacket_title ON jackets(title_key);
 CREATE TABLE IF NOT EXISTS photos(owner TEXT,id TEXT,bytes BLOB NOT NULL,PRIMARY KEY(owner,id));`)
  return {
    close() {
      db.close()
    },
    async references(key) {
      return db
        .prepare('SELECT record FROM jackets WHERE title_key=?')
        .all(key)
        .map((r) => JSON.parse(r.record))
    },
    async cacheRecord(key, record, bytes) {
      db.prepare('INSERT OR REPLACE INTO jackets VALUES(?,?,?,?)').run(
        record.key,
        key,
        JSON.stringify(record),
        bytes || null,
      )
    },
    async jacket(key) {
      const row = db.prepare('SELECT jpeg FROM jackets WHERE id=?').get(key)
      return row?.jpeg ? Buffer.from(row.jpeg) : null
    },
    async read(owner) {
      db.prepare('INSERT OR IGNORE INTO shelves VALUES(?,0,?)').run(
        owner,
        JSON.stringify(newState()),
      )
      const row = db.prepare('SELECT * FROM shelves WHERE owner=?').get(owner)
      return { state: JSON.parse(row.data), version: row.version }
    },
    async save(owner, v, s) {
      return (
        db
          .prepare('UPDATE shelves SET data=?,version=version+1 WHERE owner=? AND version=?')
          .run(JSON.stringify(s), owner, v).changes === 1
      )
    },
    async put(owner, id, buf) {
      db.prepare('INSERT OR IGNORE INTO photos VALUES(?,?,?)').run(owner, id, buf)
    },
    async photo(owner, id) {
      const b = db.prepare('SELECT bytes FROM photos WHERE owner=? AND id=?').get(owner, id)?.bytes
      return b ? Buffer.from(b) : null
    },
    async list(owner) {
      return db
        .prepare('SELECT id FROM photos WHERE owner=?')
        .all(owner)
        .map((x) => x.id)
    },
    async remove(owner, id) {
      db.prepare('DELETE FROM photos WHERE owner=? AND id=?').run(owner, id)
    },
  }
}
