import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Trash2, RefreshCw, Pencil, X } from "lucide-react";
import { supabase } from "../services/supabase";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ConfirmModal";
import { useNotification } from "../context/NotificationContext";
import { getCurrencySymbol, getDisplayCurrency } from "../lib/currency";
import { getUserDisplayName } from "../lib/userDisplayName";

export default function Recurring() {
  const notify = useNotification();
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const symbol = getCurrencySymbol(getDisplayCurrency());

  const load = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUserName(getUserDisplayName(user));

      const [{ data, error }, { data: cats }] = await Promise.all([
        supabase
          .from("recurring_transactions")
          .select("*, categories(name, type)")
          .order("day_of_month", { ascending: true }),
        supabase.from("categories").select("id, name, type").order("name"),
      ]);
      if (error) throw error;
      setRows(data || []);
      setCategories(cats || []);
    } catch {
      notify.error("No se pudieron cargar los recurrentes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async () => {
    if (!confirmId) return;
    const id = confirmId;
    const { error } = await supabase
      .from("recurring_transactions")
      .delete()
      .eq("id", id);
    setConfirmId(null);
    if (error) return notify.error("No se pudo eliminar");
    notify.success("Recurrente eliminado");
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const openEdit = (row) => {
    setEditing({
      id: row.id,
      description: row.description || "",
      amount: String(row.amount ?? ""),
      day_of_month: String(row.day_of_month ?? 1),
      category_id: row.category_id || "",
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    const amount = Number(editing.amount);
    const day = Math.min(28, Math.max(1, Number(editing.day_of_month) || 1));
    if (!amount || amount <= 0) {
      notify.error("Monto inválido");
      return;
    }
    if (!editing.category_id) {
      notify.error("Elige una categoría");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase
        .from("recurring_transactions")
        .update({
          description: editing.description.trim() || null,
          amount,
          day_of_month: day,
          category_id: editing.category_id,
        })
        .eq("id", editing.id);
      if (error) throw error;
      notify.success("Recurrente actualizado");
      setEditing(null);
      await load();
    } catch {
      notify.error("No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell userName={userName}>
      <ConfirmModal
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={remove}
        title="¿Eliminar recurrente?"
        message="Dejará de generarse automáticamente. Los movimientos ya creados no se borran."
      />

      {editing ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-volu-ink/40 backdrop-blur-sm"
            onClick={() => setEditing(null)}
            aria-hidden
          />
          <form
            onSubmit={saveEdit}
            className="relative w-full max-w-md rounded-3xl border border-volu-border bg-volu-surface p-6 shadow-[var(--volu-shadow)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">
                Editar recurrente
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 rounded-full text-volu-muted hover:bg-volu-paper"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-volu-muted">
                Descripción
              </span>
              <input
                value={editing.description}
                onChange={(e) =>
                  setEditing((s) => ({ ...s, description: e.target.value }))
                }
                className="w-full rounded-xl border border-volu-border bg-volu-paper px-3 py-2.5 text-sm outline-none focus:border-volu-emerald"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-volu-muted">
                Monto
              </span>
              <input
                type="number"
                min="0"
                step="any"
                value={editing.amount}
                onChange={(e) =>
                  setEditing((s) => ({ ...s, amount: e.target.value }))
                }
                className="w-full rounded-xl border border-volu-border bg-volu-paper px-3 py-2.5 text-sm outline-none focus:border-volu-emerald"
                required
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-volu-muted">
                Día del mes (1–28)
              </span>
              <input
                type="number"
                min="1"
                max="28"
                value={editing.day_of_month}
                onChange={(e) =>
                  setEditing((s) => ({ ...s, day_of_month: e.target.value }))
                }
                className="w-full rounded-xl border border-volu-border bg-volu-paper px-3 py-2.5 text-sm outline-none focus:border-volu-emerald"
                required
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-volu-muted">
                Categoría
              </span>
              <select
                value={editing.category_id}
                onChange={(e) =>
                  setEditing((s) => ({ ...s, category_id: e.target.value }))
                }
                className="w-full rounded-xl border border-volu-border bg-volu-paper px-3 py-2.5 text-sm outline-none focus:border-volu-emerald"
                required
              >
                <option value="">Selecciona…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type === "income" ? "ingreso" : "gasto"})
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Guardar
            </Button>
          </form>
        </div>
      ) : null}

      <div className="max-w-2xl mx-auto">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-1">
              Cada mes, solo
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold">
              Recurrentes
            </h1>
            <p className="text-sm text-volu-muted mt-1.5 max-w-md leading-relaxed">
              Para lo que se repite: sueldo, arriendo, Netflix. Volu lo registra
              el día que elijas, sin que lo escribas otra vez.
            </p>
          </div>
          <Link to="/add">
            <Button size="sm">
              <Plus className="w-4 h-4" /> Nuevo
            </Button>
          </Link>
        </div>

        <div className="mb-6 rounded-2xl border border-volu-emerald/20 bg-volu-emerald-soft/50 px-4 py-3.5 text-sm text-volu-ink/85 leading-relaxed">
          <p className="font-semibold text-volu-ink mb-1">¿Cómo se crea uno?</p>
          <p className="text-volu-muted">
            Al agregar un movimiento, activa{" "}
            <span className="font-semibold text-volu-ink">Cada mes</span>. Queda
            en esta lista; aquí lo editas o borras.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-volu-muted">
            <Loader2 className="w-8 h-8 animate-spin text-volu-emerald" />
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-volu-border bg-white px-6 py-12 text-center">
            <RefreshCw className="w-8 h-8 text-volu-muted/50 mx-auto mb-3" />
            <p className="font-semibold text-volu-ink mb-1">
              Aún no tienes recurrentes
            </p>
            <p className="text-sm text-volu-muted mb-5 max-w-xs mx-auto leading-relaxed">
              Ejemplos: arriendo el día 5, sueldo el 30, Spotify el 1. Créalo
              desde Nuevo movimiento.
            </p>
            <Link to="/add">
              <Button size="sm">
                <Plus className="w-4 h-4" /> Crear el primero
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="bg-white border border-volu-border rounded-2xl divide-y divide-volu-border">
            {rows.map((r) => {
              const isIncome = r.categories?.type === "income";
              return (
                <li
                  key={r.id}
                  className="flex items-center gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold truncate">
                      {r.description || r.categories?.name || "Recurrente"}
                    </p>
                    <p className="text-xs text-volu-muted">
                      Cada mes el día {r.day_of_month} ·{" "}
                      {r.categories?.name || "Sin categoría"}
                      {r.last_processed_date
                        ? ` · Último: ${r.last_processed_date}`
                        : ""}
                    </p>
                  </div>
                  <p
                    className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                      isIncome ? "text-volu-emerald" : "text-volu-rose"
                    }`}
                  >
                    {isIncome ? "+" : "−"}
                    {symbol}
                    {Number(r.amount).toLocaleString("es-CO")}
                  </p>
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="p-2 text-volu-muted hover:text-volu-emerald rounded-lg"
                    aria-label="Editar recurrente"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(r.id)}
                    className="p-2 text-volu-muted hover:text-volu-rose rounded-lg"
                    aria-label="Eliminar recurrente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
