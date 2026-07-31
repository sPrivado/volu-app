-- Volu launch baseline: schema alignment + RLS
-- Apply in Supabase SQL editor if not already present.

-- Goals: app uses `deadline` (alias of target_date)
alter table if exists public.goals
  add column if not exists deadline date;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'goals' and column_name = 'target_date'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'goals' and column_name = 'deadline'
  ) then
    update public.goals set deadline = target_date where deadline is null and target_date is not null;
  end if;
end $$;

-- Receipt scan rate limit log
create table if not exists public.receipt_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists receipt_scans_user_day_idx
  on public.receipt_scans (user_id, created_at desc);

alter table public.receipt_scans enable row level security;

drop policy if exists "receipt_scans_own_select" on public.receipt_scans;
create policy "receipt_scans_own_select"
  on public.receipt_scans for select
  using (auth.uid() = user_id);

drop policy if exists "receipt_scans_own_insert" on public.receipt_scans;
create policy "receipt_scans_own_insert"
  on public.receipt_scans for insert
  with check (auth.uid() = user_id);

-- Push devices (app later)
create table if not exists public.user_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null,
  platform text,
  created_at timestamptz not null default now(),
  unique (user_id, token)
);

alter table public.user_devices enable row level security;

drop policy if exists "user_devices_own_all" on public.user_devices;
create policy "user_devices_own_all"
  on public.user_devices for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Categories UPDATE (was missing in 2026-07 audit)
drop policy if exists "Usuarios editan sus categorias" on public.categories;
create policy "Usuarios editan sus categorias"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Ensure RLS enabled on core tables
alter table if exists public.categories enable row level security;
alter table if exists public.transactions enable row level security;
alter table if exists public.budgets enable row level security;
alter table if exists public.goals enable row level security;
alter table if exists public.recurring_transactions enable row level security;
