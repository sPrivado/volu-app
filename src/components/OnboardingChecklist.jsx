import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, X, Sparkles } from "lucide-react";
import { supabase } from "../services/supabase";
import Button from "./ui/Button";
import {
  dismissOnboarding,
  getOnboardingProgress,
  isOnboardingDismissed,
} from "../lib/onboarding";

export default function OnboardingChecklist() {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    if (isOnboardingDismissed()) return;

    let cancelled = false;
    (async () => {
      const p = await getOnboardingProgress(supabase);
      if (cancelled) return;
      setProgress(p);
      const done = p.hasCategories && p.hasTransaction && p.hasBudget;
      if (done) {
        dismissOnboarding();
        return;
      }
      setOpen(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!open || !progress) return null;

  const steps = [
    {
      id: "cats",
      done: progress.hasCategories,
      label: "Categorías listas",
      hint: "Las creamos al entrar; puedes editarlas cuando quieras.",
      to: "/categories",
      cta: "Ver categorías",
    },
    {
      id: "tx",
      done: progress.hasTransaction,
      label: "Registra tu primer movimiento",
      hint: "Un gasto o ingreso para ver el dashboard con datos reales.",
      to: "/add",
      cta: "Registrar",
    },
    {
      id: "budget",
      done: progress.hasBudget,
      label: "Opcional: un presupuesto",
      hint: "Te avisa si te pasas en una categoría este mes.",
      to: "/budgets",
      cta: "Crear presupuesto",
    },
  ];

  const close = () => {
    dismissOnboarding();
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-volu-ink/40 backdrop-blur-sm"
        onClick={close}
        aria-hidden
      />
      <div
        role="dialog"
        aria-labelledby="onboarding-title"
        className="relative w-full max-w-md rounded-3xl border border-volu-border bg-volu-surface shadow-[var(--volu-shadow)] p-6 animate-fade-in-up"
      >
        <button
          type="button"
          onClick={close}
          className="absolute top-4 right-4 p-2 rounded-full text-volu-muted hover:bg-volu-paper"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2 text-volu-emerald">
          <Sparkles className="w-5 h-5" />
          <p className="text-xs font-bold uppercase tracking-widest">
            Primeros pasos
          </p>
        </div>
        <h2
          id="onboarding-title"
          className="font-display text-xl font-semibold text-volu-ink mb-1 pr-8"
        >
          Bienvenido a Volu
        </h2>
        <p className="text-sm text-volu-muted mb-5">
          Tres pasos cortos para dejar la app lista. Puedes cerrar y volver
          cuando quieras.
        </p>

        <ul className="space-y-3 mb-5">
          {steps.map((s) => (
            <li
              key={s.id}
              className="flex gap-3 rounded-2xl border border-volu-border bg-volu-paper/60 p-3"
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  s.done
                    ? "bg-volu-emerald text-white"
                    : "bg-white border border-volu-border text-volu-muted"
                }`}
              >
                {s.done ? <Check className="w-3.5 h-3.5" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-volu-ink">{s.label}</p>
                <p className="text-xs text-volu-muted mt-0.5">{s.hint}</p>
                {!s.done ? (
                  <Link
                    to={s.to}
                    onClick={close}
                    className="inline-block mt-2 text-xs font-bold text-volu-emerald hover:underline"
                  >
                    {s.cta} →
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>

        <Button type="button" variant="secondary" className="w-full" onClick={close}>
          Entendido, seguir explorando
        </Button>
      </div>
    </div>
  );
}
