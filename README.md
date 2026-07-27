# Volu.

Finanzas personales inteligentes: registra gastos, presupuestos y metas, y escanea recibos con IA.

**Live:** [volu-app.vercel.app](https://volu-app.vercel.app)

## Stack

- React 19 + Vite (rolldown) + Tailwind CSS 4
- Supabase (Auth + Postgres + Edge Functions)
- Recharts, Lucide, PWA

## Setup local

```bash
cp .env.example .env
# Completa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY

npm install
npm run dev
```

### Gemini (escaneo de recibos)

La clave **no** va en el cliente. Despliega la Edge Function y configura el secret:

```bash
supabase functions deploy analyze-receipt
supabase secrets set GEMINI_API_KEY=tu_clave
```

Ver [docs/schema.md](docs/schema.md) para tablas y checklist RLS.

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Build producción |
| `npm run preview` | Preview del build |
| `npm run lint` | ESLint |

## Estructura

- `src/pages` — pantallas
- `src/components` — UI compartida (Navbar, modales, design system)
- `src/services` — Supabase client + recurrentes
- `src/lib` — moneda, iconos de categoría
- `supabase/functions` — proxy Gemini autenticado
