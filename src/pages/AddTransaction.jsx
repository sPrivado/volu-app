import { useState, useEffect, useRef } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  X,
  Plus,
  Sparkles,
  DownloadCloud,
  // Iconos para Categorías
  Utensils,
  Car,
  Home,
  Pill,
  PartyPopper,
  GraduationCap,
  Plane,
  Zap,
  Laptop,
  Shirt,
  Dog,
  Dumbbell,
  Coffee,
  ShoppingBag,
  Smartphone,
  HelpCircle,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// --- MAPA DE ICONOS (Para convertir string <-> componente) ---
const ICON_MAP = {
  utensils: <Utensils className="w-5 h-5" />,
  car: <Car className="w-5 h-5" />,
  home: <Home className="w-5 h-5" />,
  pill: <Pill className="w-5 h-5" />,
  "party-popper": <PartyPopper className="w-5 h-5" />,
  "graduation-cap": <GraduationCap className="w-5 h-5" />,
  plane: <Plane className="w-5 h-5" />,
  zap: <Zap className="w-5 h-5" />,
  laptop: <Laptop className="w-5 h-5" />,
  shirt: <Shirt className="w-5 h-5" />,
  dog: <Dog className="w-5 h-5" />,
  dumbbell: <Dumbbell className="w-5 h-5" />,
  coffee: <Coffee className="w-5 h-5" />,
  "shopping-bag": <ShoppingBag className="w-5 h-5" />,
  smartphone: <Smartphone className="w-5 h-5" />,
  "help-circle": <HelpCircle className="w-5 h-5" />,
};

// Sugerencias con Claves de Iconos
const SUGGESTED_CATS = [
  { name: "Comida", iconKey: "utensils" },
  { name: "Transporte", iconKey: "car" },
  { name: "Hogar", iconKey: "home" },
  { name: "Salud", iconKey: "pill" },
  { name: "Ocio", iconKey: "party-popper" },
  { name: "Educación", iconKey: "graduation-cap" },
  { name: "Viajes", iconKey: "plane" },
  { name: "Servicios", iconKey: "zap" },
  { name: "Tech", iconKey: "laptop" },
  { name: "Ropa", iconKey: "shirt" },
  { name: "Mascotas", iconKey: "dog" },
  { name: "Fitness", iconKey: "dumbbell" },
];

