// SQLite 데이터베이스 오픈과 스키마 마이그레이션을 담당
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'tallynest.db';
const SCHEMA_VERSION = 1;

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await migrate(db);
  return db;
}

async function migrate(database: SQLite.SQLiteDatabase): Promise<void> {
  const row = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current >= SCHEMA_VERSION) return;

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      note TEXT,
      spent_at TEXT NOT NULL,
      receipt_url TEXT,
      updated_at TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0,
      sync_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE INDEX IF NOT EXISTS idx_expenses_spent_at ON expenses (spent_at DESC);
    CREATE INDEX IF NOT EXISTS idx_expenses_sync ON expenses (sync_status);

    PRAGMA user_version = ${SCHEMA_VERSION};
  `);
}

/** Test/reset helper — wipes all local data. */
export async function resetDatabase(): Promise<void> {
  const database = await getDb();
  await database.execAsync('DELETE FROM expenses;');
}
