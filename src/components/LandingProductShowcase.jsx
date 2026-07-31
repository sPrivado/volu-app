import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import SectionAtmosphere from "./SectionAtmosphere";

const KPIS = [
  {
    label: "Ingresos",
    value: "$3.2M",
    full: "$3.200.000",
    tone: "text-volu-emerald",
    sub: "+8% vs jun",
  },
  {
    label: "Gastos",
    value: "$1.0M",
    full: "$1.034.500",
    tone: "text-volu-rose",
    sub: "−3% vs jun",
  },
  {
    label: "Balance",
    value: "$2.2M",
    full: "$2.165.500",
    tone: "text-volu-ink",
    sub: "Este mes",
  },
  {
    label: "Ahorro",
    value: "41%",
    full: "41%",
    tone: "text-volu-ink",
    sub: "Del ingreso",
  },
];

const TXS = [
  { name: "Mercado", cat: "Alimentación", amount: "−$84.500", tone: "text-volu-rose" },
  { name: "Sueldo", cat: "Ingreso", amount: "+$3.200.000", tone: "text-volu-emerald" },
  { name: "Arriendo", cat: "Vivienda", amount: "−$950.000", tone: "text-volu-rose" },
];

function ChartSvg({ gradId, h = 100 }) {
  return (
    <svg
      viewBox={`0 0 400 ${h}`}
      className="w-full h-full"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f766e" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M0 ${h * 0.65} C 50 ${h * 0.58}, 90 ${h * 0.46}, 130 ${h * 0.42} C 180 ${h * 0.35}, 220 ${h * 0.48}, 260 ${h * 0.33} C 300 ${h * 0.2}, 340 ${h * 0.23}, 400 ${h * 0.15} L 400 ${h} L 0 ${h} Z`}
        fill={`url(#${gradId})`}
      />
      <path
        d={`M0 ${h * 0.65} C 50 ${h * 0.58}, 90 ${h * 0.46}, 130 ${h * 0.42} C 180 ${h * 0.35}, 220 ${h * 0.48}, 260 ${h * 0.33} C 300 ${h * 0.2}, 340 ${h * 0.23}, 400 ${h * 0.15}`}
        fill="none"
        stroke="#0f766e"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d={`M0 ${h * 0.79} C 60 ${h * 0.77}, 110 ${h * 0.73}, 160 ${h * 0.68} C 220 ${h * 0.62}, 280 ${h * 0.75}, 340 ${h * 0.65} C 370 ${h * 0.6}, 390 ${h * 0.58}, 400 ${h * 0.57}`}
        fill="none"
        stroke="#b91c4a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
    </svg>
  );
}

