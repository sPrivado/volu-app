import { Link, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Camera,
  RefreshCw,
  Check,
  X,
  Menu,
  Play,
} from "lucide-react";
import Button from "../components/ui/Button";
import ParticlesBackground from "../components/ParticlesBackground";
import LandingProductShowcase from "../components/LandingProductShowcase";
import SectionAtmosphere from "../components/SectionAtmosphere";
import JsonLd, {
  organizationSchema,
  softwareApplicationSchema,
} from "../components/JsonLd";
import { captureUtmFromUrl } from "../lib/utm";

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    (({ "@context": _c, ...rest }) => rest)(organizationSchema()),
    (({ "@context": _c, ...rest }) => rest)(softwareApplicationSchema()),
  ],
};

const NAV_LINKS = [
  { href: "#comparar", label: "Por qué Volu" },
  { href: "#producto", label: "Producto" },
  { href: "#funciones", label: "Cómo funciona" },
  { href: "#precios", label: "Precios" },
];

const COMPARE_ROWS = [
  {
    situation: "Registrar un gasto",
    sheet: "Abrir archivo, buscar hoja, no romper fórmulas",
    volu: "Abrir app y listo en segundos",
  },
  {
    situation: "El ticket del almuerzo",
    sheet: "Casi nunca llega a la hoja",
    volu: "Foto del recibo → monto y categoría",
  },
  {
    situation: "Sueldo, arriendo, suscripciones",
    sheet: "Copiar filas o armar macros",
    volu: "Recurrentes que se registran solos",
  },
  {
    situation: "Ver el mes completo",
    sheet: "Armar el dashboard otra vez",
    volu: "Dashboard listo cada mes",
  },
  {
    situation: "Usarlo en el teléfono",
    sheet: "Incómodo o en otro dispositivo",
    volu: "Misma app en web y PWA",
  },
];

const STORIES = [
  {
    num: "01",
    icon: BarChart3,
    title: "Claridad del mes",
    body: "Ingresos, gastos, balance y tendencia en una sola pantalla. El resumen ya está armado: tú solo miras y decides.",
  },
  {
    num: "02",
    icon: Camera,
    title: "Del ticket al movimiento",
    body: "Fotografía el recibo. Volu propone monto, fecha y categoría. Confirmas y queda registrado — sin teclear fila por fila.",
  },
  {
    num: "03",
    icon: RefreshCw,
    title: "El mes se mantiene solo",
    body: "Sueldo, arriendo y suscripciones recurrentes; presupuestos y metas que siguen el avance. Cuando necesites el archivo, exportas CSV.",
  },
];

const BENEFITS = [
  {
    title: "Menos pelea con la hoja",
    body: "Deja de pelearte con fórmulas. Registra y entiende tu mes en minutos.",
  },
  {
    title: "Decisiones con números reales",
    body: "Balance, ahorro y distribución de gastos siempre al día.",
  },
  {
    title: "Empezar toma poco",
    body: "Crea cuenta, añade categorías y registra tu primer movimiento.",
  },
];

