// 동기화 상태(대기 건수·진행 여부·마지막 성공 시각)를 노출하는 스토어
import { create } from 'zustand';
import { pendingCount } from '@/core/db/expenseRepo';

export type SyncPhase = 'idle' | 'syncing' | 'offline' | 'disabled';

interface SyncState {
  phase: SyncPhase;
  pending: number;
  lastSyncAt: string | null;
  setPhase: (phase: SyncPhase) => void;
  setLastSyncAt: (ts: string) => void;
  refreshPending: (userId: string) => Promise<void>;
}

export const useSyncStore = create<SyncState>((set) => ({
  phase: 'idle',
  pending: 0,
  lastSyncAt: null,
  setPhase: (phase) => set({ phase }),
  setLastSyncAt: (ts) => set({ lastSyncAt: ts }),
  refreshPending: async (userId) => {
    const pending = await pendingCount(userId);
    set({ pending });
  },
}));
