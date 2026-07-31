import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import { initSentry } from "./lib/sentry.js";

initSentry();

// --- INICIO DEL PARCHE:
const originalConsoleError = console.error;
console.error = (...args) => {
  // Ignora el error específico de Recharts sobre width/height negativos
  if (
    typeof args[0] === "string" &&
    args[0].includes(
      "The width(-1) and height(-1) of chart should be greater than 0",
    )
  ) {
    return;
  }
  // Muestra cualquier otro error normalmente
  originalConsoleError(...args);
};
// --- FIN DEL PARCHE ---

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
