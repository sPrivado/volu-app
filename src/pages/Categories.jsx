import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
import { useNotification } from "../context/NotificationContext";
import {
  Plus,
  Trash2,
  Tag,
  Loader2,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Layers,
  Hash,
  Filter,
  // Iconos nuevos para el mapeo inteligente
  Tv,
  Wifi,
  Home,
  Bus,
  ShoppingBag,
  Utensils,
  Smartphone,
  Dumbbell,
  Briefcase,
  Landmark,
} from "lucide-react";

const Categories = () => {
  const notify = useNotification();
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [type, setType] = useState("expense");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmState, setConfirmState] = useState({ show: false, id: null });

  // --- MAPEO INTELIGENTE DE ICONOS ---
  // Esta función decide qué icono mostrar según el nombre de la categoría
  const getCategoryIcon = (name) => {
    const n = name.toLowerCase();
    const iconClass = "w-5 h-5 text-zinc-400 group-hover:text-white transition";

    if (
      n.includes("streaming") ||
      n.includes("netflix") ||
      n.includes("spotify")
    )
      return <Tv className={iconClass} />;
    if (n.includes("internet") || n.includes("wifi") || n.includes("telefono"))
      return <Wifi className={iconClass} />;
    if (n.includes("vivienda") || n.includes("casa") || n.includes("alquiler"))
      return <Home className={iconClass} />;
    if (
      n.includes("transporte") ||
      n.includes("uber") ||
      n.includes("gasolina")
    )
      return <Bus className={iconClass} />;
    if (
      n.includes("alimentación") ||
      n.includes("comida") ||
      n.includes("restaurante")
    )
      return <Utensils className={iconClass} />;
    if (n.includes("compras") || n.includes("ropa"))
      return <ShoppingBag className={iconClass} />;
    if (n.includes("gimnasio") || n.includes("deporte") || n.includes("salud"))
      return <Dumbbell className={iconClass} />;
    if (n.includes("sueldo") || n.includes("nomina"))
      return <Briefcase className={iconClass} />;
    if (n.includes("inversiones") || n.includes("acciones"))
      return <Landmark className={iconClass} />;
    if (n.includes("celular") || n.includes("plan"))
      return <Smartphone className={iconClass} />;

    return <Tag className={iconClass} />; // Icono por defecto
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      notify.error("Error cargando: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []); // eslint-disable-line

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory) return;
    setSubmitting(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("categories")
        .insert([{ name: newCategory, type: type, user_id: user.id }]);
      if (error) throw error;

      setNewCategory("");
      fetchCategories();
      notify.success(`Clase "${newCategory}" agregada`);
    } catch (error) {
      notify.error("Error al guardar: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const requestDelete = (id) => {
    setConfirmState({ show: true, id });
  };

  const executeDelete = async () => {
    const id = confirmState.id;
    try {
      const { error } = await supabase.from("categories").delete().eq("id", id);

      if (error) {
        // DETECCIÓN ROBUSTA DEL ERROR DE CLAVE FORÁNEA
        // El código 23503 es estándar de PostgreSQL para violación de integridad referencial
        if (
          error.code === "23503" ||
          error.message.includes("foreign key constraint")
        ) {
          throw new Error(
            "No se puede borrar: Hay movimientos usando esta categoría. Elimina los movimientos primero.",
          );
        }
        throw error;
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
      notify.success("Categoría eliminada correctamente");
    } catch (error) {
      notify.error(error.message);
    } finally {
      setConfirmState({ show: false, id: null });
    }
  };

  const loadDefaults = async () => {
    setSubmitting(true);
    // NUEVAS CATEGORÍAS SUGERIDAS (Incluyendo Streaming)
    const defaults = [
      { name: "Alimentación", type: "expense" },
      { name: "Vivienda", type: "expense" },
      { name: "Transporte", type: "expense" },
      { name: "Streaming & Subs", type: "expense" }, // Nueva
      { name: "Internet & Teléfono", type: "expense" }, // Nueva
      { name: "Gimnasio / Salud", type: "expense" }, // Nueva
      { name: "Sueldo", type: "income" },
      { name: "Freelance", type: "income" },
      { name: "Inversiones", type: "income" },
    ];
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Filtramos para no intentar insertar categorías que ya existen por nombre
      // Esto evita errores si le das click dos veces
      const existingNames = categories.map((c) => c.name);
      const toInsert = defaults
        .filter((d) => !existingNames.includes(d.name))
        .map((d) => ({ ...d, user_id: user.id }));

      if (toInsert.length === 0) {
        notify.info("Ya tienes las categorías sugeridas");
        return;
      }

      const { error } = await supabase.from("categories").insert(toInsert);
      if (error) throw error;

      fetchCategories();
      notify.success(`${toInsert.length} categorías sugeridas añadidas`);
    } catch (error) {
      notify.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const expenseCats = categories.filter((c) => c.type === "expense");
  const incomeCats = categories.filter((c) => c.type === "income");

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans pb-20 relative selection:bg-white/20">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-white/[0.02] rounded-full blur-[120px]"></div>
        <div className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] bg-white/[0.01] rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Navbar />

      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Eliminar categoría?"
        message="Se eliminará permanentemente de tu lista de activos."
      />

      <main className="max-w-7xl mx-auto px-6 pt-12 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-medium text-white tracking-tight">
              Categorías
            </h1>
            <p className="text-zinc-500 mt-2 text-lg">
              Organiza la estructura de tus finanzas.
            </p>
          </div>
          {!loading && (
            <button
              onClick={loadDefaults}
              className="flex items-center gap-2 text-sm font-medium text-white bg-white/5 border border-white/10 px-6 py-3 rounded-full hover:bg-white/10 transition"
            >
              <Sparkles className="w-4 h-4" /> Cargar sugerencias
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-zinc-600" />
            <p className="text-sm font-medium tracking-widest uppercase">
              Cargando...
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="p-8 rounded-[32px] bg-[#0A0A0A]/80 border border-white/10 backdrop-blur-md relative overflow-hidden">
                <div className="flex items-center gap-3 text-zinc-400 mb-4">
                  <div className="p-2 rounded-xl bg-black/50 border border-white/5">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-xs uppercase font-bold tracking-widest">
                    Total Activas
                  </span>
                </div>
                <div className="text-4xl font-mono text-white">
                  {categories.length}
                </div>
              </div>
              <div className="p-8 rounded-[32px] bg-[#0A0A0A]/80 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3 text-rose-400 mb-4">
                  <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                  <span className="text-xs uppercase font-bold tracking-widest">
                    De Gastos
                  </span>
                </div>
                <div className="text-4xl font-mono text-white">
                  {expenseCats.length}
                </div>
              </div>
              <div className="p-8 rounded-[32px] bg-[#0A0A0A]/80 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3 text-emerald-400 mb-4">
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <span className="text-xs uppercase font-bold tracking-widest">
                    De Ingresos
                  </span>
                </div>
                <div className="text-4xl font-mono text-white">
                  {incomeCats.length}
                </div>
              </div>
            </div>

            <div className="bg-[#0A0A0A]/60 backdrop-blur-xl border border-white/10 p-10 rounded-[40px] mb-16 shadow-2xl">
              <h3 className="text-lg font-medium text-white mb-8 flex items-center gap-3">
                <Plus className="w-5 h-5 text-zinc-400" /> Nueva Categoría
              </h3>
              <form onSubmit={handleAddCategory} className="space-y-8">
                <div className="flex p-1.5 bg-black/60 rounded-2xl border border-white/5 w-fit">
                  <button
                    type="button"
                    onClick={() => setType("expense")}
                    className={`flex items-center gap-3 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${type === "expense" ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-white"}`}
                  >
                    <TrendingDown className="w-5 h-5" /> Gasto
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("income")}
                    className={`flex items-center gap-3 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${type === "income" ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-white"}`}
                  >
                    <TrendingUp className="w-5 h-5" /> Ingreso
                  </button>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1 group">
                    <Hash className="absolute left-5 top-5 w-5 h-5 text-zinc-600 group-focus-within:text-white transition" />
                    <input
                      type="text"
                      placeholder="Ej: Netflix, Gimnasio..."
                      className="w-full bg-black/40 border border-white/10 text-white pl-14 pr-6 py-5 rounded-3xl focus:border-white/30 focus:bg-white/[0.02] outline-none transition-all placeholder-zinc-700 text-lg font-medium"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !newCategory}
                    className="bg-white text-black px-12 py-5 rounded-3xl font-bold hover:bg-zinc-200 transition-all disabled:opacity-30 shadow-xl shadow-white/5 text-lg flex items-center justify-center"
                  >
                    {submitting ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      "Guardar"
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 pb-20">
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2 mb-4">
                  <h3 className="text-xs font-black text-rose-400 uppercase tracking-[0.3em] flex items-center gap-3">
                    <Filter className="w-4 h-4" /> Gastos
                  </h3>
                </div>
                <div className="bg-[#0A0A0A]/40 border border-white/10 rounded-[32px] overflow-hidden backdrop-blur-md p-4 space-y-2">
                  {expenseCats.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-transparent hover:border-white/5 group transition-all"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-900/80 border border-white/5 flex items-center justify-center group-hover:border-white/20 transition">
                          {/* USO DEL MAPEO INTELIGENTE */}
                          {getCategoryIcon(cat.name)}
                        </div>
                        <span className="text-white font-medium text-lg">
                          {cat.name}
                        </span>
                      </div>
                      <button
                        onClick={() => requestDelete(cat.id)}
                        className="p-3 text-zinc-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-2 mb-4">
                  <h3 className="text-xs font-black text-emerald-400 uppercase tracking-[0.3em] flex items-center gap-3">
                    <Filter className="w-4 h-4" /> Ingresos
                  </h3>
                </div>
                <div className="bg-[#0A0A0A]/40 border border-white/10 rounded-[32px] overflow-hidden backdrop-blur-md p-4 space-y-2">
                  {incomeCats.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-transparent hover:border-white/5 group transition-all"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-900/80 border border-white/5 flex items-center justify-center group-hover:border-white/20 transition">
                          {getCategoryIcon(cat.name)}
                        </div>
                        <span className="text-white font-medium text-lg">
                          {cat.name}
                        </span>
                      </div>
                      <button
                        onClick={() => requestDelete(cat.id)}
                        className="p-3 text-zinc-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Categories;
