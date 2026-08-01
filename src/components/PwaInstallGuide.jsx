import { useState } from "react";
import { Check } from "lucide-react";

function PhoneChrome({ children, label, className = "" }) {
  return (
    <div
      className={`relative mx-auto w-[min(100%,11.5rem)] select-none ${className}`}
      aria-hidden
    >
      <div className="rounded-[1.65rem] border-[3px] border-[#1c2b24]/88 bg-[#0c1f17] p-1.5 shadow-[0_18px_40px_rgba(28,43,36,0.18)]">
        <div className="relative overflow-hidden rounded-[1.25rem] bg-[#e8ece9] aspect-[9/16]">
          <div className="absolute top-0 inset-x-0 h-5 bg-[#0c1f17]/90 flex items-center justify-center z-10">
            <span className="w-14 h-1.5 rounded-full bg-black/40" />
          </div>
          {children}
        </div>
      </div>
      {label ? (
        <p className="mt-2.5 text-center text-[11px] font-semibold text-volu-muted tracking-wide">
          {label}
        </p>
      ) : null}
    </div>
  );
}

function VoluMark({ className = "w-8 h-8" }) {
  return (
    <svg className={className} viewBox="0 0 512 512" aria-hidden>
      <rect width="512" height="512" rx="128" fill="#0c1f17" />
      <path
        d="M140 140 L210 140 L256 280 L302 140 L372 140 L290 372 L222 372 Z"
        fill="#34d399"
      />
    </svg>
  );
}

function AndroidMock() {
  return (
    <PhoneChrome label="Chrome · Android">
      <div className="pt-6 px-2 h-full flex flex-col">
        <div className="flex items-center gap-1 rounded-lg bg-white px-1.5 py-1 border border-[#1c2b24]/08 shadow-sm">
          <span className="text-[7px] text-volu-muted truncate flex-1">
            volu-app.vercel.app
          </span>
          <span className="text-[10px] font-bold text-volu-ink leading-none px-0.5">
            ⋮
          </span>
        </div>
        <div className="mt-2 flex-1 rounded-lg bg-white/70 border border-[#1c2b24]/06 p-2">
          <div className="flex items-center gap-1.5 mb-2">
            <VoluMark className="w-5 h-5 rounded-md" />
            <div>
              <p className="text-[8px] font-bold text-volu-ink leading-none">Volu</p>
              <p className="text-[6px] text-volu-muted mt-0.5">Finanzas claras</p>
            </div>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 rounded bg-volu-emerald/25 w-[80%]" />
            <div className="h-1.5 rounded bg-[#1c2b24]/08 w-[60%]" />
            <div className="h-1.5 rounded bg-[#1c2b24]/08 w-[66%]" />
          </div>
        </div>
        <div className="mt-auto -mx-0.5 mb-0.5 rounded-t-xl bg-white border border-[#1c2b24]/10 shadow-[0_-6px_20px_rgba(28,43,36,0.12)] px-2.5 pt-2 pb-3 animate-fade-in-up">
          <div className="mx-auto mb-2 h-0.5 w-8 rounded-full bg-[#1c2b24]/15" />
          <div className="flex items-center gap-2 mb-2">
            <VoluMark className="w-7 h-7 rounded-lg" />
            <div className="min-w-0">
              <p className="text-[9px] font-bold text-volu-ink leading-tight">
                Instalar app
              </p>
              <p className="text-[7px] text-volu-muted truncate">
                volu-app.vercel.app
              </p>
            </div>
          </div>
          <div className="h-6 rounded-lg bg-volu-emerald text-white text-[8px] font-bold flex items-center justify-center">
            Instalar
          </div>
        </div>
      </div>
    </PhoneChrome>
  );
}

