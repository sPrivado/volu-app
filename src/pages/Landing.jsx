import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Button from "../components/ui/Button";

const Landing = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-volu-paper text-volu-ink overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[90vw] h-[50vw] max-w-5xl bg-volu-emerald/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[40vw] h-[40vw] bg-emerald-200/40 rounded-full blur-[80px]" />
      </div>

      <nav className="w-full max-w-6xl mx-auto px-6 py-6 flex justify-between items-center relative z-20 animate-fade-in">
        <div className="font-display text-2xl font-semibold tracking-tight flex items-center gap-3">
          <img src="/logo.svg" alt="Volu" className="w-9 h-9 rounded-xl" />
          Volu.
        </div>
        <div className="flex gap-4 items-center">
          <Link
            to="/login"
            className="text-sm font-medium text-volu-muted hover:text-volu-ink transition"
          >
            Log in
          </Link>
          <Link to="/login">
            <Button size="sm" className="group">
              Empezar
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col relative z-10 w-full">
        <section className="px-6 pt-10 md:pt-16 pb-8 max-w-6xl mx-auto w-full text-center">
          <p className="font-display text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-volu-ink mb-4 animate-stagger-1">
            Volu.
          </p>
          <h1 className="text-2xl md:text-4xl font-semibold tracking-tight text-volu-ink/90 mb-4 max-w-2xl mx-auto animate-stagger-2">
            Tu dinero, claro cada día.
          </h1>
          <p className="text-base md:text-lg text-volu-muted max-w-xl mx-auto mb-8 leading-relaxed animate-stagger-3">
            Registra gastos, escanea recibos con IA y sigue presupuestos sin
            hojas de cálculo.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center animate-stagger-3">
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto group">
                Crear cuenta
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Button>
            </Link>
            <a href="#producto">
              <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                Ver el producto
              </Button>
            </a>
          </div>
        </section>

        <section
          id="producto"
          className="w-full mt-4 md:mt-8 animate-mock-rise"
          aria-label="Vista previa del dashboard"
        >
          <div className="w-full bg-volu-ink text-volu-paper px-4 md:px-10 pt-10 md:pt-14 pb-0 overflow-hidden">
            <div className="max-w-5xl mx-auto">
              <div className="rounded-t-[28px] bg-volu-paper text-volu-ink border border-volu-border/20 border-b-0 shadow-[0_-20px_60px_rgba(0,0,0,0.25)] overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-volu-border bg-white/80">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-volu-emerald" />
                  <span className="ml-3 text-xs text-volu-muted font-medium">
                    Dashboard · Volu
                  </span>
                </div>
                <div className="p-6 md:p-10 bg-gradient-to-b from-white to-volu-paper">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                      <p className="text-sm text-volu-muted mb-1">
                        Hola, Ana
                      </p>
                      <p className="font-display text-4xl md:text-5xl font-semibold tracking-tight">
                        $ 2.480.000
                      </p>
                      <p className="text-sm text-volu-emerald font-semibold mt-1">
                        +12% este mes
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-2 bg-volu-emerald text-white px-5 py-3 rounded-full text-sm font-semibold">
                      + Nuevo movimiento
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="md:col-span-2 h-44 rounded-3xl bg-volu-emerald-soft/60 border border-volu-emerald/20 p-5 flex flex-col">
                      <p className="text-xs font-bold uppercase tracking-wider text-volu-muted mb-3">
                        Tendencia
                      </p>
                      <svg
                        viewBox="0 0 400 120"
                        className="w-full flex-1"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#059669" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 90 C 60 88, 100 70, 140 65 C 200 55, 240 80, 280 50 C 320 25, 360 30, 400 18 L 400 120 L 0 120 Z"
                          fill="url(#areaFill)"
                        />
                        <path
                          d="M0 90 C 60 88, 100 70, 140 65 C 200 55, 240 80, 280 50 C 320 25, 360 30, 400 18"
                          fill="none"
                          stroke="#059669"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="h-44 rounded-3xl bg-white border border-volu-border p-5 flex flex-col justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-volu-muted">
                        Este mes
                      </p>
                      <div>
                        <p className="text-sm text-volu-muted">Ingresos</p>
                        <p className="text-xl font-semibold text-volu-emerald">
                          +$3.2M
                        </p>
                        <p className="text-sm text-volu-muted mt-2">Gastos</p>
                        <p className="text-xl font-semibold text-volu-rose">
                          −$720K
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-3xl bg-white border border-volu-border p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-volu-emerald-soft text-volu-emerald flex items-center justify-center text-sm font-bold">
                        C
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Café oficina</p>
                        <p className="text-xs text-volu-muted">Hoy · Comida</p>
                      </div>
                    </div>
                    <p className="font-semibold text-volu-rose">−$18.500</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 py-8 text-center bg-volu-ink text-volu-paper/60 text-sm">
        © {new Date().getFullYear()} Volu.
      </footer>
    </div>
  );
};

export default Landing;
