import { useState, useEffect } from "react";
import { X, Save, User, DollarSign, Loader2 } from "lucide-react";
import { supabase } from "../services/supabase";
import { useNotification } from "../context/NotificationContext";
import Button from "./ui/Button";
import { CURRENCY_KEY } from "../lib/currency";

const SettingsModal = ({ isOpen, onClose, onUpdate }) => {
  const notify = useNotification();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSettings();
    }
  }, [isOpen]);

  const loadSettings = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      setName(
        user.user_metadata?.display_name || user.user_metadata?.full_name || "",
      );
    }
    setCurrency(localStorage.getItem(CURRENCY_KEY) || "USD");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { display_name: name, full_name: name },
      });
      if (error) throw error;

      localStorage.setItem(CURRENCY_KEY, currency);

      notify.success("Configuración guardada");
      onUpdate();
      onClose();
    } catch {
      notify.error("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-volu-ink/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="bg-volu-surface border border-volu-border w-full max-w-md rounded-3xl p-6 relative shadow-[var(--volu-shadow)] animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-display font-semibold text-volu-ink">
            Configuración
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-volu-paper rounded-full transition text-volu-muted hover:text-volu-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-volu-muted uppercase tracking-widest flex items-center gap-2">
              <User className="w-3 h-3" /> Perfil
            </label>
            <div>
              <span className="text-[10px] text-volu-muted mb-1 block">
                Nombre Visible
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-volu-paper border border-volu-border rounded-xl px-4 py-3 text-volu-ink outline-none focus:border-volu-emerald transition"
                placeholder="Ej: Steven"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-volu-muted uppercase tracking-widest flex items-center gap-2">
              <DollarSign className="w-3 h-3" /> Moneda de Visualización
            </label>
            <div>
              <span className="text-[10px] text-volu-muted mb-1 block">
                Selecciona tu divisa
              </span>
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
          </div>

          <Button type="submit" disabled={loading} className="w-full py-4">
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            Guardar Cambios
          </Button>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
