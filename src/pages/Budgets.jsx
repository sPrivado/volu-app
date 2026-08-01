import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import ConfirmModal from "../components/ConfirmModal";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import { CategoryIcon } from "../lib/categoryIcons";
import { getCurrencySymbol } from "../lib/currency";
import { useNotification } from "../context/NotificationContext";
import {
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  TrendingUp,
  Loader2,
  Wallet,
  X,
} from "lucide-react";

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
  const [confirmState, setConfirmState] = useState({ show: false, id: null });

  const currencySymbol = getCurrencySymbol();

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
        .select(`*, categories(name, color, icon)`);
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
    } catch {
      notify.error("Error cargando datos");
    } finally {
      setLoading(false);
    }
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
    } catch {
      notify.error("Error al guardar");
    }
  };

  const requestDelete = (id) => setConfirmState({ show: true, id });

  const executeDelete = async () => {
    const id = confirmState.id;
    try {
      await supabase.from("budgets").delete().eq("id", id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      notify.success("Eliminado");
    } catch {
      notify.error("Error al eliminar");
    } finally {
      setConfirmState({ show: false, id: null });
    }
  };

  const openEdit = (budget) => {
    setSelectedCat(budget.category_id);
    setAmountLimit(budget.amount_limit);
    setIsEditing(budget.id);
    setShowModal(true);
  };

  const openNew = () => {
    setIsEditing(null);
    setSelectedCat("");
    setAmountLimit("");
    setShowModal(true);
  };

  return (
    <PageShell>
      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Borrar este límite?"
        message="Se eliminará el presupuesto de esta categoría."
      />

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-6 md:mb-10 gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight text-volu-ink mb-1.5 md:mb-2">
            Presupuestos
          </h1>
          <p className="text-volu-muted text-sm md:text-base max-w-md">
            Tope mensual por categoría. Ves cuánto llevas gastado vs el límite.
          </p>
        </div>
        <Button size="lg" className="w-full sm:w-auto shrink-0" onClick={openNew}>
          <Plus className="w-4 h-4" /> Nuevo límite
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center text-volu-muted">
          <Loader2 className="animate-spin text-volu-emerald w-8 h-8" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {budgets.map((b) => {
            const spent = spending[b.category_id] || 0;
            const limit = parseFloat(b.amount_limit);
            const remaining = Math.max(limit - spent, 0);
            const percentRaw = (spent / limit) * 100;
            const percent = Math.min(percentRaw, 100);
            const isOver = spent > limit;

            let barColor = "bg-volu-emerald";
            if (percentRaw > 80) barColor = "bg-amber-500";
            if (isOver) barColor = "bg-volu-rose";

            return (
              <div
                key={b.id}
                className={`p-4 md:p-6 rounded-2xl md:rounded-[32px] bg-volu-surface border transition-all duration-300 group relative overflow-hidden shadow-[var(--volu-shadow)] ${
                  isOver
                    ? "border-rose-200 bg-rose-50/30"
                    : "border-volu-border hover:border-volu-emerald/30"
                }`}
              >
                <div className="flex justify-between items-start mb-4 md:mb-6 relative z-10 gap-3">
                  <div className="flex items-center gap-3 md:gap-4 min-w-0">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center border border-volu-border bg-volu-emerald-soft text-volu-emerald shrink-0">
                      <CategoryIcon
                        iconKey={b.categories?.icon}
                        name={b.categories?.name}
                        className="w-5 h-5 md:w-6 md:h-6"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base md:text-lg text-volu-ink leading-tight truncate">
                        {b.categories?.name}
                      </h3>
                      <div className="text-xs text-volu-muted font-mono mt-0.5">
                        Límite: {currencySymbol}
                        {limit.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity bg-volu-paper rounded-xl border border-volu-border p-1 shrink-0">
                    <button
                      onClick={() => openEdit(b)}
                      className="p-2 hover:bg-volu-emerald-soft rounded-lg text-volu-muted hover:text-volu-emerald transition"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => requestDelete(b.id)}
                      className="p-2 hover:bg-rose-50 rounded-lg text-volu-rose transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="relative h-2.5 md:h-3 bg-volu-paper rounded-full overflow-hidden mb-3 md:mb-4 border border-volu-border">
                  <div
                    className={`absolute top-0 left-0 h-full rounded-full ${barColor} transition-all duration-1000 ease-out`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex justify-between items-end relative z-10 gap-3">
                  <div className="min-w-0">
                    <span
                      className={`text-xl md:text-2xl font-mono font-medium tracking-tighter tabular-nums ${
                        isOver ? "text-volu-rose" : "text-volu-ink"
                      }`}
                    >
                      {currencySymbol}
                      {spent.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-volu-muted uppercase font-bold ml-2">
                      Gastado
                    </span>
                    {!isOver ? (
                      <p className="text-xs text-volu-muted mt-1">
                        Quedan {currencySymbol}
                        {remaining.toLocaleString()}
                      </p>
                    ) : null}
                  </div>
                  <div
                    className={`px-2 py-1 rounded-lg text-xs font-bold tabular-nums shrink-0 ${
                      isOver
                        ? "bg-rose-50 text-volu-rose border border-rose-200"
                        : "bg-volu-paper text-volu-muted border border-volu-border"
                    }`}
                  >
                    {Math.round(percentRaw)}%
                  </div>
                </div>

                {isOver && (
                  <div className="mt-3 md:mt-4 flex items-center gap-2 text-volu-rose text-xs bg-rose-50 border border-rose-200 p-3 rounded-xl">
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

          {budgets.length === 0 && (
            <button
              type="button"
              className="col-span-1 md:col-span-2 py-16 md:py-24 text-center border border-dashed border-volu-border rounded-2xl md:rounded-[32px] text-volu-muted bg-volu-surface hover:bg-volu-emerald-soft/30 hover:border-volu-emerald/30 transition cursor-pointer px-6"
              onClick={openNew}
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-volu-emerald-soft rounded-full flex items-center justify-center mx-auto mb-4 border border-volu-emerald/20 text-volu-emerald">
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="font-semibold text-volu-ink mb-1">
                Sin presupuestos aún
              </p>
              <p className="text-sm max-w-sm mx-auto">
                Elige una categoría (ej. Streaming) y un tope del mes. Volu suma
                tus gastos ahí.
              </p>
            </button>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm animate-fade-in-up">
          <div className="bg-volu-surface border border-volu-border p-8 rounded-[32px] w-full max-w-md shadow-[var(--volu-shadow)] relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-volu-paper text-volu-muted hover:text-volu-ink transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display text-2xl font-semibold mb-8 text-center text-volu-ink">
              {isEditing ? "Ajustar Límite" : "Nuevo Presupuesto"}
            </h2>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] uppercase text-volu-muted font-bold mb-2 block tracking-widest ml-2">
                  Categoría
                </label>
                <select
                  className="w-full bg-volu-paper border border-volu-border p-4 rounded-2xl outline-none focus:border-volu-emerald appearance-none text-volu-ink transition"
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
              </div>

              <div>
                <label className="text-[10px] uppercase text-volu-muted font-bold mb-2 block tracking-widest ml-2">
                  Límite Mensual
                </label>
                <div className="relative">
                  <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 text-volu-muted w-5 h-5" />
                  <input
                    type="number"
                    className="w-full bg-volu-paper border border-volu-border p-4 pl-12 rounded-2xl outline-none focus:border-volu-emerald font-mono text-xl text-volu-ink transition"
                    value={amountLimit}
                    onChange={(e) => setAmountLimit(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-10">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowModal(false)}
              >
                Cancelar
              </Button>
              <Button className="flex-1" onClick={handleSaveBudget}>
                Guardar
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default Budgets;
