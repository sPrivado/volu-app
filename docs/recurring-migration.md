# Migración: recurrentes → `day_of_month`

La app escribe y lee `day_of_month`. Filas viejas pueden tener solo `frequency` / `next_due_date`.

## 1. Inspeccionar columnas

```sql
select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'recurring_transactions'
order by ordinal_position;
```

## 2. Asegurar columna canónica

```sql
alter table public.recurring_transactions
  add column if not exists day_of_month int;

alter table public.recurring_transactions
  add column if not exists last_processed_date date;
```

## 3. Backfill

Si **no** tienes `next_due_date`, usa solo esto:

```sql
update public.recurring_transactions
set day_of_month = least(extract(day from created_at)::int, 28)
where day_of_month is null
  and created_at is not null;

update public.recurring_transactions
set day_of_month = 1
where day_of_month is null;
```

Si **sí** tienes `next_due_date`:

```sql
update public.recurring_transactions
set day_of_month = least(extract(day from next_due_date::date)::int, 28)
where day_of_month is null
  and next_due_date is not null;
```

## 4. (Opcional) Constraint suave

```sql
alter table public.recurring_transactions
  drop constraint if exists recurring_day_of_month_range;

alter table public.recurring_transactions
  add constraint recurring_day_of_month_range
  check (day_of_month is null or (day_of_month >= 1 and day_of_month <= 28));
```

## 5. Verificar

```sql
select id, description, day_of_month, next_due_date, last_processed_date, frequency
from public.recurring_transactions
limit 20;
```

Tras esto, al abrir el Dashboard la app procesa reglas pendientes del mes.
