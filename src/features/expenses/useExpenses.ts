// 지출 목록 조회·변경과 동기화 재실행을 묶어 제공하는 훅
import { useCallback, useState } from 'react';
import {
  deleteExpense,
  insertExpense,
  listExpenses,
  updateExpense,
} from '@/core/db/expenseRepo';
import { Expense, ExpenseDraft } from '@/core/db/types';
import { useAuthStore } from '@/core/state/authStore';
import { useSyncStore } from '@/core/state/syncStore';
import { runSync } from '@/core/sync/syncEngine';

export function useExpenses() {
  const userId = useAuthStore((s) => s.userId);
  const localMode = useAuthStore((s) => s.localMode);
  const refreshPending = useSyncStore((s) => s.refreshPending);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  // Callers trigger reload explicitly (HomeScreen does it on focus) —
  // no mount effect here, so mutation-only consumers stay render-quiet.
  const reload = useCallback(async () => {
    if (!userId) return;
    const rows = await listExpenses(userId);
    setExpenses(rows);
    setLoading(false);
    await refreshPending(userId);
  }, [userId, refreshPending]);

  const add = useCallback(
    async (draft: ExpenseDraft) => {
      if (!userId) return;
      await insertExpense(userId, draft);
      await reload();
      runSync(userId, localMode); // fire-and-forget; offline rows stay pending
    },
    [userId, localMode, reload],
  );

  const edit = useCallback(
    async (id: string, draft: ExpenseDraft) => {
      if (!userId) return;
      await updateExpense(id, draft);
      await reload();
      runSync(userId, localMode);
    },
    [userId, localMode, reload],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!userId) return;
      await deleteExpense(id);
      await reload();
      runSync(userId, localMode);
    },
    [userId, localMode, reload],
  );

  return { expenses, loading, reload, add, edit, remove };
}
