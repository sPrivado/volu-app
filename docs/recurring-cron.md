# Cron server-side: process-recurring

Procesa reglas de `recurring_transactions` **sin** que el usuario abra la app.
El Dashboard sigue teniendo el fallback al cargar.

Ambos caminos usan `claim_recurring_run` (RPC atómica): si cron y cliente
corren el mismo día, solo uno inserta el movimiento.

**Importante:** `CRON_SECRET` es **obligatorio**. Sin él, la función responde 503.

## 1. Deploy

```bash
cd D:\volu-app
npx supabase functions deploy process-recurring --no-verify-jwt
npx supabase secrets set CRON_SECRET=pon_un_secreto_largo_aqui
```

## 2. Probar a mano

```bash
curl -X POST "https://arindbesqsbciavqdqqu.supabase.co/functions/v1/process-recurring" ^
  -H "x-cron-secret: pon_un_secreto_largo_aqui" ^
  -H "Content-Type: application/json"
```

Respuesta esperada: `{ "ok": true, "processed": N, "checked": M }`.

## 3. Programar diario (Supabase SQL)

Extensiones (una vez):

```sql
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;
```

Job a las 06:00 UTC (ajusta la hora):

```sql
select cron.schedule(
  'volu-process-recurring-daily',
  '0 6 * * *',
  $$
  select net.http_post(
    url := 'https://arindbesqsbciavqdqqu.supabase.co/functions/v1/process-recurring',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', 'pon_un_secreto_largo_aqui'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

Ver jobs:

```sql
select * from cron.job;
```

Quitar job:

```sql
select cron.unschedule('volu-process-recurring-daily');
```

## Notas

- Usa `SUPABASE_SERVICE_ROLE_KEY` (inyectada en Edge Functions) para saltar RLS y procesar todos los usuarios.
- `CRON_SECRET` evita que cualquiera dispare el endpoint.
- El cliente (`checkAndProcessRecurring` en Dashboard) permanece como red de seguridad.
