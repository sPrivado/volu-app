import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
import { useNotification } from "../context/NotificationContext";
import {
  Target,
  Plus,
  Calendar,
  Trophy,
  TrendingUp,
  Loader2,
  PartyPopper,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";

const Goals = () => {
  const notify = useNotification();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Estados para CRUD
  const [formData, setFormData] = useState({
    name: "",
    target: "",
    current: "",
    date: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [confirmState, setConfirmState] = useState({ show: false, id: null });

  // Estado para "Abonar" dinero
  const [depositGoalId, setDepositGoalId] = useState(null);
  const [depositAmount, setDepositAmount] = useState("");

  const currencySymbol = localStorage.getItem("volu_base_currency") || "$";

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .order("created_at");
      if (error) throw error;
      setGoals(data || []);
    } catch (error) {
      notify.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []); // eslint-disable-line

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const payload = {
        user_id: user.id,
        name: formData.name,
        target_amount: parseFloat(formData.target),
        current_amount: parseFloat(formData.current || 0),
        deadline: formData.date || null,
      };

      if (editingId) {
        const { error } = await supabase
          .from("goals")
          .update(payload)
          .eq("id", editingId);
        if (error) throw error;
        notify.success("Meta actualizada correctamente");
      } else {
        const { error } = await supabase.from("goals").insert([payload]);
        if (error) throw error;
        notify.success("¡Nueva meta creada! A por ella 🚀");
      }

      closeModal();
      fetchGoals();
    } catch (error) {
      notify.error(error.message);
    }
  };

  const openEdit = (goal) => {
    setFormData({
      name: goal.name,
      target: goal.target_amount,
      current: goal.current_amount,
      date: goal.deadline || "",
    });
    setEditingId(goal.id);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({ name: "", target: "", current: "", date: "" });
    setEditingId(null);
  };

  const requestDelete = (id) => setConfirmState({ show: true, id });

  const executeDelete = async () => {
    try {
      const { error } = await supabase
        .from("goals")
        .delete()
        .eq("id", confirmState.id);
      if (error) throw error;
      setGoals((prev) => prev.filter((g) => g.id !== confirmState.id));
      notify.success("Meta eliminada");
    } catch (error) {
      notify.error("Error al eliminar: " + error.message);
    } finally {
      setConfirmState({ show: false, id: null });
    }
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return notify.error("Ingresa un monto válido");

    try {
      const goal = goals.find((g) => g.id === depositGoalId);
      const newAmount = (goal.current_amount || 0) + amount;

      const { error } = await supabase
        .from("goals")
        .update({ current_amount: newAmount })
        .eq("id", depositGoalId);

      if (error) throw error;

      if (newAmount >= goal.target_amount) {
        notify.success("🎉 ¡FELICIDADES! Has alcanzado tu meta 🎉", "success");
      } else {
        notify.success(`Abonado ${currencySymbol}${amount} a ${goal.name}`);
      }

      setDepositGoalId(null);
      setDepositAmount("");
      fetchGoals();
    } catch (error) {
      notify.error(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans pb-20 relative selection:bg-white/20">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-white/[0.02] rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Navbar />

      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Eliminar Meta?"
        message="Si la borras, perderás el progreso registrado."
      />

      <main className="max-w-6xl mx-auto px-6 pt-12 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-medium text-white tracking-tight flex items-center gap-3">
              <Target className="w-8 h-8 text-indigo-500" /> Metas de Ahorro
            </h1>
            <p className="text-zinc-500 mt-2 text-lg">
              Visualiza tus sueños y hazlos realidad.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-6 py-3 bg-white text-black rounded-full font-bold hover:bg-zinc-200 transition flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
          >
            <Plus className="w-5 h-5" /> Nueva Meta
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-zinc-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {goals.map((goal) => {
              const progress = Math.min(
                (goal.current_amount / goal.target_amount) * 100,
                100,
              );
              const isCompleted = progress >= 100;

              return (
                <div
                  key={goal.id}
                  className={`p-8 rounded-[40px] border relative overflow-hidden transition-all group ${isCompleted ? "bg-emerald-900/20 border-emerald-500/30" : "bg-[#0A0A0A]/60 border-white/10 hover:border-white/20"}`}
                >
                  {/* FIX: pointer-events-none para que el confeti no tape clicks */}
                  {isCompleted && (
                    <div className="absolute top-0 right-0 p-4 pointer-events-none">
                      <PartyPopper className="w-6 h-6 text-emerald-400 animate-bounce" />
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-6 relative z-20">
                    {" "}
                    {/* FIX: z-20 para elevar botones */}
                    <div>
                      <h3
                        className="text-2xl font-bold text-white mb-1 truncate max-w-[200px]"
                        title={goal.name}
                      >
                        {goal.name}
                      </h3>
                      <div className="text-sm text-zinc-500 flex items-center gap-2">
                        <Trophy className="w-3 h-3" /> Meta: {currencySymbol}
                        {goal.target_amount.toLocaleString()}
                      </div>
                    </div>
                    {/* BOTONES: Elevados con z-20 y cursor-pointer */}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(goal)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/20 hover:text-white text-zinc-400 transition cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => requestDelete(goal.id)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 hover:text-rose-500 text-zinc-400 transition cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Radial Progress */}
                  <div className="flex justify-center mb-8 relative">
                    <div
                      className="w-40 h-40 rounded-full flex items-center justify-center relative z-10"
                      style={{
                        background: `conic-gradient(${isCompleted ? "#10b981" : "#6366f1"} ${progress}%, #27272a 0)`,
                      }}
                    >
                      <div className="w-36 h-36 bg-[#050505] rounded-full flex flex-col items-center justify-center relative z-10">
                        <span className="text-3xl font-bold text-white">
                          {progress.toFixed(0)}%
                        </span>
                        <span className="text-xs text-zinc-500 uppercase tracking-widest mt-1">
                          Completado
                        </span>
                      </div>
                    </div>
                    {/* FIX: pointer-events-none en el brillo */}
                    <div
                      className={`absolute inset-0 blur-3xl opacity-20 pointer-events-none ${isCompleted ? "bg-emerald-500" : "bg-indigo-500"}`}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center mb-4">
                    <div className="text-left">
                      <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">
                        Ahorrado
                      </span>
                      <span
                        className={`text-xl font-mono ${isCompleted ? "text-emerald-400" : "text-white"}`}
                      >
                        {currencySymbol}
                        {goal.current_amount.toLocaleString()}
                      </span>
                    </div>
                    {goal.deadline && (
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">
                          Fecha Límite
                        </span>
                        <span className="text-sm font-medium text-white flex items-center justify-end gap-1">
                          <Calendar className="w-3 h-3" />{" "}
                          {new Date(goal.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {!isCompleted &&
                    (depositGoalId === goal.id ? (
                      <div className="flex gap-2 animate-fade-in-up relative z-20">
                        {" "}
                        {/* FIX: z-20 */}
                        <div className="relative flex-1">
                          <input
                            type="number"
                            autoFocus
                            placeholder="Monto..."
                            className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleDeposit()
                            }
                          />
                          <button
                            onClick={() => {
                              setDepositGoalId(null);
                              setDepositAmount("");
                            }}
                            className="absolute right-2 top-3 text-zinc-500 hover:text-white"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={handleDeposit}
                          className="bg-indigo-500 text-white p-3 rounded-xl hover:bg-indigo-400 transition"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDepositGoalId(goal.id)}
                        className="w-full py-4 rounded-2xl bg-white/5 border border-white/5 text-zinc-400 font-bold hover:bg-white/10 hover:text-white transition flex items-center justify-center gap-2 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 group-hover:border-indigo-500/20 relative z-20"
                      >
                        <TrendingUp className="w-4 h-4" /> Abonar Dinero
                      </button>
                    ))}
                </div>
              );
            })}

            {goals.length === 0 && (
              <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-[40px]">
                <Trophy className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-zinc-400">
                  No tienes metas aún
                </h3>
                <p className="text-zinc-600">
                  Comienza a ahorrar para algo grande hoy mismo.
                </p>
              </div>
            )}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="bg-[#0A0A0A] border border-white/20 w-full max-w-md rounded-[32px] p-8 shadow-2xl relative">
              <button
                onClick={closeModal}
                className="absolute top-6 right-6 text-zinc-500 hover:text-white"
              >
                ✕
              </button>

              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                {editingId ? (
                  <Pencil className="w-6 h-6 text-emerald-500" />
                ) : (
                  <Plus className="w-6 h-6 text-white" />
                )}
                {editingId ? "Editar Meta" : "Nueva Meta"}
              </h2>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-2">
                    Nombre
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Viaje a Europa"
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl p-4 text-white outline-none focus:border-indigo-500 mt-1"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-2">
                      Objetivo
                    </label>
                    <input
                      type="number"
                      placeholder="5000"
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl p-4 text-white outline-none focus:border-indigo-500 mt-1"
                      required
                      value={formData.target}
                      onChange={(e) =>
                        setFormData({ ...formData, target: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-2">
                      Actual
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      className="w-full bg-zinc-900 border border-white/10 rounded-xl p-4 text-white outline-none focus:border-indigo-500 mt-1"
                      value={formData.current}
                      onChange={(e) =>
                        setFormData({ ...formData, current: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-500 font-bold uppercase tracking-widest ml-2">
                    Fecha Límite
                  </label>
                  <input
                    type="date"
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl p-4 text-white outline-none focus:border-indigo-500 mt-1"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 mt-4 transition"
                >
                  {editingId ? "Guardar Cambios" : "Crear Meta"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Goals;
