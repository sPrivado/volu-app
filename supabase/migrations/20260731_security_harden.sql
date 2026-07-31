-- Harden RLS init plans, FK indexes, and atomic receipt scan claims.

-- Indexes for common user_id / category_id lookups
create index if not exists categories_user_id_idx on public.categories (user_id);
create index if not exists transactions_user_id_idx on public.transactions (user_id);
create index if not exists transactions_category_id_idx on public.transactions (category_id);
create index if not exists budgets_user_id_idx on public.budgets (user_id);
create index if not exists budgets_category_id_idx on public.budgets (category_id);
create index if not exists goals_user_id_idx on public.goals (user_id);
create index if not exists recurring_transactions_user_id_idx on public.recurring_transactions (user_id);
create index if not exists recurring_transactions_category_id_idx on public.recurring_transactions (category_id);
create index if not exists user_devices_user_id_idx on public.user_devices (user_id);

-- Atomic daily receipt claim (prevents TOCTOU parallel over-scan)
create or replace function public.claim_receipt_scan(p_daily_limit integer default 20)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  uid uuid := (select auth.uid());
  used integer;
  lim integer := greatest(coalesce(p_daily_limit, 20), 1);
  day_start timestamptz := date_trunc('day', timezone('utc', now()));
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  perform pg_advisory_xact_lock(hashtext(uid::text || ':receipt_scan'));

  select count(*)::integer into used
  from public.receipt_scans
  where user_id = uid
    and created_at >= day_start;

  if used >= lim then
    return jsonb_build_object(
      'ok', false,
      'reason', 'limit',
      'used', used,
      'limit', lim
    );
  end if;

  insert into public.receipt_scans (user_id) values (uid);

  return jsonb_build_object(
    'ok', true,
    'used', used + 1,
    'limit', lim
  );
end;
$$;

revoke all on function public.claim_receipt_scan(integer) from public;
grant execute on function public.claim_receipt_scan(integer) to authenticated;

-- RLS: wrap auth.uid() in (select ...) for initplan performance
-- categories
drop policy if exists "Usuarios ven sus categorias" on public.categories;
create policy "Usuarios ven sus categorias"
  on public.categories for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Usuarios crean sus categorias" on public.categories;
create policy "Usuarios crean sus categorias"
  on public.categories for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Usuarios editan sus categorias" on public.categories;
create policy "Usuarios editan sus categorias"
  on public.categories for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own categories" on public.categories;
create policy "Users can delete their own categories"
  on public.categories for delete
  using ((select auth.uid()) = user_id);

-- transactions
drop policy if exists "Usuarios ven sus transacciones" on public.transactions;
create policy "Usuarios ven sus transacciones"
  on public.transactions for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Usuarios crean sus transacciones" on public.transactions;
create policy "Usuarios crean sus transacciones"
  on public.transactions for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Usuarios editan sus transacciones" on public.transactions;
create policy "Usuarios editan sus transacciones"
  on public.transactions for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Usuarios borran sus transacciones" on public.transactions;
create policy "Usuarios borran sus transacciones"
  on public.transactions for delete
  using ((select auth.uid()) = user_id);

-- budgets / goals / recurring (ALL policies)
drop policy if exists "Users can manage their own budgets" on public.budgets;
create policy "Users can manage their own budgets"
  on public.budgets for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own goals" on public.goals;
create policy "Users can manage their own goals"
  on public.goals for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own recurring" on public.recurring_transactions;
create policy "Users can manage their own recurring"
  on public.recurring_transactions for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- receipt_scans / user_devices
drop policy if exists "receipt_scans_own_select" on public.receipt_scans;
create policy "receipt_scans_own_select"
  on public.receipt_scans for select
  using ((select auth.uid()) = user_id);

drop policy if exists "receipt_scans_own_insert" on public.receipt_scans;
create policy "receipt_scans_own_insert"
  on public.receipt_scans for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_devices_own_all" on public.user_devices;
create policy "user_devices_own_all"
  on public.user_devices for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
