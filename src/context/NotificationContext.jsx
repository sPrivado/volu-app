import React, { createContext, useContext, useState, useCallback } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

const NotificationContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [history, setHistory] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notify = useCallback((message, type = "info") => {
    const id = Date.now();
    const newNotification = { id, message, type, date: new Date() };
    setToasts((prev) => [...prev, newNotification]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000,
    );
    setHistory((prev) => [newNotification, ...prev]);
    setUnreadCount((prev) => prev + 1);
  }, []);

  const markAllAsRead = () => setUnreadCount(0);
  const clearHistory = () => {
    setHistory([]);
    setUnreadCount(0);
  };

  const notification = {
    success: (msg) => notify(msg, "success"),
    error: (msg) => notify(msg, "error"),
    info: (msg) => notify(msg, "info"),
    history,
    unreadCount,
    markAllAsRead,
    clearHistory,
  };

  return (
    <NotificationContext.Provider value={notification}>
      {children}
      <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-99999 flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`
              pointer-events-auto flex items-center gap-3 px-5 py-4 rounded-2xl shadow-[var(--volu-shadow)] border text-sm font-medium animate-slide-in-right min-w-[280px] max-w-[360px] bg-volu-surface
              ${t.type === "success" ? "text-volu-emerald border-volu-emerald/30" : ""}
              ${t.type === "error" ? "text-volu-rose border-rose-200" : ""}
              ${t.type === "info" ? "text-volu-ink border-volu-border" : ""}
            `}
          >
            {t.type === "success" && (
              <CheckCircle className="w-5 h-5 shrink-0" />
            )}
            {t.type === "error" && <AlertCircle className="w-5 h-5 shrink-0" />}
            {t.type === "info" && <Info className="w-5 h-5 shrink-0" />}
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              className="text-volu-muted hover:text-volu-ink"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== t.id))
              }
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
