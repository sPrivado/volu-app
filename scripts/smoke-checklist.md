# Smoke checklist (lanzamiento web)

## Smoke automatizado (antes de cada deploy)

```bash
npm run test:smoke          # build + Playwright (público + auth si hay creds)
npm run deploy:prod         # test:smoke && vercel --prod
```

Cubre landing, login/reset, registro, FAQ, privacidad, términos y correo de soporte.

**Auth (opcional local):** copia `.env.e2e.example` → `.env.e2e` con una cuenta confirmada.
Sin esas vars, los tests autenticados se saltan; los públicos siempre corren.

CI (GitHub Actions) también corre `npm run test:e2e` tras el build.

## Ops Auth (hacer en Dashboard antes de anunciar)

Proyecto: `arindbesqsbciavqdqqu` (Volu)

1. **Redirect URLs** → [URL Configuration](https://supabase.com/dashboard/project/arindbesqsbciavqdqqu/auth/url-configuration)
   - Site URL: `https://volu-app.vercel.app`
   - Redirect URLs (allow list):
     - `https://volu-app.vercel.app/**`
     - `https://volu-app.vercel.app/login?recovery=1`
     - `http://localhost:5173/**`
2. **Leaked passwords** → [Email provider](https://supabase.com/dashboard/project/arindbesqsbciavqdqqu/auth/providers?provider=Email)
   - Requiere plan **Pro**. En Free queda OFF (aceptado para soft launch o subir de plan).
3. **Soporte:** `gerenciavolu@gmail.com` (confirmado).

## Flujo producto

Manual hasta tener Playwright en CI:

1. Landing carga sin pantalla blanca (esperar ~1s a animaciones del hero)
2. Registro + verificación email (si Auth lo exige)
3. Login → Dashboard con nombre real
4. Categorías sugeridas en cuenta nueva
5. Crear movimiento manual
6. Escanear recibo (o mensaje amigable si falla)
7. Crear recurrente → aparece en `/recurring`
8. Presupuesto + meta
9. CSV del mes descarga
10. Reset password end-to-end (`¿Olvidaste tu contraseña?`)
11. Privacidad / Términos / FAQ en footer
12. PWA: iconos visibles al instalar
13. Móvil: editar/borrar metas y categorías visible

## Smoke público (2026-07-31)

- `/` landing + brand + CTAs: OK
- `/login` + link reset password: OK
- `/privacy`, `/terms`, `/faq` + mailto: OK
- Flujos autenticados (registro → tx → recibo → recurrente → CSV): pendiente manual con cuenta real