const Landing = () => {
  const { user, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    captureUtmFromUrl();
  }, []);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-volu-paper text-volu-ink">
      <JsonLd id="volu-home-jsonld" data={HOME_JSON_LD} />
      <ParticlesBackground />

      <nav className="absolute top-0 left-0 right-0 z-20">
        <div className="w-full max-w-6xl mx-auto px-6 py-4 flex justify-between items-center gap-3">
        <a
          href="#inicio"
          className="font-display text-2xl font-semibold tracking-tight flex items-center gap-3"
        >
          <img src="/logo.svg" alt="Volu" className="w-9 h-9 rounded-xl" />
          Volu.
        </a>
        <div className="hidden sm:flex items-center gap-4 md:gap-8 text-sm font-medium text-volu-muted">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`hover:text-volu-ink transition ${l.href === "#funciones" ? "hidden md:inline" : ""}`}
            >
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex gap-2 sm:gap-3 items-center">
          <button
            type="button"
            className="sm:hidden inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl text-volu-muted hover:text-volu-ink hover:bg-white/50"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link
            to="/login"
            className="inline-flex items-center justify-center min-h-11 px-3 sm:px-4 text-sm font-medium text-volu-muted hover:text-volu-ink transition rounded-xl"
          >
            Iniciar sesión
          </Link>
          <Link to="/login?mode=register">
            <Button size="sm" className="group !min-h-11 !px-4 !py-2.5 !text-sm">
              Crear cuenta
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </Link>
        </div>
        </div>
        {menuOpen ? (
          <div className="sm:hidden border-t border-volu-border/60 bg-volu-paper/95 backdrop-blur-md px-6 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="min-h-11 flex items-center text-sm font-medium text-volu-ink"
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </a>
            ))}
          </div>
        ) : null}
      </nav>

      <main className="flex-1 flex flex-col relative z-10 w-full">
        {/* Hero — primera impresión */}
        <section
          id="inicio"
          className="relative w-full min-h-svh flex flex-col justify-center overflow-hidden"
        >
          <div className="absolute inset-0 pointer-events-none" aria-hidden>
            {/* Campo de color más denso */}
            <div className="absolute inset-0 bg-[#dce6e1]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_-10%,rgba(15,118,110,0.28),transparent_55%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_0%_100%,rgba(15,118,110,0.18),transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_100%_80%,rgba(15,118,110,0.16),transparent_48%)]" />

            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[min(100vw,900px)] h-[min(55vw,480px)] rounded-full bg-volu-emerald/25 blur-[100px] animate-hero-orb" />
            <div className="absolute bottom-[-10%] -left-32 w-[420px] h-[420px] rounded-full bg-volu-emerald/20 blur-[90px] animate-hero-orb-alt" />
            <div className="absolute top-[30%] -right-28 w-[380px] h-[380px] rounded-full bg-[#0f766e]/18 blur-[100px] animate-hero-orb" />

            {/* Sheen diagonal */}
            <div className="absolute inset-y-0 left-1/2 w-[55%] max-w-xl bg-gradient-to-r from-transparent via-white/25 to-transparent blur-2xl animate-hero-sheen" />

            <div
              className="absolute inset-0 opacity-[0.45]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(15,118,110,0.14) 1.1px, transparent 1.1px)",
                backgroundSize: "26px 26px",
                maskImage:
                  "radial-gradient(ellipse 75% 65% at 50% 35%, black, transparent)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 75% 65% at 50% 35%, black, transparent)",
              }}
            />
          </div>

          <div className="landing-shell flex flex-col justify-center pt-24 md:pt-28 pb-16 md:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-10 items-center w-full">
              <div className="text-center lg:text-left">
                <h1 className="font-display font-semibold tracking-tight mb-6">
                  <span className="block text-[clamp(3.5rem,10vw,5.75rem)] leading-[0.95] text-volu-ink mb-5 animate-hero-brand">
                    Volu.
                  </span>
                  <span className="block space-y-2 md:space-y-3">
                    <span
                      className="block text-lg md:text-2xl text-volu-ink/55 font-medium tracking-tight animate-hero-line"
                      style={{ animationDelay: "0.15s" }}
                    >
                      La hoja de cálculo es potente
                    </span>
                    <span
                      className="block text-xl sm:text-2xl md:text-4xl text-volu-emerald leading-tight text-balance animate-hero-line"
                      style={{ animationDelay: "0.28s" }}
                    >
                      Volu hace que la uses todos los días
                    </span>
                  </span>
                </h1>

                <p
                  className="text-base md:text-lg text-volu-ink/65 max-w-md mx-auto lg:mx-0 mb-9 leading-relaxed animate-hero-line"
                  style={{ animationDelay: "0.4s" }}
                >
                  Dejar de registrar es demasiado fácil. Volu baja esa fricción:
                  recibo, gasto y mes claro — sin abrir el archivo.
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start animate-hero-line"
                  style={{ animationDelay: "0.52s" }}
                >
                  <Link to="/login?mode=register">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto group !px-7 !py-3.5 text-base shadow-lg shadow-volu-emerald/25"
                    >
                      Crear cuenta gratis
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Button>
                  </Link>
                  <a
                    href="#producto"
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-11 px-5 text-sm font-medium text-volu-ink/70 hover:text-volu-emerald transition"
                  >
                    <Play className="w-4 h-4 opacity-70" /> Ver cómo funciona
                  </a>
                </div>
              </div>

              {/* Ancla visual — centrada en móvil, alineada en desktop */}
              <div className="relative z-10 animate-hero-visual lg:pl-2 text-center lg:text-left">
                <div className="relative mx-auto lg:mx-0 max-w-sm px-2 md:px-4 py-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-volu-emerald mb-3">
                    Tu mes · ahora
                  </p>
                  <p className="font-display text-[clamp(2.75rem,6vw,4.25rem)] font-semibold tracking-tight text-volu-ink tabular-nums leading-none mb-2">
                    $2.165.500
                  </p>
                  <p className="text-sm text-volu-emerald font-semibold mb-7">
                    Balance claro · sin armar el resumen
                  </p>
                  <svg
                    viewBox="0 0 320 88"
                    className="w-full h-24 mb-6"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <defs>
                      <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="#0f766e"
                          stopOpacity="0.35"
                        />
                        <stop
                          offset="70%"
                          stopColor="#0f766e"
                          stopOpacity="0.12"
                        />
                        <stop
                          offset="100%"
                          stopColor="#0f766e"
                          stopOpacity="0.04"
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 70 C 40 68, 70 50, 110 46 C 160 40, 190 58, 230 32 C 260 16, 290 20, 320 12 L 320 88 L 0 88 Z"
                      fill="url(#heroArea)"
                    />
                    <path
                      d="M0 70 C 40 68, 70 50, 110 46 C 160 40, 190 58, 230 32 C 260 16, 290 20, 320 12"
                      fill="none"
                      stroke="#0f766e"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      className="animate-draw-trend"
                    />
                  </svg>
                  <div className="flex gap-10 text-sm justify-center lg:justify-start">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-volu-ink/45 mb-0.5">
                        Ingresos
                      </p>
                      <p className="font-mono font-semibold text-volu-emerald text-base">
                        +$3.2M
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-volu-ink/45 mb-0.5">
                        Gastos
                      </p>
                      <p className="font-mono font-semibold text-volu-rose text-base">
                        −$1.0M
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hoja de cálculo vs Volu — comparación honesta */}
        <section
          id="comparar"
          className="relative w-full border-t border-volu-border overflow-hidden"
        >
          <SectionAtmosphere variant="sage" />
          <div className="landing-shell">
            <header className="landing-header">
              <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-3">
                Hoja de cálculo vs Volu
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-4 space-y-1">
                <span className="block text-volu-muted">
                  La hoja es el taller
                </span>
                <span className="block text-volu-ink">Volu es el hábito</span>
              </h2>
              <p className="text-volu-ink/70 leading-relaxed">
                Una plantilla buena ya tiene presupuestos, categorías y gráficos.
                No competimos ahí. Volu existe para que registrar sea más barato
                que olvidar.
              </p>
            </header>

            {/* Comparación: tarjetas check/x en todos los viewports */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {COMPARE_ROWS.map((row) => (
                <div
                  key={row.situation}
                  className="rounded-2xl border border-volu-border bg-volu-surface overflow-hidden"
                >
                  <p className="px-4 py-3 text-sm font-semibold text-volu-ink border-b border-volu-border bg-volu-paper/50">
                    {row.situation}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-volu-border">
                    <div className="p-4 flex gap-2.5">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-volu-border/80 text-volu-muted flex items-center justify-center shrink-0">
                        <X className="w-3 h-3" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-volu-muted mb-1">
                          La hoja
                        </p>
                        <p className="text-sm text-volu-ink/65 leading-snug">
                          {row.sheet}
                        </p>
                      </div>
                    </div>
                    <div className="p-4 flex gap-2.5 bg-volu-emerald-soft/30">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-volu-emerald text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-volu-emerald mb-1">
                          Volu
                        </p>
                        <p className="text-sm text-volu-ink font-medium leading-snug">
                          {row.volu}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-10 md:mt-12 text-sm text-volu-ink/65 max-w-2xl leading-relaxed">
              Cuando necesites el archivo, exportas CSV. El resto del mes no
              abres la hoja.
            </p>
          </div>
        </section>

        <LandingProductShowcase />

        {/* Tres historias — no feature dump */}
        <section
          id="funciones"
          className="relative w-full border-t border-volu-border/60 overflow-hidden"
        >
          <SectionAtmosphere variant="stripe" />
          <div className="landing-shell">
            <header className="landing-header">
              <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-3">
                Cómo funciona
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-3">
                Tres cosas que la hoja no hace sola
              </h2>
              <p className="text-volu-ink/70 leading-relaxed">
                No es una lista de funciones. Es el hábito: ver, registrar y
                mantener el mes sin pelearte con el archivo.
              </p>
            </header>

            <div className="relative">
              <div
                className="hidden md:block absolute left-[1.35rem] top-4 bottom-4 w-px bg-volu-emerald/25"
                aria-hidden
              />
              <div className="space-y-6 md:space-y-8">
                {STORIES.map(({ num, icon: StoryIcon, title, body }) => (
                  <article
                    key={title}
                    className="relative grid grid-cols-1 md:grid-cols-[3.25rem_minmax(0,1fr)] gap-4 md:gap-6 items-start"
                  >
                    <div className="relative z-10 flex md:justify-start">
                      <span className="w-11 h-11 rounded-full bg-volu-emerald text-white flex items-center justify-center shadow-md shadow-volu-emerald/25">
                        <StoryIcon className="w-5 h-5" aria-hidden />
                      </span>
                    </div>
                    <div className="rounded-2xl border border-volu-border bg-volu-surface px-5 py-5 md:px-7 md:py-6">
                      <p className="font-mono text-xs font-semibold text-volu-emerald mb-1.5">
                        {num}
                      </p>
                      <h3 className="font-display text-xl md:text-2xl font-semibold tracking-tight mb-2">
                        {title}
                      </h3>
                      <p className="text-volu-ink/70 leading-relaxed">
                        {body}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Benefits — denso, sin métricas inventadas */}
        <section className="relative w-full border-t border-volu-border/60 overflow-hidden bg-volu-ink">
          <div className="landing-shell !py-14 md:!py-16">
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-16 items-start">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-3">
                  Finanzas sin esfuerzo
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-4 text-volu-paper">
                  De la hoja de cálculo a decisiones en minutos
                </h2>
                <p className="text-volu-paper/90 leading-relaxed">
                  Volu reemplaza el caos de anotar gastos a mano con un flujo
                  simple: registra, categoriza y entiende tu mes.
                </p>
              </div>
              <ul className="space-y-5">
                {BENEFITS.map((b) => (
                  <li key={b.title} className="flex gap-3">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-volu-emerald/25 text-volu-emerald flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                    <div>
                      <p className="font-semibold mb-0.5 text-volu-paper">
                        {b.title}
                      </p>
                      <p className="text-sm text-volu-paper/85">{b.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="precios"
          className="relative w-full border-t border-volu-border/60 overflow-hidden"
        >
          <SectionAtmosphere variant="mint" />
          <div className="landing-shell !py-14 md:!py-20">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,24rem)] gap-10 lg:gap-14 items-start">
              <header>
                <p className="text-xs font-bold uppercase tracking-widest text-volu-emerald mb-3">
                  Precios
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-3">
                  Gratis para ordenar tu dinero
                </h2>
                <p className="text-volu-ink/65 max-w-md leading-relaxed">
                  Todo lo que hay hoy en Volu, sin tarjeta. Crea cuenta y
                  registra tu primer movimiento en minutos.
                </p>
              </header>

              <div className="rounded-2xl border-2 border-volu-emerald bg-volu-surface p-6 md:p-7 shadow-[var(--volu-shadow)]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <p className="text-sm font-semibold text-volu-emerald">
                    Volu Personal
                  </p>
                  <p className="font-display text-4xl font-semibold tracking-tight">
                    $0
                  </p>
                </div>
                <p className="text-sm text-volu-muted mb-5">
                  Empieza hoy. Sin tarjeta.
                </p>
                <ul className="space-y-2.5 text-sm text-volu-ink/75 mb-7">
                  {[
                    "Dashboard de ingresos, gastos y balance",
                    "Categorías, presupuestos y metas",
                    "Recibos con IA y recurrentes",
                    "CSV y PWA en el teléfono",
                  ].map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="w-4 h-4 text-volu-emerald shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/login?mode=register" className="block">
                  <Button size="lg" className="w-full group">
                    Crear cuenta gratis
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-volu-border bg-volu-surface">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between gap-4">
          <div className="font-display text-lg font-semibold flex items-center gap-2">
            <img src="/logo.svg" alt="Volu" className="w-7 h-7 rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-volu-muted">
            <a href="#producto" className="hover:text-volu-ink">
              Producto
            </a>
            <a href="#precios" className="hover:text-volu-ink">
              Precios
            </a>
            <Link to="/faq" className="hover:text-volu-ink">
              FAQ
            </Link>
            <Link to="/beta" className="hover:text-volu-ink">
              Beta
            </Link>
            <Link to="/privacy" className="hover:text-volu-ink">
              Privacidad
            </Link>
            <Link to="/terms" className="hover:text-volu-ink">
              Términos
            </Link>
            <Link to="/login" className="hover:text-volu-ink">
              Entrar
            </Link>
          </div>
        </div>
        <div className="border-t border-volu-border py-3 text-center text-xs text-volu-muted">
          © {new Date().getFullYear()} Volu. · Exporta CSV del mes cuando
          necesites el archivo.
        </div>
      </footer>
    </div>
  );
};

export default Landing;