/** App UI shared by laptop screen and phone screen */
function DashboardUI({ variant }) {
  const isPhone = variant === "phone";

  if (isPhone) {
    return (
      <div className="h-full flex flex-col bg-[#eef1ef] text-volu-ink">
        <div className="flex items-center justify-between px-3 pt-1 pb-2">
          <div>
            <p className="text-[9px] text-volu-ink/55">julio 2026</p>
            <p className="font-display text-[15px] font-semibold leading-tight">
              Resumen
            </p>
          </div>
          <span className="text-[9px] font-bold text-volu-emerald bg-volu-emerald-soft px-1.5 py-0.5 rounded">
            COP
          </span>
        </div>

        <div className="px-2.5 grid grid-cols-2 gap-1.5 mb-2">
          {KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-volu-border rounded-lg px-2 py-1.5"
            >
              <p className="text-[8px] font-semibold text-volu-ink/55">
                {kpi.label}
              </p>
              <p
                className={`font-display text-[11px] font-semibold tabular-nums leading-tight ${kpi.tone}`}
              >
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mx-2.5 mb-2 bg-white border border-volu-border rounded-lg p-2 h-[72px]">
          <p className="text-[9px] font-semibold mb-1">Ingresos vs Gastos</p>
          <div className="h-[44px]">
            <ChartSvg gradId="gradPhone" h={100} />
          </div>
        </div>

        <div className="mx-2.5 mb-2 bg-white border border-volu-border rounded-lg px-2 py-1.5 flex-1 min-h-0">
          <p className="text-[9px] font-semibold mb-1">Movimientos</p>
          {TXS.map((row) => (
            <div
              key={row.name}
              className="flex justify-between items-center py-1 border-t border-volu-border first:border-0"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold truncate">{row.name}</p>
                <p className="text-[8px] text-volu-ink/50">{row.cat}</p>
              </div>
              <p className={`font-mono text-[9px] font-semibold ${row.tone}`}>
                {row.amount}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-auto border-t border-volu-border bg-white px-1 py-1.5 flex items-center justify-around text-[8px] font-medium text-volu-ink/50">
          <span className="text-volu-emerald">Home</span>
          <span>Cats</span>
          <span className="w-7 h-7 -mt-3.5 rounded-full bg-volu-emerald text-white flex items-center justify-center text-sm font-semibold shadow">
            +
          </span>
          <span>Metas</span>
          <span>Más</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex bg-[#eef1ef] text-volu-ink overflow-hidden">
      <aside className="w-[22%] max-w-[140px] shrink-0 flex flex-col border-r border-volu-border bg-white p-2.5">
        <div className="flex items-center gap-1.5 mb-3 px-0.5">
          <img src="/logo.svg" alt="Volu" className="w-5 h-5 rounded" />
          <span className="font-display font-semibold text-xs">Volu.</span>
        </div>
        <nav className="flex flex-col gap-0.5 text-[11px] flex-1">
          {["Dashboard", "Categorías", "Presupuestos", "Metas"].map(
            (label, i) => (
              <span
                key={label}
                className={`px-2 py-1.5 rounded-lg font-medium ${
                  i === 0
                    ? "bg-volu-emerald-soft text-volu-emerald"
                    : "text-volu-ink/50"
                }`}
              >
                {label}
              </span>
            ),
          )}
        </nav>
        <span className="inline-flex justify-center bg-volu-emerald text-white text-[11px] font-semibold py-1.5 rounded-lg">
          + Nuevo
        </span>
      </aside>

      <div className="flex-1 min-w-0 p-2.5 sm:p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <p className="font-display text-sm font-semibold shrink-0">
              Resumen
            </p>
            <div className="hidden sm:flex gap-0.5 p-0.5 bg-white border border-volu-border rounded-md">
              {["Resumen", "Ingresos", "Gastos"].map((tab, i) => (
                <span
                  key={tab}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                    i === 0 ? "bg-volu-emerald text-white" : "text-volu-ink/45"
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <span className="px-1.5 py-0.5 rounded bg-white border border-volu-border font-mono text-[9px] text-volu-ink/60">
              jul 2026
            </span>
            <span className="px-1.5 py-0.5 rounded bg-white border border-volu-border text-[9px] font-bold text-volu-emerald">
              COP
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-volu-border rounded-lg px-1.5 sm:px-2 py-1.5 min-w-0 overflow-hidden"
            >
              <p className="text-[8px] font-semibold text-volu-ink/50 mb-0.5 truncate">
                {kpi.label}
              </p>
              <p
                className={`font-display text-[11px] sm:text-xs font-semibold tabular-nums leading-tight truncate ${kpi.tone}`}
              >
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-5 gap-1.5 flex-1 min-h-0">
          <div className="col-span-3 bg-white border border-volu-border rounded-lg p-2 flex flex-col min-h-0">
            <p className="text-[10px] font-semibold mb-1">Ingresos vs Gastos</p>
            <div className="flex-1 min-h-[70px]">
              <ChartSvg gradId="gradDesktop" h={100} />
            </div>
          </div>
          <div className="col-span-2 bg-white border border-volu-border rounded-lg p-2 flex flex-col min-h-0">
            <p className="text-[10px] font-semibold mb-1">Últimas</p>
            <div className="flex-1 overflow-hidden">
              {TXS.map((row) => (
                <div
                  key={row.name}
                  className="flex justify-between gap-1 py-1 border-t border-volu-border first:border-0"
                >
                  <p className="text-[10px] font-semibold truncate">
                    {row.name}
                  </p>
                  <p
                    className={`font-mono text-[9px] font-semibold shrink-0 ${row.tone}`}
                  >
                    {row.amount}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LaptopFrame({ className = "" }) {
  return (
    <div className={`w-full ${className}`}>
      {/* Screen + lid */}
      <div className="relative mx-auto w-full rounded-t-xl bg-[#2a2f2c] p-[10px] sm:p-3 shadow-[0_20px_50px_rgba(28,43,36,0.22)]">
        {/* Camera */}
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#1a1e1c] ring-1 ring-white/10" />
        <div className="aspect-[16/10] rounded-md overflow-hidden bg-white ring-1 ring-black/20">
          <DashboardUI variant="desktop" />
        </div>
      </div>
      {/* Hinge */}
      <div className="h-2 sm:h-2.5 bg-gradient-to-b from-[#3a403c] to-[#2a2f2c] rounded-b-sm mx-[8%] relative">
        <div className="absolute inset-x-[28%] top-0 h-full bg-[#222826]/40" />
      </div>
      {/* Base / keyboard deck */}
      <div className="mx-auto w-full h-3 sm:h-3.5 rounded-b-xl bg-gradient-to-b from-[#3d4440] to-[#2e3330] shadow-[0_8px_16px_rgba(28,43,36,0.18)]">
        <div className="mx-auto w-[16%] h-1 mt-1 rounded-full bg-[#1a1e1c]/50" />
      </div>
    </div>
  );
}

function PhoneFrame({ className = "", size = "md" }) {
  // Real-ish phone ratio ~9:19.5
  const widths = {
    sm: "w-[168px]",
    md: "w-[220px] sm:w-[240px]",
    lg: "w-[260px] sm:w-[280px]",
  };

  return (
    <div className={`${widths[size]} ${className}`}>
      <div className="relative rounded-[2rem] bg-[#1c221f] p-[9px] shadow-[0_22px_48px_rgba(28,43,36,0.28)] ring-1 ring-black/30">
        {/* Side buttons suggestion */}
        <div className="absolute -left-[2px] top-[18%] w-[2px] h-8 rounded-l bg-[#0f1210]" />
        <div className="absolute -left-[2px] top-[28%] w-[2px] h-12 rounded-l bg-[#0f1210]" />
        <div className="absolute -right-[2px] top-[24%] w-[2px] h-16 rounded-r bg-[#0f1210]" />

        <div className="relative aspect-[9/19.5] rounded-[1.45rem] overflow-hidden bg-[#eef1ef]">
          {/* Status bar */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-2 text-[9px] font-semibold text-volu-ink/80">
            <span>9:41</span>
            <span className="absolute left-1/2 -translate-x-1/2 top-1.5 w-16 h-4 rounded-full bg-[#1c221f]" />
            <span className="flex items-center gap-0.5 text-[8px]">
              <span className="opacity-70">▌▌▌</span>
              <span className="w-4 h-2 rounded-[2px] border border-volu-ink/50 relative">
                <span className="absolute inset-0.5 right-0.5 bg-volu-ink/70 rounded-[1px]" />
              </span>
            </span>
          </div>

          <div className="h-full pt-7 pb-0">
            <DashboardUI variant="phone" />
          </div>
        </div>
      </div>
    </div>
  );
}

export { LaptopFrame, PhoneFrame };

export default function LandingProductShowcase() {
  const [device, setDevice] = useState("both");

  return (
    <section
      id="producto"
      className="relative border-y border-volu-border overflow-hidden"
      aria-label="Vista previa del producto en varios dispositivos"
    >
      <SectionAtmosphere variant="slate" />
      <div className="landing-shell">
        <header className="landing-header">
          <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-3">
            El producto
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-3 leading-tight text-volu-ink">
            Tu mes, claro en escritorio y en el teléfono
          </h2>
          <p className="text-volu-ink/70 text-base leading-relaxed">
            Misma información, distinta forma de usarla: en pantalla grande para
            decidir; en el móvil para registrar cuando pasa el gasto.
          </p>
        </header>

        <div className="mb-6">
          <div className="inline-flex p-1 rounded-2xl bg-white border border-volu-border shadow-sm">
            {[
              { id: "desktop", label: "Escritorio", Icon: Monitor },
              { id: "mobile", label: "Teléfono", Icon: Smartphone },
              { id: "both", label: "Ambos", Icon: null },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                  device === id
                    ? "bg-volu-emerald text-white"
                    : "text-volu-ink/60 hover:text-volu-ink"
                }`}
              >
                {Icon ? <Icon className="w-4 h-4" /> : null}
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-volu-paper/90 border border-volu-border p-5 sm:p-6 md:p-8 shadow-[0_12px_40px_rgba(28,43,36,0.1)]">
          {device === "desktop" && (
            <div className="animate-fade-in space-y-5">
              <LaptopFrame />
              <p className="text-sm text-volu-ink/75 leading-relaxed max-w-lg mx-auto text-center">
                Sidebar, KPIs y gráficos para decidir con el mes completo a la
                vista.
              </p>
            </div>
          )}

          {device === "mobile" && (
            <div className="animate-fade-in flex flex-col items-center gap-6">
              <PhoneFrame size="lg" />
              <p className="text-sm text-volu-ink/75 leading-relaxed max-w-sm text-center">
                <span className="block font-semibold text-volu-ink mb-1">
                  En el teléfono
                </span>
                PWA ligera: consulta el balance y registra un gasto en el
                momento, sin abrir la hoja.
              </p>
            </div>
          )}

          {device === "both" && (
            <div className="animate-fade-in space-y-8">
              <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-end lg:justify-center lg:gap-8">
                <div className="w-full max-w-3xl">
                  <LaptopFrame />
                </div>
                <PhoneFrame size="md" className="drop-shadow-xl shrink-0" />
              </div>

              <div className="pt-6 border-t border-volu-ink/10 grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto text-center sm:text-left">
                <div>
                  <p className="text-sm font-semibold text-volu-ink mb-1">
                    En escritorio
                  </p>
                  <p className="text-sm text-volu-ink/70 leading-relaxed">
                    Pantalla ancha para ver el mes completo y decidir.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-volu-ink mb-1">
                    En el teléfono
                  </p>
                  <p className="text-sm text-volu-ink/70 leading-relaxed">
                    El mismo Volu en el bolsillo, listo cuando pasa el gasto.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
