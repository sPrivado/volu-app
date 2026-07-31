/**
 * Optional Sentry — only loads if VITE_SENTRY_DSN is set.
 * Install later: npm i @sentry/react
 */
export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || typeof window === "undefined") return;

  // Soft stub until @sentry/react is installed in the project.
  window.addEventListener("error", (event) => {
    console.error("[volu]", event.error || event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    console.error("[volu]", event.reason);
  });

  if (import.meta.env.DEV) {
    console.info("[volu] Error monitoring stub active. Set VITE_SENTRY_DSN and add @sentry/react for full Sentry.");
  }
}