const AddTransaction = () => {
  const navigate = useNavigate();
  const notify = useNotification();
  const fileInputRef = useRef(null);

  // Estados del Formulario
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [category, setCategory] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);

  // Estados de UI/Datos
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingDefaults, setLoadingDefaults] = useState(false); // Estado para carga masiva

  // Estados Modal
  const [showCatModal, setShowCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("help-circle"); // Default key

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase.from("categories").select("*");
    if (data) setCategories(data);

    // NOTIFICACIÓN INTELIGENTE: Si no hay categorías, avisar.
    if (data && data.length === 0) {
      notify.info("Tip: Carga las categorías por defecto para empezar rápido.");
    }
  };

  // --- FUNCIÓN: Cargar Categorías por Defecto (Seed) ---
  const handleLoadDefaults = async () => {
    setLoadingDefaults(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Seleccionamos las 6 más comunes para no saturar
      const defaults = [
        {
          user_id: user.id,
          name: "Comida",
          icon: "utensils",
          type: "expense",
          color: "#10b981",
        },
        {
          user_id: user.id,
          name: "Transporte",
          icon: "car",
          type: "expense",
          color: "#3b82f6",
        },
        {
          user_id: user.id,
          name: "Hogar",
          icon: "home",
          type: "expense",
          color: "#f59e0b",
        },
        {
          user_id: user.id,
          name: "Servicios",
          icon: "zap",
          type: "expense",
          color: "#eab308",
        },
        {
          user_id: user.id,
          name: "Salud",
          icon: "pill",
          type: "expense",
          color: "#ef4444",
        },
        {
          user_id: user.id,
          name: "Ocio",
          icon: "party-popper",
          type: "expense",
          color: "#8b5cf6",
        },
      ];

      const { data, error } = await supabase
        .from("categories")
        .insert(defaults)
        .select();
      if (error) throw error;

      setCategories([...categories, ...data]);
      notify.success("¡Categorías básicas creadas!");
    } catch (e) {
      notify.error("Error cargando defaults");
    } finally {
      setLoadingDefaults(false);
    }
  };

  // --- FUNCIÓN: Crear Categoría Manual ---
  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return notify.error("Ponle nombre a la categoría");

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const newCat = {
        user_id: user.id,
        name: newCatName,
        icon: newCatIcon, // Guardamos la KEY del icono (ej: 'car')
        type: "expense",
        color: "#10b981",
      };

      const { data, error } = await supabase
        .from("categories")
        .insert([newCat])
        .select();
      if (error) throw error;

      const created = data[0];
      setCategories([...categories, created]);
      setCategory(created.id);

      setShowCatModal(false);
      setNewCatName("");
      setNewCatIcon("help-circle");
      notify.success(`Categoría "${created.name}" creada`);
    } catch (e) {
      notify.error("Error creando categoría");
    } finally {
      setLoading(false);
    }
  };

  const pickSuggestion = (sug) => {
    setNewCatName(sug.name);
    setNewCatIcon(sug.iconKey);
  };

  // Helper para renderizar icono seguro
  const renderIcon = (iconKey) => {
    return ICON_MAP[iconKey] || ICON_MAP["help-circle"];
  };

  // --- FUNCIÓN: Análisis con Gemini (MEJORADA Y ROBUSTA) ---
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64Data = reader.result.split(",")[1];

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Analiza esta factura/recibo. Responde SOLO con un JSON válido (sin markdown) con este formato: { "total": número, "descripcion": "texto corto", "fecha": "YYYY-MM-DD", "categoria_sugerida": "texto" }. Si no encuentras fecha usa hoy. Moneda: la del recibo.`,
                    },
                    { inline_data: { mime_type: file.type, data: base64Data } },
                  ],
                },
              ],
            }),
          },
        );

        // 1. Verificar si la API respondió bien (Manejo de 429)
        if (!response.ok) {
          if (response.status === 429) {
            throw new Error("La IA está saturada (429). Intenta en 1 minuto.");
          }
          throw new Error(`Error del servidor: ${response.status}`);
        }

        const data = await response.json();

        // 2. Verificar si la IA realmente mandó texto
        if (!data.candidates || !data.candidates.length > 0) {
          throw new Error("La IA no pudo entender la imagen.");
        }

        const textResponse = data.candidates[0].content.parts[0].text;
        const jsonString = textResponse.replace(/```json|```/g, "").trim();

        try {
          const result = JSON.parse(jsonString);

          if (result.total) setAmount(result.total);
          if (result.descripcion) setDescription(result.descripcion);
          if (result.fecha) setDate(result.fecha);

          // Intentar emparejar categoría
          if (result.categoria_sugerida) {
            const match = categories.find((c) =>
              c.name
                .toLowerCase()
                .includes(result.categoria_sugerida.toLowerCase()),
            );
            if (match) setCategory(match.id);
          }
          notify.success("¡Datos extraídos!");
        } catch (jsonError) {
          throw new Error("La IA respondió algo que no es JSON válido.");
        }
      };
    } catch (error) {
      console.error(error);
      notify.error(
        error.message || "No pude leer la imagen. Intenta otra vez.",
      );
    } finally {
      setAnalyzing(false);
      // 3. Reset del input para permitir subir la misma imagen si falló
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !category)
      return notify.error("Falta el monto o la categoría");

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const payload = {
        user_id: user.id,
        amount: parseFloat(amount),
        description: description || "Sin descripción",
        date,
        category_id: category,
      };

      const { error } = await supabase.from("transactions").insert([payload]);
      if (error) throw error;

      if (isRecurring) {
        await supabase.from("recurring_transactions").insert([
          {
            user_id: user.id,
            amount: payload.amount,
            description: payload.description,
            category_id: payload.category_id,
            frequency: "monthly",
            next_due_date: date,
            last_processed_date: date,
          },
        ]);
        notify.info("Se programó como pago mensual");
      }

      notify.success("¡Guardado!");
      navigate("/dashboard");
    } catch (error) {
      notify.error("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-safe">
      <Navbar />

      <main className="pt-24 px-6 max-w-lg mx-auto pb-20 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Nuevo Movimiento</h1>
        </div>

        {/* Card Principal */}
        <div className="bg-[#0A0A0A] border border-white/10 rounded-[32px] p-6 shadow-2xl relative overflow-hidden">
          {/* Input Gigante Monto */}
          <div className="mb-8 relative">
            <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-1 mb-2 block">
              Monto
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-2xl font-light">
                $
              </span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-2xl py-6 pl-10 pr-6 text-4xl font-mono text-white placeholder-zinc-800 outline-none focus:border-emerald-500/50 transition"
                placeholder="0"
                autoFocus
              />
            </div>
          </div>

          {/* Selector de Categoría + Botón Rápido */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2 ml-1">
              <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
                Categoría
              </label>
              <button
                type="button"
                onClick={() => setShowCatModal(true)}
                className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-lg border border-emerald-500/20 hover:bg-emerald-500/20 transition flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Crear
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition ${category === cat.id ? "bg-white text-black border-white" : "bg-white/5 border-transparent text-zinc-400 hover:bg-white/10"}`}
                >
                  {/* Renderizado de icono SVG seguro */}
                  <span
                    className={
                      category === cat.id ? "text-black" : "text-zinc-400"
                    }
                  >
                    {renderIcon(cat.icon)}
                  </span>
                  <span className="text-[10px] font-medium truncate w-full text-center">
                    {cat.name}
                  </span>
                </button>
              ))}

              {/* ESTADO VACÍO: Botón de Carga Default */}
              {categories.length === 0 && (
                <div className="col-span-3 py-6 px-4 border border-dashed border-white/10 rounded-2xl bg-white/2 flex flex-col items-center justify-center text-center gap-3">
                  <p className="text-xs text-zinc-500">
                    ¿Sin ideas? Carga las básicas.
                  </p>
                  <button
                    onClick={handleLoadDefaults}
                    disabled={loadingDefaults}
                    className="px-4 py-2 bg-white text-black rounded-full text-xs font-bold hover:scale-105 transition flex items-center gap-2"
                  >
                    {loadingDefaults ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <DownloadCloud className="w-3 h-3" />
                    )}
                    Cargar Predeterminadas
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Inputs Secundarios */}
          <div className="space-y-4 mb-8">
            <div>
              <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-1 mb-2 block">
                Descripción
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-white/30 outline-none"
                placeholder="¿En qué gastaste?"
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-1 mb-2 block">
                  Fecha
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-white/30 outline-none [color-scheme:dark]"
                />
              </div>
              <div className="flex items-end pb-1">
                <button
                  type="button"
                  onClick={() => setIsRecurring(!isRecurring)}
                  className={`px-4 py-3 rounded-xl border flex items-center gap-2 text-sm transition h-[52px] ${isRecurring ? "bg-indigo-500/20 border-indigo-500 text-indigo-400" : "bg-white/5 border-white/10 text-zinc-500"}`}
                >
                  <Loader2
                    className={`w-4 h-4 ${isRecurring && "animate-spin-slow"}`}
                  />
                  {isRecurring ? "Mensual" : "Repetir"}
                </button>
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-white text-black font-bold py-4 rounded-2xl hover:bg-zinc-200 transition shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )}
              Guardar Movimiento
            </button>

            {/* Botón IA Scanner */}
            <div className="relative">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                onClick={() => fileInputRef.current.click()}
                disabled={analyzing}
                className="w-full bg-linear-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-indigo-300 font-medium py-4 rounded-2xl hover:bg-indigo-500/20 transition flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <>
                    {" "}
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />{" "}
                    <span className="animate-pulse">Analizando...</span>{" "}
                  </>
                ) : (
                  <>
                    {" "}
                    <Camera className="w-5 h-5" /> Escanear con IA{" "}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* --- MODAL PARA CREAR CATEGORÍA (SVG EDITION) --- */}
      {showCatModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Nueva Categoría</h3>
              <button
                onClick={() => setShowCatModal(false)}
                className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Input Nombre */}
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase ml-1">
                  Nombre
                </label>
                <input
                  autoFocus
                  type="text"
                  className="w-full bg-black border border-white/20 rounded-xl p-3 text-white mt-2 focus:border-emerald-500 outline-none"
                  placeholder="Ej: Taxi, Cerveza..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
              </div>

              {/* SUGERENCIAS RÁPIDAS (SVGs) */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-3 h-3 text-emerald-500" />
                  <label className="text-xs font-bold text-zinc-500 uppercase">
                    Sugerencias
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_CATS.map((sug) => (
                    <button
                      key={sug.name}
                      onClick={() => pickSuggestion(sug)}
                      className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-xs text-zinc-300 transition flex items-center gap-2"
                    >
                      {/* Renderizamos el SVG pequeño */}
                      <span className="opacity-70">
                        {ICON_MAP[sug.iconKey]}
                      </span>
                      <span>{sug.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selector de Icono Manual (SVGs) */}
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase ml-1">
                  Icono Personalizado
                </label>
                <div className="flex gap-2 mt-2 overflow-x-auto pb-2 scrollbar-hide">
                  {Object.keys(ICON_MAP).map((key) => (
                    <button
                      key={key}
                      onClick={() => setNewCatIcon(key)}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-zinc-300 border transition shrink-0 ${newCatIcon === key ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" : "bg-white/5 border-transparent"}`}
                    >
                      {ICON_MAP[key]}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreateCategory}
                disabled={loading}
                className="w-full bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition mt-4"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                ) : (
                  "Crear Categoría"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddTransaction;
