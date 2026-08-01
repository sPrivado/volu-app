import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import ConfirmModal from "../components/ConfirmModal";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import { getCurrencySymbol } from "../lib/currency";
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

  const [formData, setFormData] = useState({
    name: "",
    target: "",
    current: "",
    date: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [confirmState, setConfirmState] = useState({ show: false, id: null });

  const [depositGoalId, setDepositGoalId] = useState(null);
  const [depositAmount, setDepositAmount] = useState("");

  const currencySymbol = getCurrencySymbol();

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
        notify.success("🎉 ¡FELICIDADES! Has alcanzado tu meta 🎉");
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
    <PageShell wide>
      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Eliminar Meta?"
        message="Si la borras, perderás el progreso registrado."
      />

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-6 md:mb-12 gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-4xl font-semibold text-volu-ink tracking-tight flex items-center gap-2.5">
            <Target className="w-6 h-6 md:w-8 md:h-8 text-volu-emerald shrink-0" />{" "}
            Metas de ahorro
          </h1>
          <p className="text-volu-muted mt-1.5 text-sm md:text-lg max-w-md">
            Define un objetivo, abona cuando puedas y mira el avance.
          </p>
        </div>
        <Button
          size="lg"
          className="w-full sm:w-auto shrink-0"
          onClick={() => setShowModal(true)}
        >
          <Plus className="w-5 h-5" /> Nueva meta
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-volu-muted">
          <Loader2 className="w-10 h-10 animate-spin text-volu-emerald" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {goals.map((goal) => {
            const progress = Math.min(
              (goal.current_amount / goal.target_amount) * 100,
              100,
            );
            const isCompleted = progress >= 100;
            const ringColor = isCompleted ? "#0f766e" : "#0f766e";

            return (
              <div
                key={goal.id}
                className={`p-5 md:p-8 rounded-2xl md:rounded-[32px] border relative overflow-hidden transition-all group shadow-[var(--volu-shadow)] ${
                  isCompleted
                    ? "bg-volu-emerald-soft border-volu-emerald/30"
                    : "bg-volu-surface border-volu-border hover:border-volu-emerald/30"
                }`}
              >
                {isCompleted && (
                  <div className="absolute top-0 right-0 p-4 pointer-events-none">
                    <PartyPopper className="w-6 h-6 text-volu-emerald animate-bounce" />
                  </div>
                )}

                <div className="flex justify-between items-start gap-3 mb-4 md:mb-6 relative z-20">
                  <div className="min-w-0">
                    <h3
                      className="text-lg md:text-2xl font-semibold text-volu-ink mb-0.5 truncate"
                      title={goal.name}
                    >
                      {goal.name}
                    </h3>
                    <div className="text-xs md:text-sm text-volu-muted flex items-center gap-1.5">
                      <Trophy className="w-3 h-3 shrink-0" /> Meta:{" "}
                      {currencySymbol}
                      {goal.target_amount.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(goal)}
                      className="p-2 rounded-lg bg-volu-paper border border-volu-border hover:bg-volu-emerald-soft hover:text-volu-emerald text-volu-muted transition cursor-pointer"
                      title="Editar"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => requestDelete(goal.id)}
                      className="p-2 rounded-lg bg-volu-paper border border-volu-border hover:bg-rose-50 hover:text-volu-rose text-volu-muted transition cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Mobile: compact row · Desktop: centered ring */}
                <div className="flex md:flex-col items-center gap-4 md:gap-0 mb-4 md:mb-8">
                  <div
                    className="w-20 h-20 md:w-40 md:h-40 rounded-full flex items-center justify-center relative z-10 shrink-0 md:mx-auto"
                    style={{
                      background: `conic-gradient(${ringColor} ${progress}%, var(--color-volu-border, #e5e7eb) 0)`,
                    }}
                  >
                    <div className="w-[4.25rem] h-[4.25rem] md:w-36 md:h-36 bg-volu-surface rounded-full flex flex-col items-center justify-center relative z-10 border border-volu-border">
                      <span className="text-lg md:text-3xl font-bold text-volu-ink tabular-nums">
                        {progress.toFixed(0)}%
                      </span>
                      <span className="hidden md:block text-xs text-volu-muted uppercase tracking-widest mt-1">
                        Completado
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 md:w-full flex justify-between items-center gap-3 min-w-0">
                    <div className="text-left min-w-0">
                      <span className="text-[10px] text-volu-muted uppercase tracking-widest block">
                        Ahorrado
                      </span>
                      <span
                        className={`text-base md:text-xl font-mono tabular-nums ${
                          isCompleted ? "text-volu-emerald" : "text-volu-ink"
                        }`}
                      >
                        {currencySymbol}
                        {goal.current_amount.toLocaleString()}
                      </span>
                    </div>
                    {goal.deadline ? (
                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-volu-muted uppercase tracking-widest block">
                          Límite
                        </span>
                        <span className="text-xs md:text-sm font-medium text-volu-ink flex items-center justify-end gap-1">
                          <Calendar className="w-3 h-3" />{" "}
                          {new Date(goal.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {!isCompleted &&
                  (depositGoalId === goal.id ? (
                    <div className="flex gap-2 animate-fade-in-up relative z-20">
                      <div className="relative flex-1">
                        <input
                          type="number"
                          autoFocus
                          placeholder="Monto..."
                          className="w-full bg-volu-paper border border-volu-border rounded-xl px-4 py-3 text-volu-ink outline-none focus:border-volu-emerald"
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
                          className="absolute right-2 top-3 text-volu-muted hover:text-volu-ink"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={handleDeposit}
                        className="bg-volu-emerald text-white p-3 rounded-xl hover:bg-emerald-700 transition"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDepositGoalId(goal.id)}
                      className="w-full py-3 md:py-4 rounded-xl md:rounded-2xl bg-volu-paper border border-volu-border text-volu-muted font-bold hover:bg-volu-emerald-soft hover:text-volu-emerald hover:border-volu-emerald/30 transition flex items-center justify-center gap-2 relative z-20"
                    >
                      <TrendingUp className="w-4 h-4" /> Abonar dinero
                    </button>
                  ))}
              </div>
            );
          })}

          {goals.length === 0 && (
            <div className="col-span-full py-14 md:py-20 text-center border border-dashed border-volu-border rounded-2xl md:rounded-[32px] bg-volu-surface px-6">
              <Trophy className="w-12 h-12 md:w-16 md:h-16 text-volu-emerald/30 mx-auto mb-4" />
              <h3 className="text-lg md:text-xl font-medium text-volu-ink">
                No tienes metas aún
              </h3>
              <p className="text-sm text-volu-muted mb-5 max-w-sm mx-auto">
                Ejemplos: llantas, viaje, fondo de emergencia. Crea una y abona
                cuando puedas.
              </p>
              <Button type="button" onClick={() => setShowModal(true)}>
                Crear meta
              </Button>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-volu-surface border border-volu-border w-full max-w-md rounded-[32px] p-8 shadow-[var(--volu-shadow)] relative">
            <button
              onClick={closeModal}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-volu-paper text-volu-muted hover:text-volu-ink transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display text-2xl font-semibold text-volu-ink mb-6 flex items-center gap-2">
              {editingId ? (
                <Pencil className="w-6 h-6 text-volu-emerald" />
              ) : (
                <Plus className="w-6 h-6 text-volu-emerald" />
              )}
              {editingId ? "Editar Meta" : "Nueva Meta"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-2">
                  Nombre
                </label>
                <input
                  type="text"
                  placeholder="Ej: Viaje a Europa"
                  className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-volu-ink outline-none focus:border-volu-emerald mt-1"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-2">
                    Objetivo
                  </label>
                  <input
                    type="number"
                    placeholder="5000"
                    className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-volu-ink outline-none focus:border-volu-emerald mt-1"
                    required
                    value={formData.target}
                    onChange={(e) =>
                      setFormData({ ...formData, target: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-2">
                    Actual
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-volu-ink outline-none focus:border-volu-emerald mt-1"
                    value={formData.current}
                    onChange={(e) =>
                      setFormData({ ...formData, current: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-2">
                  Fecha Límite
                </label>
                <input
                  type="date"
                  className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-volu-ink outline-none focus:border-volu-emerald mt-1"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>

              <Button type="submit" className="w-full py-4 mt-4">
                {editingId ? "Guardar Cambios" : "Crear Meta"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default Goals;
