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

- [ ] **Google OAuth** — Authentication → Providers → Google → Enable.
  - Client ID + Secret de Google Cloud Console (OAuth 2.0).
  - Redirect URI de Supabase: `https://<project-ref>.supabase.co/auth/v1/callback`
  - Site URL: `https://volu-app.vercel.app`
  - Redirect URLs: `https://volu-app.vercel.app/**` y `http://localhost:5173/**`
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

```bash
npm run deploy:prod
```

Smoke Playwright debe pasar (`npm run test:smoke`) antes de `deploy:prod`.
