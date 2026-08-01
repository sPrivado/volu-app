import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";
import {
  BarChart3,
  LayoutGrid,
  LogOut,
  Settings,
  Bell,
  Trash2,
  CheckCircle,
  Info,
  PieChart,
  Target,
  Plus,
  Camera,
  Home,
  AlertCircle,
  RefreshCw,
  MessageCircle,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";
import { feedbackMailto } from "../lib/support";
import { stashPendingReceiptScan } from "../lib/pendingReceiptScan";

const NAV_LINKS = [
  { to: "/dashboard", icon: BarChart3, label: "Dashboard" },
  { to: "/categories", icon: LayoutGrid, label: "Categorías" },
  { to: "/budgets", icon: PieChart, label: "Presupuestos" },
  { to: "/goals", icon: Target, label: "Metas" },
  { to: "/recurring", icon: RefreshCw, label: "Recurrentes" },
];

const SideNavItem = ({ to, icon: NavIcon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
        isActive
          ? "bg-volu-emerald-soft text-volu-emerald font-bold"
          : "text-volu-muted hover:text-volu-ink hover:bg-black/[0.03]"
      }`}
    >
      <NavIcon
        className={`w-4 h-4 shrink-0 ${isActive ? "stroke-[2.5px]" : ""}`}
      />
      {label}
    </Link>
  );
};

const MobileNavItem = ({ to, icon: NavIcon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl transition-all ${
        isActive
          ? "text-volu-emerald font-bold"
          : "text-volu-muted hover:text-volu-ink"
      }`}
    >
      <NavIcon className={`w-6 h-6 ${isActive ? "stroke-[2.5px]" : ""}`} />
      <span className="text-[10px]">{label}</span>
    </Link>
  );
};

const NotificationsDropdown = ({ history, clearHistory }) => (
  <div className="absolute right-0 top-12 w-[320px] md:w-[360px] bg-volu-surface border border-volu-border rounded-2xl shadow-[var(--volu-shadow)] overflow-hidden animate-fade-in z-50">
    <div className="p-4 border-b border-volu-border flex justify-between items-center bg-volu-paper/80">
      <h3 className="text-sm font-bold text-volu-ink">Notificaciones</h3>
      {history.length > 0 && (
        <button
          onClick={clearHistory}
          className="text-[10px] text-volu-muted hover:text-volu-rose flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" /> Borrar
        </button>
      )}
    </div>
    <div className="max-h-[300px] overflow-y-auto">
      {history.length === 0 ? (
        <div className="p-8 text-center text-volu-muted text-xs">
          Sin notificaciones.
        </div>
      ) : (
        history.map((item) => (
          <div
            key={item.id}
            className="p-4 border-b border-volu-border/60 flex gap-3 hover:bg-volu-paper transition"
          >
            <div className="mt-1">
              {item.type === "success" ? (
                <CheckCircle className="w-4 h-4 text-volu-emerald" />
              ) : item.type === "error" ? (
                <AlertCircle className="w-4 h-4 text-volu-rose" />
              ) : (
                <Info className="w-4 h-4 text-volu-emerald" />
              )}
            </div>
            <p className="text-sm text-volu-ink">{item.message}</p>
          </div>
        ))
      )}
    </div>
  </div>
);