function IosMock() {
  return (
    <PhoneChrome label="Safari · iPhone">
      <div className="pt-6 px-2 h-full flex flex-col relative">
        <div className="flex items-center gap-1 rounded-lg bg-white px-1.5 py-1 border border-[#1c2b24]/08">
          <span className="text-[7px] text-volu-muted truncate flex-1 text-center">
            volu-app.vercel.app
          </span>
        </div>
        <div className="mt-2 flex-1 rounded-lg bg-white/70 border border-[#1c2b24]/06 p-2">
          <div className="flex items-center gap-1.5 mb-2">
            <VoluMark className="w-5 h-5 rounded-md" />
            <p className="text-[8px] font-bold text-volu-ink">Volu</p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 rounded bg-volu-emerald/25 w-[80%]" />
            <div className="h-1.5 rounded bg-[#1c2b24]/08 w-1/2" />
          </div>
        </div>
        <div className="absolute bottom-[42%] inset-x-2 flex justify-center pointer-events-none">
          <div className="rounded-full bg-volu-ink text-white text-[7px] font-semibold px-2 py-1 shadow-md flex items-center gap-1 animate-float">
            <svg
              viewBox="0 0 24 24"
              className="w-2.5 h-2.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            Compartir
          </div>
        </div>
        <div className="mt-auto -mx-0.5 mb-0.5 rounded-t-2xl bg-white border border-[#1c2b24]/10 shadow-[0_-8px_24px_rgba(28,43,36,0.14)] px-2 pt-2 pb-2.5">
          <div className="mx-auto mb-2 h-0.5 w-8 rounded-full bg-[#1c2b24]/15" />
          <p className="text-[7px] font-semibold text-volu-muted text-center mb-1.5">
            Acciones
          </p>
          <div className="rounded-lg bg-[#e8ece9] px-2 py-1.5 flex items-center gap-1.5 border border-volu-emerald/30 ring-1 ring-volu-emerald/20">
            <span className="w-5 h-5 rounded-md bg-volu-emerald-soft text-volu-emerald flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <rect x="5" y="3" width="14" height="18" rx="2" />
                <path d="M12 11v6M9 14h6" />
              </svg>
            </span>
            <span className="text-[8px] font-bold text-volu-ink leading-tight">
              Añadir a pantalla de inicio
            </span>
          </div>
        </div>
      </div>
    </PhoneChrome>
  );
}

function ResultMock() {
  return (
    <PhoneChrome label="En tu pantalla de inicio">
      <div className="pt-7 px-3 h-full bg-gradient-to-b from-[#d8e6e2] to-[#e8ece9]">
        <p className="text-[8px] font-semibold text-volu-muted text-center mb-4">
          9:41
        </p>
        <div className="grid grid-cols-4 gap-x-2 gap-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1 opacity-35">
              <div className="w-8 h-8 rounded-[0.65rem] bg-white/80" />
              <div className="h-1 w-6 rounded bg-[#1c2b24]/15" />
            </div>
          ))}
          <div className="flex flex-col items-center gap-1">
            <div className="relative">
              <VoluMark className="w-8 h-8 rounded-[0.65rem] shadow-md" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-volu-emerald text-white flex items-center justify-center shadow">
                <Check className="w-2 h-2" strokeWidth={3} />
              </span>
            </div>
            <span className="text-[7px] font-bold text-volu-ink">Volu</span>
          </div>
          {[5, 6, 7, 8].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1 opacity-35">
              <div className="w-8 h-8 rounded-[0.65rem] bg-white/80" />
              <div className="h-1 w-6 rounded bg-[#1c2b24]/15" />
            </div>
          ))}
        </div>
      </div>
    </PhoneChrome>
  );
}

const PLATFORMS = [
  {
    id: "android",
    title: "Android",
    subtitle: "Chrome",
    mock: AndroidMock,
    steps: [
      "Abre volu-app.vercel.app en Chrome.",
      "Toca el menú ⋮ (arriba a la derecha).",
      "Elige Instalar app o Añadir a la pantalla de inicio.",
      "Confirma: el icono de Volu queda como una app.",
    ],
  },
  {
    id: "ios",
    title: "iPhone",
    subtitle: "Safari",
    mock: IosMock,
    steps: [
      "Abre volu-app.vercel.app en Safari (no Chrome).",
      "Toca Compartir (cuadrado con flecha ↑).",
      "Elige Añadir a pantalla de inicio.",
      "Pulsa Añadir. Verás el icono en tu inicio.",
    ],
  },
];

