import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  X,
  Save,
  User,
  DollarSign,
  Loader2,
  Trash2,
  Lock,
  MessageCircle,
  Smartphone,
  LayoutGrid,
} from "lucide-react";
import { supabase } from "../services/supabase";
import { useNotification } from "../context/NotificationContext";
import Button from "./ui/Button";
import { CURRENCY_KEY } from "../lib/currency";
import { getUserDisplayName } from "../lib/userDisplayName";
import { feedbackMailto } from "../lib/support";

const SettingsModal = ({ isOpen, onClose, onUpdate }) => {
  const notify = useNotification();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSettings();
      setPassword("");
      setPassword2("");
    }
  }, [isOpen]);

  const loadSettings = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      setName(getUserDisplayName(user));
      const metaCur = user.user_metadata?.display_currency;
      setCurrency(metaCur || localStorage.getItem(CURRENCY_KEY) || "COP");
    } else {
      setCurrency(localStorage.getItem(CURRENCY_KEY) || "COP");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          display_name: name,
          full_name: name,
          display_currency: currency,
        },
      });
      if (error) throw error;

      localStorage.setItem(CURRENCY_KEY, currency);

      notify.success("Configuración guardada");
      onUpdate?.();
      window.dispatchEvent(new Event("volu-settings-updated"));
      onClose();
    } catch {
      notify.error("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      notify.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (password !== password2) {
      notify.error("Las contraseñas no coinciden");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setPassword2("");
      notify.success("Contraseña actualizada");
    } catch (err) {
      notify.error(err.message || "No se pudo cambiar la contraseña");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    const ok = window.confirm(
      "¿Eliminar tu cuenta de forma permanente?\n\nSe borrarán movimientos, categorías, presupuestos, metas, recurrentes y tu acceso. Esta acción no se puede deshacer.",
    );
    if (!ok) return;

    const typed = window.prompt(
      "Para confirmar, escribe ELIMINAR (en mayúsculas):",
    );
    if (typed !== "ELIMINAR") {
      notify.info("Eliminación cancelada");
      return;
    }

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke("delete-account", {
        body: { confirm: "DELETE_MY_ACCOUNT" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      localStorage.removeItem(CURRENCY_KEY);
      localStorage.removeItem("volu_remember_me");
      sessionStorage.removeItem("volu_ephemeral_session");
      await supabase.auth.signOut();
      notify.success("Cuenta y datos eliminados");
      onClose();
      window.location.assign("/");
    } catch (err) {
      console.error(err);
      notify.error(
        "No se pudo eliminar la cuenta. Intenta de nuevo o escríbenos a gerenciavolu@gmail.com",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-volu-ink/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="bg-volu-surface border border-volu-border w-full max-w-md rounded-3xl p-6 relative shadow-[var(--volu-shadow)] animate-fade-in-up max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2
            id="settings-title"
            className="text-xl font-display font-semibold text-volu-ink"
          >
            Configuración
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-volu-paper rounded-full transition text-volu-muted hover:text-volu-ink"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="settings-name"
              className="text-xs font-bold text-volu-muted uppercase tracking-widest flex items-center gap-2"
            >
              <User className="w-3 h-3" /> Perfil
            </label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-volu-paper border border-volu-border rounded-xl px-4 py-3 text-volu-ink outline-none focus:border-volu-emerald transition"
              placeholder="Ej: Steven"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-volu-muted uppercase tracking-widest flex items-center gap-2">
              <DollarSign className="w-3 h-3" /> Moneda de visualización
            </p>
            <p className="text-[11px] text-volu-muted leading-relaxed">
              Solo afecta cómo se muestran montos en el Dashboard (base COP).
              Presupuestos y metas no convierten.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {["USD", "COP", "EUR", "MXN"].map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={`py-2 rounded-lg text-sm font-bold border transition ${
                    currency === cur
                      ? "bg-volu-emerald text-white border-volu-emerald"
                      : "bg-volu-paper text-volu-muted border-volu-border hover:border-volu-emerald/40"
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full py-4">
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            Guardar cambios
          </Button>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="mt-8 pt-6 border-t border-volu-border space-y-3"
        >
          <p className="text-xs font-bold text-volu-muted uppercase tracking-widest flex items-center gap-2">
            <Lock className="w-3 h-3" /> Cambiar contraseña
          </p>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nueva contraseña (mín. 8)"
            className="w-full bg-volu-paper border border-volu-border rounded-xl px-4 py-3 text-volu-ink outline-none focus:border-volu-emerald transition text-sm"
          />
          <input
            type="password"
            autoComplete="new-password"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            placeholder="Confirmar contraseña"
            className="w-full bg-volu-paper border border-volu-border rounded-xl px-4 py-3 text-volu-ink outline-none focus:border-volu-emerald transition text-sm"
          />
          <Button
            type="submit"
            variant="secondary"
            className="w-full"
            disabled={savingPassword || !password}
          >
            {savingPassword ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            Actualizar contraseña
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-volu-border space-y-2">
          <Link
            to="/categories"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-volu-border text-sm font-semibold text-volu-ink hover:bg-volu-paper transition"
          >
            <LayoutGrid className="w-4 h-4 text-volu-emerald" />
            Categorías
          </Link>
          <Link
            to="/faq#instalar"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-volu-border text-sm font-semibold text-volu-ink hover:bg-volu-paper transition"
          >
            <Smartphone className="w-4 h-4 text-volu-emerald" />
            Instalar en el teléfono
          </Link>
          <a
            href={feedbackMailto()}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-volu-border text-sm font-semibold text-volu-ink hover:bg-volu-paper transition"
          >
            <MessageCircle className="w-4 h-4 text-volu-emerald" />
            Enviar feedback (beta)
          </a>
        </div>

        <div className="mt-6 pt-6 border-t border-volu-border">
          <p className="text-xs font-bold text-volu-rose uppercase tracking-widest mb-2">
            Zona sensible
          </p>
          <Button
            type="button"
            variant="secondary"
            className="w-full !text-volu-rose !border-volu-rose/30"
            disabled={deleting}
            onClick={handleDeleteAccount}
          >
            {deleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Eliminar cuenta y datos
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
