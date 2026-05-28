import * as SQLite from 'expo-sqlite';
import type { SyncQueueItem } from '@op/types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb() {
  dbPromise ??= SQLite.openDatabaseAsync('op-distribuidora.db');
  return dbPromise;
}

export async function initOfflineDatabase() {
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY NOT NULL,
      entity TEXT NOT NULL,
      action TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS local_customers (
      id TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS local_orders (
      id TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS local_visits (
      id TEXT PRIMARY KEY NOT NULL,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export async function enqueueSync(item: SyncQueueItem) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO sync_queue (id, entity, action, payload, created_at, attempts) VALUES (?, ?, ?, ?, ?, ?)',
    item.id,
    item.entity,
    item.action,
    JSON.stringify(item.payload),
    item.createdAt,
    item.attempts,
  );
}

export async function listQueue(): Promise<SyncQueueItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>('SELECT * FROM sync_queue ORDER BY created_at ASC');
  return rows.map((row) => ({
    id: row.id,
    entity: row.entity,
    action: row.action,
    payload: JSON.parse(row.payload),
    createdAt: row.created_at,
    attempts: row.attempts,
  }));
}

export async function removeQueueItem(id: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM sync_queue WHERE id = ?', id);
}