function PlatformTabs({ tab, setTab }) {
  return (
    <div
      role="tablist"
      aria-label="Sistema"
      className="flex p-1 rounded-2xl bg-volu-paper border border-volu-border mb-5"
    >
      {PLATFORMS.map((p) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          aria-selected={tab === p.id}
          onClick={() => setTab(p.id)}
          className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
            tab === p.id
              ? "bg-white text-volu-ink shadow-sm"
              : "text-volu-muted"
          }`}
        >
          {p.title}
          <span className="block text-[10px] font-medium text-volu-muted mt-0.5">
            {p.subtitle}
          </span>
        </button>
      ))}
    </div>
  );
}

function StepsList({ steps, dense = false }) {
  return (
    <ol className={dense ? "space-y-2.5" : "space-y-3"}>
      {steps.map((step, i) => (
        <li key={step} className="flex gap-2.5">
          <span
            className={`shrink-0 rounded-full font-bold flex items-center justify-center ${
              dense
                ? "w-5 h-5 mt-0.5 bg-volu-emerald-soft text-volu-emerald text-[10px]"
                : "w-6 h-6 bg-volu-emerald text-white text-[11px]"
            }`}
          >
            {i + 1}
          </span>
          <p
            className={`text-volu-ink/85 leading-snug ${
              dense ? "text-xs pt-0.5" : "text-[13px] pt-0.5"
            }`}
          >
            {step}
          </p>
        </li>
      ))}
    </ol>
  );
}

/**
 * Visual guide: install Volu as PWA.
 * @param {"full"|"compact"} variant — full for FAQ; compact for sidebars.
 */
export default function PwaInstallGuide({ className = "", variant = "full" }) {
  const [tab, setTab] = useState(() => {
    if (typeof navigator === "undefined") return "android";
    const ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
    return "android";
  });
  const active = PLATFORMS.find((p) => p.id === tab) ?? PLATFORMS[0];
  const ActiveMock = active.mock;

  if (variant === "compact") {
    return (
      <section
        className={`relative overflow-hidden rounded-[1.75rem] border border-volu-border bg-white px-5 py-5 ${className}`}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-volu-emerald mb-1.5">
          App en el teléfono
        </p>
        <h2 className="font-display text-xl font-semibold text-volu-ink mb-1.5">
          Instala Volu sin tienda
        </h2>
        <p className="text-sm text-volu-muted leading-relaxed mb-4">
          Sin APK: añádela a la pantalla de inicio desde el navegador.
        </p>
        <PlatformTabs tab={tab} setTab={setTab} />
        <div className="grid grid-cols-[minmax(0,8.5rem)_1fr] gap-3 items-start">
          <ActiveMock />
          <StepsList steps={active.steps} dense />
        </div>
      </section>
    );
  }

  return (
    <section
      className={`relative overflow-hidden rounded-[1.75rem] border border-volu-border bg-white ${className}`}
    >
      <div
        className="pointer-events-none absolute -top-24 -right-16 w-64 h-64 rounded-full bg-volu-emerald/[0.07] blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-10 w-56 h-56 rounded-full bg-[#1c2b24]/[0.04] blur-3xl"
        aria-hidden
      />

      <div className="relative px-5 sm:px-7 pt-6 sm:pt-7 pb-5 sm:pb-6">
        <div className="max-w-xl mb-6 sm:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-volu-emerald mb-2">
            App en el teléfono
          </p>
          <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-volu-ink mb-2 text-balance">
            Instala Volu sin tienda ni APK
          </h2>
          <p className="text-sm text-volu-muted leading-relaxed text-pretty">
            Ábrela en el navegador, añádela a la pantalla de inicio y listo:
            icono propio, como cualquier app. Las tiendas llegarán después.
          </p>
        </div>

        {/* Mobile */}
        <div className="md:hidden">
          <PlatformTabs tab={tab} setTab={setTab} />
          <div className="grid grid-cols-[minmax(0,9.5rem)_1fr] gap-4 items-start">
            <ActiveMock />
            <StepsList steps={active.steps} />
          </div>
          <div className="mt-6 pt-5 border-t border-volu-border">
            <p className="text-[11px] font-bold uppercase tracking-wider text-volu-muted mb-3 text-center">
              Resultado
            </p>
            <div className="max-w-[9.5rem] mx-auto">
              <ResultMock />
            </div>
          </div>
        </div>

        {/* Desktop / tablet */}
        <div className="hidden md:block">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-10 items-start">
            {PLATFORMS.map((p) => {
              const Mock = p.mock;
              return (
                <div key={p.id} className="min-w-0">
                  <div className="mb-4 text-center">
                    <p className="font-display text-lg font-semibold text-volu-ink">
                      {p.title}
                    </p>
                    <p className="text-xs text-volu-muted">{p.subtitle}</p>
                  </div>
                  <Mock />
                  <div className="mt-5 max-w-sm mx-auto">
                    <StepsList steps={p.steps} dense />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-7 border-t border-volu-border">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
              <div className="w-[9.5rem] shrink-0">
                <ResultMock />
              </div>
              <div className="max-w-xs text-center sm:text-left">
                <p className="font-display text-lg font-semibold text-volu-ink mb-1">
                  Queda en tu inicio
                </p>
                <p className="text-sm text-volu-muted leading-relaxed">
                  Icono de Volu como cualquier app. Misma cuenta, mismos datos.
                  Sin APKs de terceros.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 sm:mt-8 text-xs text-volu-muted leading-relaxed text-center sm:text-left">
          Play Store y App Store vendrán más adelante. Hoy esta es la forma
          oficial y segura de usar Volu en el móvil.
        </p>
      </div>
    </section>
  );
}
