import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import PwaUpdateBanner from "./components/PwaUpdateBanner.jsx";
import PwaInstallBanner from "./components/PwaInstallBanner.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { initSentry } from "./lib/sentry.js";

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
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <App />
            <PwaUpdateBanner />
            <PwaInstallBanner />
            <Analytics />
            <SpeedInsights />
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
