import { useState, useEffect } from "react";
import { X, Save, User, DollarSign, Loader2 } from "lucide-react";
import { supabase } from "../services/supabase";

const SettingsModal = ({ isOpen, onClose, onUpdate }) => {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSettings();
    }
  }, [isOpen]);

  const loadSettings = async () => {
    // Cargar nombre
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      setName(
        user.user_metadata?.display_name || user.user_metadata?.full_name || "",
      );
    }
    // Cargar moneda guardada o defecto
    setCurrency(localStorage.getItem("volu_display_currency") || "USD");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Guardar Nombre en Supabase
      const { error } = await supabase.auth.updateUser({
        data: { display_name: name, full_name: name },
      });
      if (error) throw error;

      // 2. Guardar Moneda en LocalStorage
      localStorage.setItem("volu_display_currency", currency);

      // 3. Notificar recarga
      onUpdate();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-md rounded-3xl p-6 relative shadow-2xl animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Configuración
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition"
          >
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Sección Perfil */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <User className="w-3 h-3" /> Perfil
            </label>
            <div>
              <span className="text-[10px] text-zinc-600 mb-1 block">
                Nombre Visible
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/30 transition"
                placeholder="Ej: Steven"
              />
            </div>
          </div>

          {/* Sección Finanzas */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <DollarSign className="w-3 h-3" /> Moneda de Visualización
            </label>
            <div>
              <span className="text-[10px] text-zinc-600 mb-1 block">
                Selecciona tu divisa
              </span>
              <div className="grid grid-cols-4 gap-2">
                {["USD", "COP", "EUR", "MXN"].map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`py-2 rounded-lg text-sm font-bold border transition ${currency === cur ? "bg-white text-black border-white" : "bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600"}`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 text-black font-bold py-4 rounded-xl hover:bg-emerald-400 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            Guardar Cambios
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
