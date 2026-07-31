# Soft launch — checklist ops (Volu)

## Producto (hecho en app)

- [x] Onboarding checklist 1ª visita
- [x] Empty states con CTA (categorías, metas, búsqueda)
- [x] Cambiar contraseña en Ajustes
- [x] Editar recurrentes
- [x] Banner beta + página `/beta`
- [x] Feedback mailto desde Ajustes / Navbar / banner
- [x] Vercel Analytics + Speed Insights
- [x] Captura `utm_*` en Landing (`sessionStorage`)

## Auth / seguridad (manual en Supabase)

### Google OAuth (activar para que “Continuar con Google” funcione)

Proyecto: `arindbesqsbciavqdqqu`

1. **Google Cloud Console** → [APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials)
   - Crear proyecto (o usar uno existente) → **Create credentials → OAuth client ID**.
   - Application type: **Web application**.
   - Authorized JavaScript origins:
     - `https://volu-app.vercel.app`
     - `http://localhost:5173`
   - Authorized redirect URIs (exacto):
     - `https://arindbesqsbciavqdqqu.supabase.co/auth/v1/callback`
   - Copia **Client ID** y **Client Secret**.

2. **Supabase** → [Auth → Providers → Google](https://supabase.com/dashboard/project/arindbesqsbciavqdqqu/auth/providers?provider=Google)
   - Enable Google.
   - Pega Client ID y Client Secret → Save.

3. **Supabase** → [URL Configuration](https://supabase.com/dashboard/project/arindbesqsbciavqdqqu/auth/url-configuration)
   - Site URL: `https://volu-app.vercel.app`
   - Redirect URLs (añadir si faltan):
     - `https://volu-app.vercel.app/**`
     - `https://volu-app.vercel.app/dashboard`
     - `http://localhost:5173/**`
     - `http://localhost:5173/dashboard`

4. **Probar:** abre `/login` → Continuar con Google → debe volver a `/dashboard` autenticado.

- [ ] Google OAuth configurado (checklist arriba)
- [ ] **HaveIBeenPwned / leaked password protection** — requiere plan **Pro** de Auth.
  - Dashboard → Authentication → Providers / Attack Protection → enable “Leaked password protection”.
  - En Free queda OFF; documentado en `/beta` como límite conocido.
- [ ] Revisar Site URL + Redirect URLs tras cambios de dominio.
- [ ] Confirmar cron `process-recurring` + `CRON_SECRET`.

## Growth / invites

1. Comparte `https://volu-app.vercel.app/beta` con invitados.
2. Pide que usen el checklist y envíen feedback a `gerenciavolu@gmail.com`.
3. Opcional: links con UTM, p. ej.  
   `https://volu-app.vercel.app/?utm_source=whatsapp&utm_medium=invite&utm_campaign=beta1`
4. En Vercel → Analytics / Speed Insights: habilitar el proyecto si el panel lo pide.

## Deploy gate

Prod se publica **solo por CLI** (smoke + `vercel --prod`). Los auto-deploys de Git están desactivados en `vercel.json` (`git.deploymentEnabled: false`) para evitar entradas “Blocked” duplicadas en el dashboard.

```bash
npm run deploy:prod
```

Smoke Playwright debe pasar antes de `deploy:prod`.
