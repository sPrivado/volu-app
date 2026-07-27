import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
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
  Home,
  AlertCircle,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const NavItem = ({ to, icon, label, mobileOnly = false }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  const Icon = icon;

  return (
    <Link
      to={to}
      className={`
        flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 p-2 rounded-xl transition-all
        ${isActive ? "text-volu-emerald font-bold md:bg-volu-emerald-soft md:text-volu-emerald" : "text-volu-muted hover:text-volu-ink"}
        ${mobileOnly ? "md:hidden" : ""}
      `}
    >
      <Icon
        className={`w-6 h-6 md:w-4 md:h-4 ${isActive ? "stroke-[2.5px]" : ""}`}
      />
      <span className="text-[10px] md:text-sm">{label}</span>
    </Link>
  );
};

const NotificationsDropdown = ({ history, clearHistory }) => {
  return (
    <div className="absolute right-0 top-12 w-[320px] md:w-[380px] bg-volu-surface border border-volu-border rounded-2xl shadow-[var(--volu-shadow)] overflow-hidden animate-fade-in z-50">
      <div className="p-4 border-b border-volu-border flex justify-between items-center bg-volu-paper/80">
        <h3 className="text-sm font-bold text-volu-ink">Notificaciones</h3>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-[10px] text-volu-muted hover:text-volu-rose flex items-center gap-1 transition"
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
};

const Navbar = ({ onOpenSettings }) => {
  const { unreadCount, history, markAllAsRead, clearHistory } =
    useNotification();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleNotifications = () => {
    if (!showNotifications) markAllAsRead();
    setShowNotifications(!showNotifications);
  };

  const handleSignOut = () => supabase.auth.signOut();

  return (
    <>
      <header className="hidden md:flex border-b border-volu-border bg-volu-paper/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 w-full flex justify-between items-center">
          <div className="flex items-center gap-10">
            <Link
              to="/dashboard"
              className="font-display font-semibold text-xl flex items-center gap-3 text-volu-ink"
            >
              <img src="/logo.svg" alt="Volu Logo" className="w-8 h-8 rounded-lg" />{" "}
              Volu.
            </Link>
            <nav className="flex items-center gap-1">
              <NavItem to="/dashboard" icon={BarChart3} label="Dashboard" />
              <NavItem to="/categories" icon={LayoutGrid} label="Categorías" />
              <NavItem to="/budgets" icon={PieChart} label="Presupuestos" />
              <NavItem to="/goals" icon={Target} label="Metas" />
            </nav>
          </div>

          <div className="flex items-center gap-2 relative">
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="p-2 text-volu-muted hover:text-volu-ink transition hover:bg-black/5 rounded-lg"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={handleToggleNotifications}
                className={`p-2 transition rounded-lg relative ${showNotifications ? "text-volu-ink bg-black/5" : "text-volu-muted hover:text-volu-ink hover:bg-black/5"}`}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-volu-rose rounded-full animate-pulse border border-volu-paper" />
                )}
              </button>
              {showNotifications && (
                <NotificationsDropdown
                  history={history}
                  clearHistory={clearHistory}
                />
              )}
            </div>

            <div className="h-4 w-px bg-volu-border mx-2" />
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-xs font-bold text-volu-muted hover:text-volu-ink transition px-4 py-2 rounded-full border border-volu-border hover:bg-black/5"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>
      </header>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-volu-surface/95 backdrop-blur-xl border-t border-volu-border px-4 py-3 z-50 flex justify-between items-center pb-safe">
        <NavItem to="/dashboard" icon={Home} label="Inicio" />
        <NavItem to="/budgets" icon={PieChart} label="Límites" />
        <Link
          to="/add"
          className="bg-volu-emerald text-white p-4 rounded-full -mt-8 border-4 border-volu-paper shadow-[0_8px_24px_rgba(5,150,105,0.35)] active:scale-95 transition"
        >
          <Plus className="w-6 h-6" />
        </Link>
        <NavItem to="/goals" icon={Target} label="Metas" />
        <NavItem to="/categories" icon={LayoutGrid} label="Cats" />
      </nav>

      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-volu-paper/90 backdrop-blur-md z-40 px-5 flex justify-between items-center border-b border-volu-border pt-safe">
        <div className="font-display font-semibold text-lg text-volu-ink flex items-center gap-2">
          <img src="/logo.svg" alt="Volu" className="w-7 h-7 rounded-lg" />{" "}
          Volu.
        </div>
        <div className="flex gap-1 text-volu-muted items-center">
          <div className="relative" ref={dropdownRef}>
            <button onClick={handleToggleNotifications} className="relative p-2">
              <Bell className="w-5 h-5 text-volu-ink" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-volu-rose rounded-full border border-volu-paper animate-pulse" />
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

          <button
            onClick={handleSignOut}
            className="p-2"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-5 h-5 text-volu-ink" />
          </button>
        </div>
      </div>
    </>
  );
};

export default Navbar;
