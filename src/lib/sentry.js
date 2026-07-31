let SentryMod = null;
let enabled = false;
let initPromise = null;

/**
 * Loads @sentry/react only when VITE_SENTRY_DSN is set (keeps main chunk lean).
 */
export function initSentry() {
  if (initPromise) return initPromise;

  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || typeof window === "undefined") {
    initPromise = Promise.resolve();
    return initPromise;
  }

  initPromise = import("@sentry/react")
    .then((Sentry) => {
      SentryMod = Sentry;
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
    })
    .catch((err) => {
      if (import.meta.env.DEV) console.error("[volu] Sentry init failed", err);
    });

  return initPromise;
}

export function captureException(error, context) {
  if (!enabled || !SentryMod) {
    if (import.meta.env.DEV) console.error("[volu]", error, context);
    return;
  }
  SentryMod.captureException(error, context ? { extra: context } : undefined);
}

export function captureMessage(message, level = "info") {
  if (!enabled || !SentryMod) return;
  SentryMod.captureMessage(message, level);
}

export function setSentryUser(user) {
  const apply = () => {
    if (!enabled || !SentryMod) return;
    if (!user) {
      SentryMod.setUser(null);
      return;
    }
    SentryMod.setUser({ id: user.id });
  };

  if (!initPromise) {
    apply();
    return;
  }
  initPromise.then(apply);
}
