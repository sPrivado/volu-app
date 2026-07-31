-- Atomic claim + insert for recurring rules (cron + client fallback).
-- Winner of the race inserts one transaction; losers get false and skip.

create or replace function public.claim_recurring_run(
  p_rule_id uuid,
  p_period_date date
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.recurring_transactions%rowtype;
begin
  if p_rule_id is null or p_period_date is null then
    return false;
  end if;

  update public.recurring_transactions
  set
    last_processed_date = p_period_date,
    day_of_month = coalesce(
      day_of_month,
      least(extract(day from p_period_date)::int, 28)
    )
  where id = p_rule_id
    and (auth.uid() is null or user_id = auth.uid())
    and (
      last_processed_date is null
      or last_processed_date < p_period_date
    )
  returning * into r;

  if not found then
    return false;
  end if;

  insert into public.transactions (
    user_id,
    amount,
    description,
    category_id,
    date
  )
  values (
    r.user_id,
    r.amount,
    r.description || ' (Automático)',
    r.category_id,
    p_period_date
  );

  return true;
end;
$$;

revoke all on function public.claim_recurring_run(uuid, date) from public;
grant execute on function public.claim_recurring_run(uuid, date) to authenticated;
grant execute on function public.claim_recurring_run(uuid, date) to service_role;

comment on function public.claim_recurring_run(uuid, date) is
  'Atomically claims a recurring period and inserts the auto transaction. Safe under concurrent cron + client.';
