// 지출 도메인 타입과 동기화 상태 타입 정의
import { Category } from '@/core/config/categories';

export type SyncStatus = 'synced' | 'pending';

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  category: Category;
  note: string | null;
  spent_at: string; // 'YYYY-MM-DD'
  receipt_url: string | null;
  updated_at: string; // ISO timestamp, used for sync (LWW)
  deleted: number; // 0 | 1 — soft delete for sync
  sync_status: SyncStatus; // local-only column
}

export type ExpenseDraft = Pick<Expense, 'amount' | 'category' | 'note' | 'spent_at' | 'receipt_url'>;
