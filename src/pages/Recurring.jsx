import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Trash2, RefreshCw } from "lucide-react";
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
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const symbol = getCurrencySymbol(getDisplayCurrency());

  const load = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUserName(getUserDisplayName(user));

      const { data, error } = await supabase
        .from("recurring_transactions")
        .select("*, categories(name, type)")
        .order("day_of_month", { ascending: true });
      if (error) throw error;
      setRows(data || []);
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

  return (
    <PageShell userName={userName}>
      <ConfirmModal
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={remove}
        title="¿Eliminar recurrente?"
        message="Dejará de generarse automáticamente. Los movimientos ya creados no se borran."
      />

      <div className="max-w-2xl mx-auto">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-1">
              Automatización
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold">
              Recurrentes
            </h1>
            <p className="text-sm text-volu-muted mt-1 max-w-md">
              Sueldo, arriendo y suscripciones se registran solos el día que
              elegiste. Aquí puedes revisarlos o borrarlos.
            </p>
          </div>
          <Link to="/add">
            <Button size="sm">
              <Plus className="w-4 h-4" /> Nuevo
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-volu-muted">
            <Loader2 className="w-8 h-8 animate-spin text-volu-emerald" />
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-volu-border bg-white px-6 py-12 text-center">
            <RefreshCw className="w-8 h-8 text-volu-muted/50 mx-auto mb-3" />
            <p className="text-sm text-volu-muted mb-4">
              Aún no tienes movimientos recurrentes.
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
                      Día {r.day_of_month} ·{" "}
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
