# Analytics (post-lanzamiento)

Opción recomendada: **Plausible** o **PostHog** (privacy-friendly).

1. Crear proyecto y obtener dominio/key.
2. Añadir en Vercel: `VITE_ANALYTICS_DOMAIN` (Plausible) o `VITE_POSTHOG_KEY`.
3. Cargar el script solo tras consentimiento en landing/login (banner cookie si aplica).
4. No trackear páginas autenticadas con PII (email, montos).

Hasta entonces, usar Vercel Analytics / Web Analytics del dashboard de Vercel.
