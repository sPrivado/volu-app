import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Navbar from "../components/Navbar";
import { useNotification } from "../context/NotificationContext";
import {
  PieChart,
  Save,
  AlertTriangle,
  Pencil,
  Plus,
  Loader2,
  Info,
} from "lucide-react";

const Budgets = () => {
  const notify = useNotification();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true); // Ahora sí lo usaremos
  const [editingId, setEditingId] = useState(null);
  const [tempLimit, setTempLimit] = useState("");

  const currencySymbol = localStorage.getItem("volu_base_currency") || "$";

  const fetchData = async () => {
    try {
      setLoading(true);
      // Nota: No necesitamos 'user' aquí si usamos RLS en Supabase,
      // pero para filtrar presupuestos sí lo necesitamos en la query.

      // 1. Categorías
      const { data: categories } = await supabase
        .from("categories")
        .select("*")
        .eq("type", "expense");

      // 2. Presupuestos
      const { data: budgets } = await supabase.from("budgets").select("*");

      // 3. Gastos del mes
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { data: transactions } = await supabase
        .from("transactions")
        .select("amount, category_id")
        .gte("date", startOfMonth.toISOString());

      // 4. Procesar
      const combined = categories.map((cat) => {
        const budget = budgets.find((b) => b.category_id === cat.id);
        const spent = transactions
          .filter((t) => t.category_id === cat.id)
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          category: cat,
          budget_id: budget?.id || null,
          limit: budget?.amount_limit || 0,
          spent: spent,
          percentage:
            budget?.amount_limit > 0 ? (spent / budget.amount_limit) * 100 : 0,
        };
      });

      setData(combined);
    } catch (error) {
      notify.error("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line

  const handleSaveBudget = async (item) => {
    const limit = parseFloat(tempLimit);
    // Validación: Permitimos 0 para "borrar" el límite o un número positivo
    if (isNaN(limit) || limit < 0) return notify.error("Monto inválido");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (item.budget_id) {
        // Actualizar
        await supabase
          .from("budgets")
          .update({ amount_limit: limit })
          .eq("id", item.budget_id);
      } else {
        // Crear
        await supabase
          .from("budgets")
          .insert([
            {
              user_id: user.id,
              category_id: item.category.id,
              amount_limit: limit,
            },
          ]);
      }

      notify.success(`Límite actualizado para ${item.category.name}`);
      setEditingId(null);
      fetchData();
    } catch (error) {
      notify.error(error.message);
    }
  };

  const startEditing = (item) => {
    setEditingId(item.category.id);
    setTempLimit(item.limit === 0 ? "" : item.limit); // Si es 0, campo vacío
  };

  const getProgressColor = (pct) => {
    if (pct >= 100) return "bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]";
    if (pct >= 85) return "bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]";
    return "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans pb-20 relative selection:bg-white/20">
      {/* Fondo */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-white/[0.02] rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Navbar />

      <main className="max-w-5xl mx-auto px-6 pt-12 relative z-10">
        {/* Header con Instrucciones */}
        <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-4xl font-medium text-white tracking-tight flex items-center gap-3">
              <PieChart className="w-8 h-8 text-zinc-400" /> Presupuestos
            </h1>
            <p className="text-zinc-500 mt-2 text-lg">
              Controla tus gastos mensuales por categoría.
            </p>
          </div>

          {/* Tooltip de Ayuda Visual */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3 text-xs text-zinc-400 max-w-sm">
            <Info className="w-8 h-8 text-emerald-500 shrink-0" />
            <p>
              Define un tope para cada categoría. Si te pasas, la barra se
              pondrá roja para avisarte.
            </p>
          </div>
        </div>

        {/* LOADING STATE (Solución Issue #1) */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-zinc-500">
            <Loader2 className="w-12 h-12 animate-spin mb-4 text-white/20" />
            <p className="text-sm font-medium tracking-widest uppercase">
              Calculando gastos...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.map((item) => (
              <div
                key={item.category.id}
                className={`p-6 rounded-[32px] backdrop-blur-md relative overflow-hidden transition-all border ${item.percentage >= 100 ? "bg-rose-500/5 border-rose-500/20" : "bg-[#0A0A0A]/60 border-white/10"}`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      {item.category.name}
                      {item.percentage >= 100 && (
                        <AlertTriangle className="w-5 h-5 text-rose-500 animate-pulse" />
                      )}
                    </h3>
                    <div className="text-sm text-zinc-500 mt-1 flex items-baseline gap-1">
                      Gastado:
                      <span
                        className={`font-mono font-medium ${item.percentage >= 100 ? "text-rose-400" : "text-white"}`}
                      >
                        {currencySymbol}
                        {item.spent.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* --- ZONA DE EDICIÓN INTUITIVA (Solución Issue #2) --- */}
                  <div className="flex flex-col items-end">
                    {editingId === item.category.id ? (
                      <div className="flex items-center gap-2 animate-fade-in-up">
                        <input
                          type="number"
                          autoFocus
                          placeholder="0"
                          className="w-28 bg-black border border-emerald-500/50 rounded-xl px-3 py-2 text-right text-white outline-none focus:bg-emerald-500/10 transition-all font-mono"
                          value={tempLimit}
                          onChange={(e) => setTempLimit(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleSaveBudget(item)
                          }
                        />
                        <button
                          onClick={() => handleSaveBudget(item)}
                          className="p-2.5 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-transform hover:scale-105"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        {item.limit > 0 ? (
                          // CASO A: Ya tiene límite (Mostrar Lápiz)
                          <button
                            onClick={() => startEditing(item)}
                            className="group flex flex-col items-end"
                            title="Editar límite"
                          >
                            <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-1">
                              Meta
                            </span>
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5 transition-all">
                              <span className="text-xl font-mono text-white">
                                {currencySymbol}
                                {item.limit.toLocaleString()}
                              </span>
                              <Pencil className="w-3 h-3 text-zinc-600 group-hover:text-emerald-400 transition-colors" />
                            </div>
                          </button>
                        ) : (
                          // CASO B: No tiene límite (Botón Llamativo)
                          <button
                            onClick={() => startEditing(item)}
                            className="flex items-center gap-2 bg-white/5 border border-white/10 text-zinc-300 hover:text-white hover:bg-white/10 px-4 py-2 rounded-xl text-sm font-medium transition-all group"
                          >
                            <Plus className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                            Definir Límite
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Barra de Progreso */}
                <div className="relative">
                  <div className="h-4 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${getProgressColor(item.percentage)}`}
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    ></div>
                  </div>

                  {/* Marcador del 100% */}
                  <div className="absolute top-0 bottom-0 right-0 w-[1px] bg-white/10 z-0"></div>
                </div>

                <div className="flex justify-between mt-3 text-xs font-medium">
                  <span
                    className={
                      item.percentage >= 100
                        ? "text-rose-500 font-bold"
                        : "text-emerald-500"
                    }
                  >
                    {item.percentage.toFixed(0)}% Consumido
                  </span>

                  {item.limit > 0 && (
                    <span className="text-zinc-600">
                      Disponible:{" "}
                      <span className="text-zinc-400">
                        {currencySymbol}
                        {Math.max(item.limit - item.spent, 0).toLocaleString()}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Budgets;
