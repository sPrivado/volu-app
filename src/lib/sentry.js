import * as Sentry from "@sentry/react";

let enabled = false;

/**
 * Init Sentry when VITE_SENTRY_DSN is set (Vercel env / .env.local).
 * Without DSN, the app runs with no monitoring overhead.
 */
export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || typeof window === "undefined") return;

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
    ignoreErrors: [
      "The width(-1) and height(-1) of chart should be greater than 0",
      "ResizeObserver loop",
    ],
  });

  enabled = true;
}

export function captureException(error, context) {
  if (!enabled) {
    if (import.meta.env.DEV) console.error("[volu]", error, context);
    return;
  }
  Sentry.captureException(error, context ? { extra: context } : undefined);
}

export function captureMessage(message, level = "info") {
  if (!enabled) return;
  Sentry.captureMessage(message, level);
}

export function setSentryUser(user) {
  if (!enabled) return;
  if (!user) {
    Sentry.setUser(null);
    return;
  }
  Sentry.setUser({
    id: user.id,
    email: user.email || undefined,
  });
}

export { Sentry };
