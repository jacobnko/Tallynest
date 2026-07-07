-- 지출 테이블과 RLS 정책을 정의하는 Supabase 초기 마이그레이션
create table if not exists public.expenses (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount numeric not null,
  category text not null check (category in ('food', 'transport', 'bills', 'shopping', 'other')),
  note text,
  spent_at date not null,
  receipt_url text,
  updated_at timestamptz not null default now(),
  deleted boolean not null default false
);

create index if not exists idx_expenses_user_updated on public.expenses (user_id, updated_at);

alter table public.expenses enable row level security;

-- Each user can only touch their own rows.
create policy "expenses_select_own" on public.expenses
  for select using (auth.uid() = user_id);

create policy "expenses_insert_own" on public.expenses
  for insert with check (auth.uid() = user_id);

create policy "expenses_update_own" on public.expenses
  for update using (auth.uid() = user_id);

-- Receipts bucket (run once; ignore error if it already exists).
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "receipts_own_folder" on storage.objects
  for all using (
    bucket_id = 'receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
