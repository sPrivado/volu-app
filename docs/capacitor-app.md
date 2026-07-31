# Volu — App nativa (Fase D)

Enfoque: **Capacitor** sobre la SPA actual + el mismo Supabase. No reescribir en React Native para v1.

## Setup (cuando la web esté estable 2–4 semanas)

```bash
npm i -D @capacitor/cli
npm i @capacitor/core @capacitor/ios @capacitor/android @capacitor/camera @capacitor/preferences @capacitor/app
npx cap init Volu com.volu.app --web-dir dist
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

## Checklist técnico

1. **Desactivar PWA service worker** en builds nativos (`vite.config.js` condicional `CAPACITOR=1`).
2. **Cámara:** en `AddTransaction`, si `Capacitor.isNativePlatform()`, usar `@capacitor/camera` en lugar de `<input type="file">`.
3. **Deep links:** configurar Universal Links / App Links para `/login?recovery=1` y confirmación de email.
4. **Tokens:** migrar sesión de `localStorage` a `@capacitor/preferences` o Secure Storage en nativo.
5. **Push:** tabla `user_devices` (ya en migración `20260731_launch_baseline.sql`) + FCM/APNs.
6. **Stores:** privacy nutrition labels, borrado de cuenta (flujo en Ajustes), Sign in with Apple/Google.

## Fuera de v1 nativa

- Offline-first / sync queue
- Biometría (puede añadirse como unlock de app sin cambiar Supabase)
