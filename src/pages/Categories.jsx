import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import ConfirmModal from "../components/ConfirmModal";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import { CategoryIcon, SUGGESTED_CATS, resolveCategoryIconKey } from "../lib/categoryIcons";
import { useNotification } from "../context/NotificationContext";
import {
  Plus,
  Trash2,
  Loader2,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Layers,
  Hash,
  Filter,
} from "lucide-react";

const Categories = () => {
  const notify = useNotification();
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [type, setType] = useState("expense");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmState, setConfirmState] = useState({ show: false, id: null });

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

      const match = SUGGESTED_CATS.find(
        (c) => c.name.toLowerCase() === newCategory.trim().toLowerCase(),
      );

      const { error } = await supabase.from("categories").insert([
        {
          name: newCategory,
          type: type,
          user_id: user.id,
          icon: match?.iconKey || resolveCategoryIconKey(null, newCategory),
        },
      ]);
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
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const existingNames = categories.map((c) => c.name);
      const toInsert = SUGGESTED_CATS.filter(
        (d) => !existingNames.includes(d.name),
      ).map((d) => ({
        name: d.name,
        type: d.type,
        user_id: user.id,
        icon: d.iconKey,
      }));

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

  const CategoryRow = ({ cat }) => (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-volu-paper border border-transparent hover:border-volu-border group transition-all">
      <div className="flex items-center gap-5">
        <div className="w-12 h-12 rounded-2xl bg-volu-emerald-soft border border-volu-emerald/20 flex items-center justify-center text-volu-emerald group-hover:border-volu-emerald/40 transition">
          <CategoryIcon
            iconKey={cat.icon}
            name={cat.name}
            className="w-5 h-5"
          />
        </div>
        <span className="text-volu-ink font-medium text-lg">{cat.name}</span>
      </div>
      <button
        onClick={() => requestDelete(cat.id)}
        className="p-3 text-volu-muted hover:text-volu-rose hover:bg-rose-50 rounded-xl opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  );

  return (
    <PageShell wide>
      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Eliminar categoría?"
        message="Se eliminará permanentemente de tu lista de activos."
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <h1 className="font-display text-4xl font-semibold text-volu-ink tracking-tight">
            Categorías
          </h1>
          <p className="text-volu-muted mt-2 text-lg">
            Organiza la estructura de tus finanzas.
          </p>
        </div>
        {!loading && (
          <Button variant="secondary" onClick={loadDefaults} disabled={submitting}>
            <Sparkles className="w-4 h-4" /> Cargar sugerencias
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-volu-muted">
          <Loader2 className="w-10 h-10 animate-spin mb-4 text-volu-emerald" />
          <p className="text-sm font-medium tracking-widest uppercase">
            Cargando...
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="p-8 rounded-[32px] bg-volu-surface border border-volu-border shadow-[var(--volu-shadow)]">
              <div className="flex items-center gap-3 text-volu-muted mb-4">
                <div className="p-2 rounded-xl bg-volu-paper border border-volu-border text-volu-ink">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-xs uppercase font-bold tracking-widest">
                  Total Activas
                </span>
              </div>
              <div className="text-4xl font-mono text-volu-ink">
                {categories.length}
              </div>
            </div>
            <div className="p-8 rounded-[32px] bg-volu-surface border border-volu-border shadow-[var(--volu-shadow)]">
              <div className="flex items-center gap-3 text-volu-rose mb-4">
                <div className="p-2 rounded-xl bg-rose-50 border border-rose-200">
                  <TrendingDown className="w-5 h-5" />
                </div>
                <span className="text-xs uppercase font-bold tracking-widest text-volu-muted">
                  De Gastos
                </span>
              </div>
              <div className="text-4xl font-mono text-volu-ink">
                {expenseCats.length}
              </div>
            </div>
            <div className="p-8 rounded-[32px] bg-volu-surface border border-volu-border shadow-[var(--volu-shadow)]">
              <div className="flex items-center gap-3 text-volu-emerald mb-4">
                <div className="p-2 rounded-xl bg-volu-emerald-soft border border-volu-emerald/20">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs uppercase font-bold tracking-widest text-volu-muted">
                  De Ingresos
                </span>
              </div>
              <div className="text-4xl font-mono text-volu-ink">
                {incomeCats.length}
              </div>
            </div>
          </div>

          <div className="bg-volu-surface border border-volu-border p-10 rounded-[32px] mb-16 shadow-[var(--volu-shadow)]">
            <h3 className="text-lg font-semibold text-volu-ink mb-8 flex items-center gap-3">
              <Plus className="w-5 h-5 text-volu-muted" /> Nueva Categoría
            </h3>
            <form onSubmit={handleAddCategory} className="space-y-8">
              <div className="flex p-1.5 bg-volu-paper rounded-2xl border border-volu-border w-fit">
                <button
                  type="button"
                  onClick={() => setType("expense")}
                  className={`flex items-center gap-3 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                    type === "expense"
                      ? "bg-volu-emerald text-white shadow-sm"
                      : "text-volu-muted hover:text-volu-ink"
                  }`}
                >
                  <TrendingDown className="w-5 h-5" /> Gasto
                </button>
                <button
                  type="button"
                  onClick={() => setType("income")}
                  className={`flex items-center gap-3 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                    type === "income"
                      ? "bg-volu-emerald text-white shadow-sm"
                      : "text-volu-muted hover:text-volu-ink"
                  }`}
                >
                  <TrendingUp className="w-5 h-5" /> Ingreso
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                  <Hash className="absolute left-5 top-5 w-5 h-5 text-volu-muted group-focus-within:text-volu-emerald transition" />
                  <input
                    type="text"
                    placeholder="Ej: Netflix, Gimnasio..."
                    className="w-full bg-volu-paper border border-volu-border text-volu-ink pl-14 pr-6 py-5 rounded-3xl focus:border-volu-emerald outline-none transition-all placeholder:text-volu-muted/60 text-lg font-medium"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={submitting || !newCategory}
                  size="lg"
                  className="px-12"
                >
                  {submitting ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    "Guardar"
                  )}
                </Button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 pb-20">
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2 mb-4">
                <h3 className="text-xs font-black text-volu-rose uppercase tracking-[0.3em] flex items-center gap-3">
                  <Filter className="w-4 h-4" /> Gastos
                </h3>
              </div>
              <div className="bg-volu-surface border border-volu-border rounded-[32px] overflow-hidden p-4 space-y-2 shadow-[var(--volu-shadow)]">
                {expenseCats.map((cat) => (
                  <CategoryRow key={cat.id} cat={cat} />
                ))}
                {expenseCats.length === 0 && (
                  <div className="text-center py-8 px-4 space-y-3">
                    <p className="text-volu-muted text-sm">
                      Sin categorías de gasto
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={loadDefaults}
                      disabled={submitting}
                    >
                      <Sparkles className="w-4 h-4" /> Cargar sugerencias
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2 mb-4">
                <h3 className="text-xs font-black text-volu-emerald uppercase tracking-[0.3em] flex items-center gap-3">
                  <Filter className="w-4 h-4" /> Ingresos
                </h3>
              </div>
              <div className="bg-volu-surface border border-volu-border rounded-[32px] overflow-hidden p-4 space-y-2 shadow-[var(--volu-shadow)]">
                {incomeCats.map((cat) => (
                  <CategoryRow key={cat.id} cat={cat} />
                ))}
                {incomeCats.length === 0 && (
                  <div className="text-center py-8 px-4 space-y-3">
                    <p className="text-volu-muted text-sm">
                      Sin categorías de ingreso
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={loadDefaults}
                      disabled={submitting}
                    >
                      <Sparkles className="w-4 h-4" /> Cargar sugerencias
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
};

export default Categories;
