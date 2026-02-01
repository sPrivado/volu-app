import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Calendar,
  DollarSign,
  AlignLeft,
  Tag,
  RefreshCw,
  Camera,
  Sparkles,
  Check,
  ScanLine,
  Save,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.5-flash";

const AddTransaction = () => {
  const navigate = useNavigate();
  const notify = useNotification();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [scanning, setScanning] = useState(false);

  const [localCurrency, setLocalCurrency] = useState(
    localStorage.getItem("volu_display_currency") || "COP",
  );

  useEffect(() => {
    fetchCategories();
    detectCurrency();
  }, []);

  const detectCurrency = async () => {
    const saved = localStorage.getItem("volu_display_currency");
    if (saved && saved !== "USD") {
      setLocalCurrency(saved);
      return;
    }
    try {
      const res = await fetch("https://ipapi.co/currency/");
      const detected = await res.text();
      if (detected && detected.length === 3) {
        setLocalCurrency(detected);
        localStorage.setItem("volu_display_currency", detected);
      }
    } catch (e) {
      console.error("Error IP currency", e);
    }
  };

  const fetchCategories = async () => {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("name");
    setCategories(data || []);
    if (data && data.length > 0) setCategoryId(data[0].id);
  };

  // --- ESCÁNER INTELIGENTE CON CATEGORIZACIÓN ---
  const handleImageScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setScanning(true);
    notify.info("Analizando y categorizando...");

    try {
      const base64Data = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result.split(",")[1]);
        reader.readAsDataURL(file);
      });

      // 1. OBTENEMOS TU LISTA REAL DE CATEGORÍAS
      // Creamos un string como: "Alimentación, Transporte, Vivienda, Ocio..."
      const categoriesList = categories.map((c) => c.name).join(", ");

      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: `
              Analiza este recibo/factura.
              Tu tarea es extraer datos y CLASIFICAR el gasto.
              
              Las categorías disponibles son EXACTAMENTE estas: [${categoriesList}].
              Elige la que mejor encaje. Si ninguna sirve, usa la más genérica.

              Responde SOLO un JSON válido:
              {
                "total": (numero puro, sin puntos de miles),
                "date": (YYYY-MM-DD),
                "merchant": (string nombre tienda),
                "category_match": (string exacto de la lista de categorías provista)
              }
            `,
              },
              {
                inline_data: {
                  mime_type: file.type || "image/jpeg",
                  data: base64Data,
                },
              },
            ],
          },
        ],
      };

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        },
      );

      if (!response.ok) throw new Error(`Error API ${response.status}`);

      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
      const cleanJson = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const data = JSON.parse(cleanJson);

      // Asignar datos
      if (data.total) {
        setAmount(data.total.toString());
        notify.success(`Total: $${data.total.toLocaleString()}`);
      }

      if (data.date) {
        const d = new Date(data.date);
        if (!isNaN(d.getTime())) setDate(data.date);
      }

      if (data.merchant) setDescription(`Compra en ${data.merchant}`);

      // 2. MAGIA: SELECCIONAR LA CATEGORÍA EXACTA
      if (data.category_match) {
        // Buscamos la categoría que tenga ese nombre exacto (o muy parecido)
        const match = categories.find(
          (c) =>
            c.name.toLowerCase() === data.category_match.toLowerCase() ||
            c.name.toLowerCase().includes(data.category_match.toLowerCase()),
        );

        if (match) {
          setCategoryId(match.id);
          notify.success(`Categoría: ${match.name}`);
        }
      }
    } catch (err) {
      console.error(err);
      notify.error("No se pudo leer el recibo.");
    } finally {
      setScanning(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount) return notify.error("Falta el monto");

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const cleanAmount = parseFloat(
        amount.toString().replace(/\./g, "").replace(/,/g, "."),
      );

      if (isNaN(cleanAmount)) throw new Error("Monto inválido");

      const payload = {
        user_id: user.id,
        amount: cleanAmount,
        description: description || "Gasto",
        category_id: categoryId,
        date: date,
      };

      const { error: transError } = await supabase
        .from("transactions")
        .insert([payload]);
      if (transError) throw transError;

      if (isRecurring) {
        const dayOfMonth = parseInt(date.split("-")[2]);
        const { error: ruleError } = await supabase
          .from("recurring_transactions")
          .insert([
            {
              user_id: user.id,
              amount: cleanAmount,
              description,
              category_id: categoryId,
              day_of_month: dayOfMonth,
              last_processed_date: date,
            },
          ]);
        if (ruleError) throw ruleError;
      }

      notify.success("Guardado");
      navigate("/dashboard");
    } catch (error) {
      notify.error("Error al guardar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex items-center justify-center p-6 relative overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-white/[0.02] rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <div className="w-full max-w-lg relative z-10 animate-fade-in-up">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-5 h-5 text-zinc-400" />
            </Link>
            <h1 className="text-2xl font-bold">Nuevo Movimiento</h1>
          </div>

          <div className="relative">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageScan}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              disabled={scanning}
            />
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${scanning ? "bg-zinc-800 border-zinc-700 text-zinc-400" : "bg-[#0A0A0A] border border-white/20 text-white hover:bg-white/5"}`}
            >
              {scanning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ScanLine className="w-4 h-4" />
              )}
              <span className="text-sm font-medium">
                {scanning ? "Analizando..." : "Escanear IA"}
              </span>
            </button>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative group">
              <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-2 block ml-2">
                Monto ({localCurrency})
              </label>
              <div className="relative">
                <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-emerald-500" />
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  className={`w-full bg-black/50 border rounded-3xl py-6 pl-16 pr-6 text-4xl font-mono text-white placeholder-zinc-800 outline-none focus:border-emerald-500/50 focus:bg-emerald-500/5 transition-all ${amount && !scanning ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10"}`}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                {amount && description.toLowerCase().includes("compra") && (
                  <Sparkles className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 animate-pulse" />
                )}
              </div>
            </div>

            <div
              onClick={() => setIsRecurring(!isRecurring)}
              className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${isRecurring ? "bg-emerald-500/10 border-emerald-500/50" : "bg-white/5 border-white/10 hover:bg-white/10"}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl ${isRecurring ? "bg-emerald-500 text-black" : "bg-zinc-800 text-zinc-400"}`}
                >
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <p
                    className={`text-sm font-bold ${isRecurring ? "text-emerald-400" : "text-white"}`}
                  >
                    Repetir mensualmente
                  </p>
                  <p className="text-xs text-zinc-500">
                    Se creará automáticamente cada mes.
                  </p>
                </div>
              </div>
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isRecurring ? "border-emerald-500 bg-emerald-500" : "border-zinc-600"}`}
              >
                {isRecurring && <Check className="w-4 h-4 text-black" />}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-2 block ml-2">
                  Categoría
                </label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <select
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30 appearance-none cursor-pointer hover:bg-white/10 transition"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-black">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-2 block ml-2">
                  Fecha
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="date"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30 appearance-none cursor-pointer"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest mb-2 block ml-2">
                Nota
              </label>
              <div className="relative">
                <AlignLeft className="absolute left-4 top-5 w-4 h-4 text-zinc-500" />
                <textarea
                  rows="2"
                  placeholder="Descripción..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30 resize-none transition-all placeholder-zinc-700"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || scanning}
              className="w-full bg-white text-black py-5 rounded-3xl font-bold text-lg hover:bg-zinc-200 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2 disabled:opacity-50 group"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />{" "}
                  Guardar Movimiento
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddTransaction;
