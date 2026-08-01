import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ClipboardList,
  MessageCircle,
  RefreshCw,
  UserPlus,
  AlertTriangle,
  Smartphone,
} from "lucide-react";
import Button from "../components/ui/Button";
import { LaptopFrame } from "../components/LandingProductShowcase";
import PwaInstallGuide from "../components/PwaInstallGuide";
import { SUPPORT_EMAIL, feedbackMailto } from "../lib/support";

const STEPS = [
  {
    title: "Crea tu cuenta",
    body: "Regístrate o inicia sesión. Sin tarjeta.",
    to: "/login?mode=register",
    cta: "Ir a registro",
    icon: UserPlus,
  },
  {
    title: "Instálala en el teléfono",
    body: "Sin APK ni tienda: añádela a la pantalla de inicio desde Chrome o Safari.",
    to: "/faq#instalar",
    cta: "Ver cómo instalar",
    icon: Smartphone,
  },
  {
    title: "Primeros pasos",
    body: "Categorías listas, un movimiento y (opcional) un presupuesto.",
    to: "/dashboard",
    cta: "Abrir dashboard",
    icon: ClipboardList,
  },
  {
    title: "Escanea un recibo",
    body: "En Agregar o con el botón cámara del menú, toma una foto clara.",
    to: "/add?scan=1",
    cta: "Probar escaneo",
    icon: Camera,
  },
  {
    title: "Prueba el mes",
    body: "Recurrentes, presupuestos y metas con datos de prueba.",
    to: "/recurring",
    cta: "Ver recurrentes",
    icon: RefreshCw,
  },
  {
    title: "Cuéntanos qué falla",
    body: "Asunto “Volu beta”. Cada mensaje mejora el soft launch.",
    href: feedbackMailto(),
    cta: "Enviar feedback",
    icon: MessageCircle,
  },
];

const LIMITS = [
  {
    title: "Auth Free",
    body: "Sin bloqueo automático de contraseñas filtradas (HaveIBeenPwned).",
  },
  {
    title: "Cupo de recibos",
    body: "Hay un límite diario de escaneos por usuario.",
  },
  {
    title: "Moneda",
    body: "La visualización no convierte montos de presupuestos ni metas.",
  },
  {
    title: "App en el teléfono",
    body: "Hoy se instala como PWA (pantalla de inicio). Play Store / App Store vendrán después — no uses APKs de terceros.",
  },
];

function StepRow({ step, index, isLast }) {
  const Icon = step.icon;
  const className =
    "group relative flex gap-4 rounded-2xl -ml-2 pl-2 pr-2 hover:bg-white/50 transition";

  const content = (
    <>
      <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-volu-emerald text-white shadow-sm">
        <Icon className="w-4 h-4" aria-hidden />
      </span>
      <div className={`min-w-0 flex-1 pt-0.5 ${isLast ? "pb-0" : "pb-8"}`}>
        <p className="text-[11px] font-bold uppercase tracking-widest text-volu-emerald mb-1">
          Paso {index + 1}
        </p>
        <h3 className="font-display text-xl font-semibold mb-1">{step.title}</h3>
        <p className="text-sm text-volu-muted leading-relaxed mb-3">{step.body}</p>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-volu-emerald group-hover:gap-2.5 transition-all">
          {step.cta}
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </>
  );

  return (
    <li>
      {step.href ? (
        <a href={step.href} className={className}>
          {content}
        </a>
      ) : (
        <Link to={step.to} className={className}>
          {content}
        </Link>
      )}
    </li>
  );
}

export default function Beta() {
  return (
    <div className="relative min-h-dvh bg-volu-paper text-volu-ink">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-24 left-1/2 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full bg-volu-emerald/[0.12] blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 translate-x-1/4 translate-y-1/4 rounded-full bg-volu-emerald-soft/80 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(15,118,110,0.12) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 py-8 sm:py-12">
        <header className="mb-10 sm:mb-14 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-volu-muted hover:text-volu-ink transition"
            >
              <ArrowLeft className="w-4 h-4" /> Volver
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight"
            >
              <img src="/logo.svg" alt="Volu" className="h-8 w-8 rounded-lg" />
              Volu.
            </Link>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-8 lg:gap-12 items-center">
            <div className="max-w-lg">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-volu-emerald mb-3">
                Soft launch
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.1] mb-4">
                Guía de la beta
              </h1>
              <p className="text-base sm:text-lg text-volu-muted leading-relaxed mb-8">
                Cinco pasos para probar Volu y decirnos qué duele. Soporte:{" "}
                <a
                  className="text-volu-emerald font-semibold underline-offset-2 hover:underline"
                  href={`mailto:${SUPPORT_EMAIL}`}
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>

              <div className="flex flex-wrap gap-3">
                <Link to="/login?mode=register">
                  <Button size="lg">
                    Crear cuenta <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href={feedbackMailto()}>
                  <Button size="lg" variant="secondary">
                    Enviar feedback
                  </Button>
                </a>
              </div>
            </div>

            <div
              className="hidden md:block w-full max-w-sm lg:max-w-[26rem] justify-self-end self-center animate-fade-in"
              style={{ animationDelay: "120ms" }}
              aria-hidden
            >
              <LaptopFrame />
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-[1.35fr_0.9fr] gap-10 lg:gap-14 items-start">
          <section
            className="animate-fade-in-up"
            style={{ animationDelay: "80ms" }}
          >
            <h2 className="font-display text-2xl font-semibold mb-2">
              Checklist de invite
            </h2>
            <p className="text-sm text-volu-muted mb-8 max-w-md">
              Sigue el orden. Cada paso abre la pantalla correcta.
            </p>

            <ol className="relative">
              <div
                className="absolute left-[1.15rem] top-3 bottom-3 w-px bg-volu-emerald/25"
                aria-hidden
              />
              {STEPS.map((step, i) => (
                <StepRow
                  key={step.title}
                  step={step}
                  index={i}
                  isLast={i === STEPS.length - 1}
                />
              ))}
            </ol>
          </section>

          <aside
            className="animate-fade-in-up lg:sticky lg:top-8 space-y-6"
            style={{ animationDelay: "160ms" }}
          >
            <PwaInstallGuide variant="compact" />
            <div className="rounded-[1.75rem] border border-volu-emerald/15 bg-volu-emerald-soft/40 px-6 py-7 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-volu-emerald mb-3">
                <AlertTriangle className="w-4 h-4" aria-hidden />
                <p className="text-xs font-bold uppercase tracking-[0.18em]">
                  Límites conocidos
                </p>
              </div>
              <h2 className="font-display text-2xl font-semibold mb-5">
                Qué esperar hoy
              </h2>
              <ul className="space-y-5">
                {LIMITS.map((item) => (
                  <li key={item.title}>
                    <p className="text-sm font-semibold text-volu-ink mb-0.5">
                      {item.title}
                    </p>
                    <p className="text-sm text-volu-muted leading-relaxed">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-8 pt-6 border-t border-volu-emerald/15">
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-volu-ink hover:text-volu-emerald transition"
                >
                  Leer FAQ <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
