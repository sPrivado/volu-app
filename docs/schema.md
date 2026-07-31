# Volu — Schema & RLS checklist

Inferred from the app queries. Apply and verify in the Supabase SQL editor.

## Tables

### `categories`
| Column | Type | Notes |
|--------|------|--------|
| id | uuid PK | |
| user_id | uuid | → auth.users |
| name | text | |
| type | text | `income` \| `expense` |
| icon | text | lucide key, e.g. `utensils` |
| color | text | optional hex |
| created_at | timestamptz | default now() |

### `transactions`
| Column | Type | Notes |
|--------|------|--------|
| id | uuid PK | |
| user_id | uuid | → auth.users |
| amount | numeric | |
| description | text | |
| date | date | |
| category_id | uuid | → categories.id |
| created_at | timestamptz | |

### `budgets`
| Column | Type | Notes |
|--------|------|--------|
| id | uuid PK | |
| user_id | uuid | |
| category_id | uuid | → categories.id |
| amount_limit | numeric | |
| month | int | optional if using date range |
| year | int | optional |
| created_at | timestamptz | |

### `goals`
| Column | Type | Notes |
|--------|------|--------|
| id | uuid PK | |
| user_id | uuid | |
| name | text | |
| target_amount | numeric | |
| current_amount | numeric | default 0 |
| deadline | date | nullable (app field; also accept target_date legacy) |
| created_at | timestamptz | |

### `recurring_transactions`
| Column | Type | Notes |
|--------|------|--------|
| id | uuid PK | |
| user_id | uuid | |
| amount | numeric | |
| description | text | |
| category_id | uuid | |
| day_of_month | int | 1–28 recommended |
| last_processed_date | date | nullable |
| created_at | timestamptz | |

> Deprecated fields (do not use): `frequency`, `next_due_date`. Prefer `day_of_month`.

## RLS checklist

For **each** table above, confirm:

1. RLS is **enabled**.
2. `SELECT` policy: `auth.uid() = user_id`
3. `INSERT` policy: `auth.uid() = user_id` (with `WITH CHECK`)
4. `UPDATE` policy: `auth.uid() = user_id`
5. `DELETE` policy: `auth.uid() = user_id`

Example pattern:

```sql
alter table public.transactions enable row level security;

create policy "transactions_own_select"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "transactions_own_insert"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "transactions_own_update"
  on public.transactions for update
  using (auth.uid() = user_id);

create policy "transactions_own_delete"
  on public.transactions for delete
  using (auth.uid() = user_id);
```

Repeat for `categories`, `budgets`, `goals`, `recurring_transactions`.

## Edge Function secret

```bash
supabase secrets set GEMINI_API_KEY=your_key
```

## Current policy audit (2026-07)

Verified live policies:

| Table | Coverage | Notes |
|-------|----------|--------|
| `transactions` | SELECT/INSERT/UPDATE/DELETE | Duplicate policies exist; safe but noisy |
| `categories` | SELECT/INSERT/DELETE | **Was missing UPDATE** — add below |
| `budgets` | ALL (`auth.uid() = user_id`) | OK |
| `goals` | ALL (`auth.uid() = user_id`) | OK |
| `recurring_transactions` | ALL (`auth.uid() = user_id`) | OK |

### Fix: categories UPDATE

```sql
create policy "Usuarios editan sus categorias"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

### Optional cleanup (transactions duplicates)

```sql
drop policy if exists "Usuarios borran sus movimientos" on public.transactions;
drop policy if exists "Usuarios insertan sus movimientos" on public.transactions;
drop policy if exists "Usuarios ven sus propios movimientos" on public.transactions;
```

Keep one policy per command (`Usuarios … sus transacciones` / `movimientos` — whichever names you prefer).
