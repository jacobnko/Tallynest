// 로컬 SQLite와 Supabase 간 push/pull 동기화 엔진 (updated_at 기반 LWW)
import { getSupabase } from '@/core/supabase/client';
import {
  lastSyncedAt,
  markSynced,
  pendingExpenses,
  upsertFromRemote,
} from '@/core/db/expenseRepo';
import { Expense } from '@/core/db/types';
import { useSyncStore } from '@/core/state/syncStore';

let syncing = false;

/**
 * Full sync pass: push local pending rows, then pull remote changes.
 * Safe to call repeatedly — concurrent calls are dropped.
 * No-ops (phase 'disabled') when Supabase is not configured or user is local-only.
 */
export async function runSync(userId: string, localMode: boolean): Promise<void> {
  const store = useSyncStore.getState();
  const supabase = getSupabase();

  if (!supabase || localMode) {
    store.setPhase('disabled');
    await store.refreshPending(userId);
    return;
  }
  if (syncing) return;
  syncing = true;
  store.setPhase('syncing');

  try {
    // --- PUSH: local pending rows → server (server keeps newest updated_at) ---
    const pending = await pendingExpenses(userId);
    if (pending.length > 0) {
      const rows = pending.map(({ sync_status, ...rest }) => ({
        ...rest,
        deleted: rest.deleted === 1,
      }));
      const { error: pushError } = await supabase
        .from('expenses')
        .upsert(rows, { onConflict: 'id' });
      if (pushError) throw pushError;
      await markSynced(pending.map((e) => e.id));
    }

    // --- PULL: remote rows newer than our watermark → local ---
    const watermark = await lastSyncedAt(userId);
    let query = supabase.from('expenses').select('*').eq('user_id', userId);
    if (watermark) query = query.gt('updated_at', watermark);
    const { data: remoteRows, error: pullError } = await query;
    if (pullError) throw pullError;

    for (const row of remoteRows ?? []) {
      const remote: Omit<Expense, 'sync_status'> = {
        id: row.id,
        user_id: row.user_id,
        amount: Number(row.amount),
        category: row.category,
        note: row.note,
        spent_at: row.spent_at,
        receipt_url: row.receipt_url,
        updated_at: row.updated_at,
        deleted: row.deleted ? 1 : 0,
      };
      await upsertFromRemote(remote);
    }

    store.setLastSyncAt(new Date().toISOString());
    store.setPhase('idle');
  } catch (e) {
    // Network or server failure — rows stay 'pending' and retry on next trigger.
    console.warn('[sync] failed:', e);
    store.setPhase('offline');
  } finally {
    syncing = false;
    await store.refreshPending(userId);
  }
}
