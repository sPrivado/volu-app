import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Navbar from "../components/Navbar";
import {
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  TrendingUp,
  Loader2,
  Home,
  Car,
  Utensils,
  ShoppingBag,
  HeartPulse,
  Zap,
  Gamepad2,
  GraduationCap,
  Plane,
  Wallet,
  Layers,
  Smartphone,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const Budgets = () => {
  const notify = useNotification();
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [spending, setSpending] = useState({});

  const [showModal, setShowModal] = useState(false);
  const [selectedCat, setSelectedCat] = useState("");
  const [amountLimit, setAmountLimit] = useState("");
  const [isEditing, setIsEditing] = useState(null);

  const currencySymbol = localStorage.getItem("volu_display_currency") || "COP";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: cats } = await supabase
        .from("categories")
        .select("*")
        .eq("type", "expense");
      setCategories(cats || []);

      const { data: buds } = await supabase
        .from("budgets")
        .select(`*, categories(name, color)`);
      setBudgets(buds || []);

      const startMonth = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1,
      ).toISOString();
      const { data: trans } = await supabase
        .from("transactions")
        .select("amount, category_id")
        .gte("date", startMonth);

      const spendMap = {};
      trans?.forEach((t) => {
        spendMap[t.category_id] = (spendMap[t.category_id] || 0) + t.amount;
      });
      setSpending(spendMap);
    } catch (err) {
      notify.error("Error cargando datos");
    } finally {
      setLoading(false);
    }
  };

  // --- MOTOR DE ÍCONOS (Reemplaza emojis por vectores) ---
  const getCategoryIcon = (name) => {
    const lower = (name || "").toLowerCase();
    const iconProps = { className: "w-6 h-6 text-white" };

    if (
      lower.includes("comida") ||
      lower.includes("restaurante") ||
      lower.includes("aliment")
    )
      return <Utensils {...iconProps} />;
    if (
      lower.includes("transporte") ||
      lower.includes("gasolina") ||
      lower.includes("uber")
    )
      return <Car {...iconProps} />;
    if (
      lower.includes("hogar") ||
      lower.includes("casa") ||
      lower.includes("arriendo")
    )
      return <Home {...iconProps} />;
    if (lower.includes("mercado") || lower.includes("compra"))
      return <ShoppingBag {...iconProps} />;
    if (
      lower.includes("salud") ||
      lower.includes("farmacia") ||
      lower.includes("medico")
    )
      return <HeartPulse {...iconProps} />;
    if (
      lower.includes("servicio") ||
      lower.includes("luz") ||
      lower.includes("agua")
    )
      return <Zap {...iconProps} />;
    if (
      lower.includes("ocio") ||
      lower.includes("cine") ||
      lower.includes("juego")
    )
      return <Gamepad2 {...iconProps} />;
    if (lower.includes("educa") || lower.includes("curso"))
      return <GraduationCap {...iconProps} />;
    if (lower.includes("viaje") || lower.includes("vuelo"))
      return <Plane {...iconProps} />;
    if (lower.includes("celular") || lower.includes("internet"))
      return <Smartphone {...iconProps} />;

    return <Layers {...iconProps} />; // Default
  };

  const handleSaveBudget = async () => {
    if (!selectedCat || !amountLimit) return notify.error("Faltan datos");
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const payload = {
        user_id: user.id,
        category_id: selectedCat,
        amount_limit: parseFloat(amountLimit),
      };

      if (isEditing) {
        await supabase
          .from("budgets")
          .update({ amount_limit: payload.amount_limit })
          .eq("id", isEditing);
        notify.success("Límite actualizado");
      } else {
        const exists = budgets.find((b) => b.category_id == selectedCat);
        if (exists) return notify.error("Ya existe este presupuesto");
        await supabase.from("budgets").insert([payload]);
        notify.success("Presupuesto creado");
      }
      setShowModal(false);
      setAmountLimit("");
      setIsEditing(null);
      fetchData();
    } catch (e) {
      notify.error("Error al guardar");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Borrar este límite?")) return;
    await supabase.from("budgets").delete().eq("id", id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    notify.success("Eliminado");
  };

  const openEdit = (budget) => {
    setSelectedCat(budget.category_id);
    setAmountLimit(budget.amount_limit);
    setIsEditing(budget.id);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans pb-24 relative selection:bg-emerald-500/30">
      {/* Fondo Ambiental */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-emerald-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-indigo-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Navbar />

      <main className="max-w-5xl mx-auto px-6 pt-24 relative z-10 animate-fade-in-up">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white mb-2">
              Presupuestos
            </h1>
            <p className="text-zinc-500 text-sm md:text-base">
              Define tus límites y mantén el control.
            </p>
          </div>
          <button
            onClick={() => {
              setIsEditing(null);
              setAmountLimit("");
              setShowModal(true);
            }}
            className="px-6 py-3 bg-white text-black rounded-full font-bold text-sm hover:scale-105 transition flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />{" "}
            Nuevo Límite
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center h-64 items-center">
            <Loader2 className="animate-spin text-zinc-600 w-8 h-8" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {budgets.map((b) => {
              const spent = spending[b.category_id] || 0;
              const limit = parseFloat(b.amount_limit);
              const percentRaw = (spent / limit) * 100;
              const percent = Math.min(percentRaw, 100);
              const isOver = spent > limit;

              // Colores Dinámicos
              let barColor = "from-emerald-500 to-emerald-300";
              let shadowColor = "shadow-emerald-500/20";
              if (percentRaw > 80) {
                barColor = "from-yellow-500 to-amber-300";
                shadowColor = "shadow-yellow-500/20";
              }
              if (isOver) {
                barColor = "from-rose-600 to-rose-400";
                shadowColor = "shadow-rose-500/30";
              }

              return (
                <div
                  key={b.id}
                  className={`p-6 rounded-[32px] bg-gradient-to-b from-[#111] to-[#0A0A0A] border transition-all duration-300 group relative overflow-hidden ${isOver ? "border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.1)]" : "border-white/5 hover:border-white/10"}`}
                >
                  {/* Header Tarjeta */}
                  <div className="flex justify-between items-start mb-6 relative z-10">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-white/5 bg-white/5`}
                      >
                        {/* ÍCONO DINÁMICO */}
                        {getCategoryIcon(b.categories?.name)}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-white leading-tight">
                          {b.categories?.name}
                        </h3>
                        <div className="text-xs text-zinc-500 font-mono mt-1">
                          Meta: {currencySymbol}
                          {limit.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Acciones (Hover) */}
                    <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity bg-black/50 backdrop-blur rounded-xl border border-white/10 p-1">
                      <button
                        onClick={() => openEdit(b)}
                        className="p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(b.id)}
                        className="p-2 hover:bg-rose-500/20 rounded-lg text-rose-500 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Barra de Progreso */}
                  <div className="relative h-3 bg-zinc-900 rounded-full overflow-hidden mb-4 border border-white/5">
                    <div
                      className={`absolute top-0 left-0 h-full rounded-full bg-gradient-to-r ${barColor} shadow-lg ${shadowColor} transition-all duration-1000 ease-out`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>

                  {/* Info Pie */}
                  <div className="flex justify-between items-end relative z-10">
                    <div>
                      <span
                        className={`text-2xl font-mono font-medium tracking-tighter ${isOver ? "text-rose-500" : "text-white"}`}
                      >
                        {currencySymbol}
                        {spent.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-zinc-500 uppercase font-bold ml-2">
                        Gastado
                      </span>
                    </div>
                    <div
                      className={`px-2 py-1 rounded-lg text-xs font-bold ${isOver ? "bg-rose-500/10 text-rose-400" : "bg-white/5 text-zinc-400"}`}
                    >
                      {Math.round(percentRaw)}%
                    </div>
                  </div>

                  {/* Alerta de Exceso */}
                  {isOver && (
                    <div className="mt-4 flex items-center gap-2 text-rose-400 text-xs bg-rose-950/30 border border-rose-500/20 p-3 rounded-xl animate-pulse">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Has excedido el límite por{" "}
                        <b>
                          {currencySymbol}
                          {(spent - limit).toLocaleString()}
                        </b>
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Estado Vacío */}
            {budgets.length === 0 && (
              <div
                className="col-span-1 md:col-span-2 py-24 text-center border border-dashed border-zinc-800 rounded-[32px] text-zinc-600 bg-[#0A0A0A]/50 hover:bg-[#0A0A0A] transition cursor-pointer"
                onClick={() => setShowModal(true)}
              >
                <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-800">
                  <TrendingUp className="w-6 h-6 opacity-50" />
                </div>
                <p className="text-lg font-medium text-zinc-400">
                  Sin presupuestos activos
                </p>
                <p className="text-sm mt-2">
                  Define topes de gasto para empezar a ahorrar.
                </p>
              </div>
            )}
          </div>
        )}

        {/* MODAL NEGRO */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl animate-fade-in-up">
            <div className="bg-[#0f0f0f] border border-white/10 p-8 rounded-[40px] w-full max-w-md shadow-2xl relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>

              <h2 className="text-2xl font-bold mb-8 text-center">
                {isEditing ? "Ajustar Límite" : "Nuevo Presupuesto"}
              </h2>

              <div className="space-y-6">
                <div className="group">
                  <label className="text-[10px] uppercase text-zinc-500 font-bold mb-2 block tracking-widest ml-2">
                    Categoría
                  </label>
                  <div className="relative">
                    <select
                      className="w-full bg-[#050505] border border-white/10 p-4 rounded-2xl outline-none focus:border-emerald-500/50 appearance-none text-white transition hover:bg-white/5"
                      value={selectedCat}
                      onChange={(e) => setSelectedCat(e.target.value)}
                      disabled={!!isEditing}
                    >
                      <option value="">Seleccionar...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                      ▼
                    </div>
                  </div>
                </div>

                <div className="group">
                  <label className="text-[10px] uppercase text-zinc-500 font-bold mb-2 block tracking-widest ml-2">
                    Límite Mensual
                  </label>
                  <div className="relative">
                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
                    <input
                      type="number"
                      className="w-full bg-[#050505] border border-white/10 p-4 pl-12 rounded-2xl outline-none focus:border-emerald-500/50 font-mono text-xl text-white placeholder-zinc-700 transition focus:bg-emerald-500/5"
                      value={amountLimit}
                      onChange={(e) => setAmountLimit(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-10">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 rounded-2xl hover:bg-white/5 transition text-zinc-400 font-medium"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveBudget}
                  className="flex-1 py-4 bg-white text-black rounded-2xl font-bold hover:bg-zinc-200 transition shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Budgets;
