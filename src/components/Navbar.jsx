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
        ${isActive ? "text-white font-bold" : "text-zinc-500 hover:text-white"}
        ${mobileOnly ? "md:hidden" : ""}
        ${isActive && "md:bg-white md:text-black"} 
      `}
    >
      <Icon
        className={`w-6 h-6 md:w-4 md:h-4 ${isActive ? "stroke-[2.5px]" : ""}`}
      />
      <span className="text-[10px] md:text-sm">{label}</span>
    </Link>
  );
};

// --- COMPONENTE DE NOTIFICACIONES REUTILIZABLE ---
const NotificationsDropdown = ({ history, clearHistory, onClose }) => {
  // Cerrar al hacer click fuera (controlado por el padre, pero agregamos ref aquí por si acaso)
  return (
    <div className="absolute right-0 top-12 w-[320px] md:w-[380px] bg-[#0A0A0A] border border-white/20 rounded-2xl shadow-2xl overflow-hidden animate-fade-in z-50">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-zinc-900/50">
        <h3 className="text-sm font-bold text-white">Notificaciones</h3>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-[10px] text-zinc-400 hover:text-rose-400 flex items-center gap-1 transition"
          >
            <Trash2 className="w-3 h-3" /> Borrar
          </button>
        )}
      </div>
      <div className="max-h-[300px] overflow-y-auto">
        {history.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            Sin notificaciones.
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="p-4 border-b border-white/5 flex gap-3 hover:bg-white/5 transition"
            >
              <div className="mt-1">
                {item.type === "success" ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Info className="w-4 h-4 text-indigo-500" />
                )}
              </div>
              <div>
                <p className="text-sm text-zinc-200">{item.message}</p>
              </div>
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

  // Cerrar al hacer click fuera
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

  return (
    <>
      {/* Header Escritorio */}
      <header className="hidden md:flex border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 w-full flex justify-between items-center">
          <div className="flex items-center gap-10">
            <Link
              to="/dashboard"
              className="font-medium text-xl flex items-center gap-3 text-white"
            >
              <img src="/logo.svg" alt="Volu Logo" className="w-8 h-8" /> Volu.
            </Link>
            <nav className="flex items-center gap-2">
              <NavItem to="/dashboard" icon={BarChart3} label="Dashboard" />
              <NavItem to="/categories" icon={LayoutGrid} label="Categorías" />
              <NavItem to="/budgets" icon={PieChart} label="Presupuestos" />
              <NavItem to="/goals" icon={Target} label="Metas" />
            </nav>
          </div>

          <div className="flex items-center gap-3 relative">
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="p-2 text-zinc-500 hover:text-white transition hover:bg-white/5 rounded-lg"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}

            {/* CONTENEDOR NOTIFICACIONES ESCRITORIO */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={handleToggleNotifications}
                className={`p-2 transition rounded-lg relative ${showNotifications ? "text-white bg-white/10" : "text-zinc-500 hover:text-white hover:bg-white/5"}`}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse border border-[#050505]"></span>
                )}
              </button>
              {showNotifications && (
                <NotificationsDropdown
                  history={history}
                  clearHistory={clearHistory}
                  onClose={() => setShowNotifications(false)}
                />
              )}
            </div>

            <div className="h-4 w-[1px] bg-white/10 mx-2"></div>
            <button
              onClick={() => supabase.auth.signOut()}
              className="flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-white transition px-4 py-2 rounded-full border border-white/5 hover:bg-white/5"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>
      </header>

      {/* Menú Móvil (Bottom Bar) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0A0A0A]/90 backdrop-blur-xl border-t border-white/10 px-6 py-4 z-50 flex justify-between items-center pb-safe">
        <NavItem to="/dashboard" icon={Home} label="Inicio" />
        <NavItem to="/budgets" icon={PieChart} label="Límites" />
        <Link
          to="/add"
          className="bg-white text-black p-4 rounded-full -mt-8 border-[4px] border-[#050505] shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95 transition"
        >
          <Plus className="w-6 h-6" />
        </Link>
        <NavItem to="/goals" icon={Target} label="Metas" />
        <NavItem to="/categories" icon={LayoutGrid} label="Cats" />
      </nav>

      {/* Header Móvil (Top Bar) con Notificaciones */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#050505]/80 backdrop-blur-md z-40 px-6 flex justify-between items-center border-b border-white/5">
        <div className="font-bold text-lg text-white flex items-center gap-3">
          <img src="/logo.svg" alt="Volu" className="w-6 h-6" /> Volu.
        </div>
        <div className="flex gap-4 text-zinc-400">
          {/* CONTENEDOR NOTIFICACIONES MÓVIL */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleToggleNotifications}
              className="relative p-2"
            >
              <Bell className="w-5 h-5 text-white" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-black animate-pulse"></span>
              )}
            </button>
            {/* El dropdown se ajusta a la pantalla móvil */}
            {showNotifications && (
              <NotificationsDropdown
                history={history}
                clearHistory={clearHistory}
                onClose={() => setShowNotifications(false)}
              />
            )}
          </div>

          {onOpenSettings && (
            <button onClick={onOpenSettings} className="p-2">
              <Settings className="w-5 h-5 text-white" />
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
