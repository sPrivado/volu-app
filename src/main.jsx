import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import PwaUpdateBanner from "./components/PwaUpdateBanner.jsx";
import { initSentry, Sentry } from "./lib/sentry.js";

initSentry();

const originalConsoleError = console.error;
console.error = (...args) => {
  if (
    typeof args[0] === "string" &&
    args[0].includes(
      "The width(-1) and height(-1) of chart should be greater than 0",
    )
  ) {
    return;
  }
  originalConsoleError(...args);
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Sentry.ErrorBoundary
      fallback={
        <div className="min-h-dvh flex flex-col items-center justify-center bg-volu-paper text-volu-ink px-6 text-center">
          <p className="font-display text-2xl font-semibold mb-2">
            Algo salió mal
          </p>
          <p className="text-sm text-volu-muted mb-6 max-w-sm">
            El error quedó registrado. Recarga la página o vuelve al inicio.
          </p>
          <a
            href="/"
            className="px-4 py-2 rounded-xl bg-volu-emerald text-white text-sm font-semibold"
          >
            Ir al inicio
          </a>
        </div>
      }
      showDialog={false}
    >
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <App />
            <PwaUpdateBanner />
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </Sentry.ErrorBoundary>
  </StrictMode>,
);