export default function Navbar({ onOpenSettings, userName = "" }) {
  const navigate = useNavigate();
  const { unreadCount, history, markAllAsRead, clearHistory } =
    useNotification();
  const [showNotifications, setShowNotifications] = useState(false);
  const desktopNotifRef = useRef(null);
  const mobileNotifRef = useRef(null);
  const fabScanRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const inDesktop = desktopNotifRef.current?.contains(event.target);
      const inMobile = mobileNotifRef.current?.contains(event.target);
      if (!inDesktop && !inMobile) setShowNotifications(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleNotifications = () => {
    if (!showNotifications) markAllAsRead();
    setShowNotifications(!showNotifications);
  };

  const handleSignOut = () => supabase.auth.signOut();
  const displayName = userName || "Cuenta";
  const initial = displayName.charAt(0).toUpperCase();

  const handleFabScan = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result;
          if (typeof result !== "string") {
            reject(new Error("No se pudo leer la imagen"));
            return;
          }
          resolve(result.split(",")[1]);
        };
        reader.onerror = () => reject(new Error("Error leyendo archivo"));
        reader.readAsDataURL(file);
      });
      stashPendingReceiptScan({
        base64,
        mimeType: file.type || "image/jpeg",
      });
      navigate("/add?scan=1");
    } catch {
      // stay on page; Add will show tip if needed
    }
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-[220px] shrink-0 h-dvh sticky top-0 flex-col border-r border-volu-border bg-volu-surface px-3 py-5">
        <Link
          to="/dashboard"
          className="font-display font-semibold text-xl flex items-center gap-2.5 text-volu-ink px-3 mb-8"
        >
          <img src="/logo.svg" alt="Volu" className="w-8 h-8 rounded-lg" />
          Volu.
        </Link>

        <nav className="flex flex-col gap-1">
          {NAV_LINKS.map((item) => (
            <SideNavItem key={item.to} {...item} />
          ))}
        </nav>

        <div className="flex-1 min-h-4" aria-hidden />

        <div className="space-y-3">
          <Link
            to="/add"
            className="flex items-center justify-center gap-2 mx-1 px-3 py-2.5 rounded-xl bg-volu-emerald text-white text-sm font-semibold hover:bg-emerald-700 transition"
          >
            <Plus className="w-4 h-4" /> Nuevo
          </Link>

          <div className="border-t border-volu-border pt-3 space-y-1">
            <div className="flex items-center gap-1 px-1">
              {onOpenSettings && (
                <button
                  onClick={onOpenSettings}
                  className="p-2 text-volu-muted hover:text-volu-ink hover:bg-black/5 rounded-lg"
                  aria-label="Ajustes"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}
              <a
                href={feedbackMailto()}
                className="p-2 text-volu-muted hover:text-volu-ink hover:bg-black/5 rounded-lg"
                aria-label="Enviar feedback"
                title="Feedback"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <div className="relative" ref={desktopNotifRef}>
                <button
                  onClick={handleToggleNotifications}
                  className={`p-2 rounded-lg relative ${showNotifications ? "text-volu-ink bg-black/5" : "text-volu-muted hover:text-volu-ink hover:bg-black/5"}`}
                  aria-label="Notificaciones"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-volu-rose rounded-full" />
                  )}
                </button>
                {showNotifications && (
                  <NotificationsDropdown
                    history={history}
                    clearHistory={clearHistory}
                  />
                )}
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 text-volu-muted hover:text-volu-ink hover:bg-black/5 rounded-lg ml-auto"
                aria-label="Salir"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
              <div className="w-9 h-9 rounded-full bg-volu-emerald-soft text-volu-emerald flex items-center justify-center text-sm font-bold shrink-0">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate capitalize">
                  {displayName}
                </p>
                <p className="text-[11px] text-volu-muted">Personal</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-volu-paper/90 backdrop-blur-md z-40 px-4 flex justify-between items-center border-b border-volu-border pt-safe">
        <div className="font-display font-semibold text-lg text-volu-ink flex items-center gap-2">
          <img src="/logo.svg" alt="Volu" className="w-7 h-7 rounded-lg" />
          Volu.
        </div>
        <div className="flex gap-1 text-volu-muted items-center">
          <div className="relative" ref={mobileNotifRef}>
            <button
              onClick={handleToggleNotifications}
              className="relative p-2"
            >
              <Bell className="w-5 h-5 text-volu-ink" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-volu-rose rounded-full border border-volu-paper" />
              )}
            </button>
            {showNotifications && (
              <NotificationsDropdown
                history={history}
                clearHistory={clearHistory}
              />
            )}
          </div>
          {onOpenSettings && (
            <button onClick={onOpenSettings} className="p-2">
              <Settings className="w-5 h-5 text-volu-ink" />
            </button>
          )}
          <button onClick={handleSignOut} className="p-2" aria-label="Salir">
            <LogOut className="w-5 h-5 text-volu-ink" />
          </button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-volu-surface/95 backdrop-blur-xl border-t border-volu-border px-4 py-3 z-50 flex justify-between items-center pb-safe">
        <MobileNavItem to="/dashboard" icon={Home} label="Inicio" />
        <MobileNavItem to="/budgets" icon={PieChart} label="Límites" />
        <div className="relative -mt-8">
          <input
            ref={fabScanRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFabScan}
          />
          <button
            type="button"
            aria-label="Escanear recibo"
            onClick={() => fabScanRef.current?.click()}
            className="bg-volu-emerald text-white p-4 rounded-full border-4 border-volu-paper shadow-[0_8px_24px_rgba(5,150,105,0.35)] active:scale-95 transition"
          >
            <Camera className="w-6 h-6" aria-hidden />
          </button>
        </div>
        <MobileNavItem to="/goals" icon={Target} label="Metas" />
        <MobileNavItem to="/categories" icon={LayoutGrid} label="Categorías" />
      </nav>
    </>
  );
}
