import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Button from "../components/ui/Button";
import { SUPPORT_EMAIL, feedbackMailto } from "../lib/support";

const STEPS = [
  "Crea cuenta en /login?mode=register (o inicia sesión).",
  "Completa el checklist: categorías, un movimiento y (opcional) presupuesto.",
  "Prueba escanear un recibo en Agregar (foto clara, jpeg/png/webp).",
  "Revisa recurrentes, presupuestos y metas en un mes de prueba.",
  "Si algo falla o confunde, envía feedback con el asunto “Volu beta”.",
];

const LIMITS = [
  "Plan Free de Auth: sin protección automática de contraseñas filtradas (HaveIBeenPwned).",
  "Escaneo de recibos con cupo diario por usuario.",
  "Moneda de visualización no convierte presupuestos/metas guardados.",
  "La app es beta: pueden aparecer cambios rápidos; usa “Actualizar” si aparece el aviso PWA.",
];

export default function Beta() {
  return (
    <div className="min-h-dvh bg-volu-paper text-volu-ink">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-volu-muted hover:text-volu-ink mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>

        <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-2">
          Soft launch
        </p>
        <h1 className="font-display text-3xl font-semibold mb-3">
          Guía de la beta Volu
        </h1>
        <p className="text-volu-muted mb-8">
          Checklist para invitados y límites conocidos. Soporte:{" "}
          <a
            className="text-volu-emerald font-medium"
            href={`mailto:${SUPPORT_EMAIL}`}
          >
            {SUPPORT_EMAIL}
          </a>
        </p>

        <section className="mb-10">
          <h2 className="font-display text-xl font-semibold mb-4">
            Checklist de invite
          </h2>
          <ol className="space-y-3">
            {STEPS.map((step, i) => (
              <li
                key={step}
                className="flex gap-3 rounded-2xl border border-volu-border bg-white px-4 py-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-volu-emerald-soft text-volu-emerald text-sm font-bold">
                  {i + 1}
                </span>
                <p className="text-sm pt-1">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="font-display text-xl font-semibold mb-4">
            Límites conocidos
          </h2>
          <ul className="space-y-2">
            {LIMITS.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-volu-muted">
                <CheckCircle2 className="w-4 h-4 text-volu-emerald shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link to="/login?mode=register">
            <Button>Crear cuenta</Button>
          </Link>
          <a href={feedbackMailto()}>
            <Button variant="secondary">Enviar feedback</Button>
          </a>
          <Link to="/faq">
            <Button variant="ghost">FAQ</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
