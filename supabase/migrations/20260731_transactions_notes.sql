alter table public.transactions add column if not exists notes text;

comment on column public.transactions.notes is 'Optional free-text note on a transaction';
