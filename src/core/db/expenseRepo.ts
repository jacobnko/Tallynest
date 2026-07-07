// 지출 CRUD와 조회 쿼리를 제공하는 SQLite 리포지토리 (로컬이 source of truth)
import { getDb } from './database';
import { Expense, ExpenseDraft } from './types';
import { Category } from '@/core/config/categories';
import { uuid } from '@/core/utils/uuid';

function nowIso(): string {
  return new Date().toISOString();
}

export async function insertExpense(userId: string, draft: ExpenseDraft): Promise<Expense> {
  const db = await getDb();
  const expense: Expense = {
    id: uuid(),
    user_id: userId,
    amount: draft.amount,
    category: draft.category,
    note: draft.note,
    spent_at: draft.spent_at,
    receipt_url: draft.receipt_url,
    updated_at: nowIso(),
    deleted: 0,
    sync_status: 'pending',
  };
  await db.runAsync(
    `INSERT INTO expenses (id, user_id, amount, category, note, spent_at, receipt_url, updated_at, deleted, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending')`,
    expense.id, expense.user_id, expense.amount, expense.category,
    expense.note, expense.spent_at, expense.receipt_url, expense.updated_at,
  );
  return expense;
}

export async function updateExpense(id: string, draft: ExpenseDraft): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE expenses
     SET amount = ?, category = ?, note = ?, spent_at = ?, receipt_url = ?,
         updated_at = ?, sync_status = 'pending'
     WHERE id = ?`,
    draft.amount, draft.category, draft.note, draft.spent_at, draft.receipt_url,
    nowIso(), id,
  );
}

/** Soft delete — kept locally as a tombstone until synced. */
export async function deleteExpense(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE expenses SET deleted = 1, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
    nowIso(), id,
  );
}

export async function listExpenses(userId: string): Promise<Expense[]> {
  const db = await getDb();
  return db.getAllAsync<Expense>(
    `SELECT * FROM expenses
     WHERE user_id = ? AND deleted = 0
     ORDER BY spent_at DESC, updated_at DESC`,
    userId,
  );
}

export async function getExpense(id: string): Promise<Expense | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Expense>('SELECT * FROM expenses WHERE id = ?', id);
  return row ?? null;
}

export interface CategoryTotal {
  category: Category;
  total: number;
  count: number;
}

/** Per-category totals for one month (monthKey = 'YYYY-MM'). */
export async function categoryTotals(userId: string, monthKey: string): Promise<CategoryTotal[]> {
  const db = await getDb();
  return db.getAllAsync<CategoryTotal>(
    `SELECT category, SUM(amount) AS total, COUNT(*) AS count
     FROM expenses
     WHERE user_id = ? AND deleted = 0 AND spent_at LIKE ?
     GROUP BY category
     ORDER BY total DESC`,
    userId, `${monthKey}%`,
  );
}

export interface MonthTotal {
  monthKey: string;
  total: number;
}

/** Monthly totals for the last N months that have data. */
export async function monthlyTotals(userId: string, limit: number = 6): Promise<MonthTotal[]> {
  const db = await getDb();
  return db.getAllAsync<MonthTotal>(
    `SELECT substr(spent_at, 1, 7) AS monthKey, SUM(amount) AS total
     FROM expenses
     WHERE user_id = ? AND deleted = 0
     GROUP BY monthKey
     ORDER BY monthKey DESC
     LIMIT ?`,
    userId, limit,
  );
}

export async function pendingCount(userId: string): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>(
    `SELECT COUNT(*) AS n FROM expenses WHERE user_id = ? AND sync_status = 'pending'`,
    userId,
  );
  return row?.n ?? 0;
}

/** Rows waiting to be pushed to the server (includes tombstones). */
export async function pendingExpenses(userId: string): Promise<Expense[]> {
  const db = await getDb();
  return db.getAllAsync<Expense>(
    `SELECT * FROM expenses WHERE user_id = ? AND sync_status = 'pending'`,
    userId,
  );
}

export async function markSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE expenses SET sync_status = 'synced' WHERE id IN (${placeholders})`,
    ...ids,
  );
}

/** Apply a remote row locally (pull). Last-write-wins by updated_at. */
export async function upsertFromRemote(remote: Omit<Expense, 'sync_status'>): Promise<void> {
  const db = await getDb();
  const local = await db.getFirstAsync<Expense>('SELECT * FROM expenses WHERE id = ?', remote.id);
  if (local && local.updated_at >= remote.updated_at) return; // local is newer or equal
  await db.runAsync(
    `INSERT INTO expenses (id, user_id, amount, category, note, spent_at, receipt_url, updated_at, deleted, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced')
     ON CONFLICT(id) DO UPDATE SET
       amount = excluded.amount,
       category = excluded.category,
       note = excluded.note,
       spent_at = excluded.spent_at,
       receipt_url = excluded.receipt_url,
       updated_at = excluded.updated_at,
       deleted = excluded.deleted,
       sync_status = 'synced'`,
    remote.id, remote.user_id, remote.amount, remote.category, remote.note,
    remote.spent_at, remote.receipt_url, remote.updated_at, remote.deleted,
  );
}

/** Latest updated_at among synced rows — the pull watermark. */
export async function lastSyncedAt(userId: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ ts: string | null }>(
    `SELECT MAX(updated_at) AS ts FROM expenses WHERE user_id = ? AND sync_status = 'synced'`,
    userId,
  );
  return row?.ts ?? null;
}
