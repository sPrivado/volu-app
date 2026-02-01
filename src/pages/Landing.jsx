import { Link, Navigate } from "react-router-dom"; // <--- Importamos Navigate
import { useAuth } from "../context/AuthContext"; // <--- Importamos AuthContext
import {
  ArrowRight,
  BarChart3,
  Wallet,
  Globe,
  ArrowUpRight,
  Plus,
  Smartphone,
} from "lucide-react";

const Landing = () => {
  const { user, loading } = useAuth(); // <--- Verificamos sesión

  // SI YA HAY USUARIO, LO MANDAMOS AL DASHBOARD
  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-white font-sans selection:bg-white/20 overflow-x-hidden">
      {/* --- FONDO DE LUJO (SPOTLIGHT) --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-50%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] bg-white/3 rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      {/* --- NAVBAR --- */}
      <nav className="w-full max-w-7xl mx-auto p-8 flex justify-between items-center relative z-20">
        <div className="text-xl font-semibold tracking-tight flex items-center gap-3">
          {/* LOGO REAL */}
          <img src="/logo.svg" alt="Volu" className="w-8 h-8" />
          Volu.
        </div>
        <div className="flex gap-6 items-center">
          <Link
            to="/login"
            className="text-sm text-zinc-400 hover:text-white transition"
          >
            Log in
          </Link>
          <Link
            to="/login"
            className="group flex items-center gap-2 bg-white text-black px-5 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-200 transition"
          >
            Empezar
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <main className="flex-1 flex flex-col items-center pt-16 md:pt-32 px-4 relative z-10 w-full max-w-7xl mx-auto">
        <h1 className="text-5xl md:text-8xl font-medium text-center tracking-tight mb-8 leading-[1.05] text-white">
          Inteligencia financiera <br />
          para el día a día.
        </h1>

        <p className="text-lg md:text-xl text-zinc-400 text-center max-w-2xl mb-12 leading-relaxed font-light">
          Deja las hojas de cálculo en el pasado.{" "}
          <br className="hidden md:block" />
          Gestiona tu patrimonio con una interfaz diseñada para la claridad
          absoluta.
        </p>

        <div className="flex flex-col md:flex-row gap-4 mb-24 w-full md:w-auto">
          <Link
            to="/login"
            className="px-8 py-4 bg-white text-black hover:bg-zinc-200 rounded-full font-medium transition-all text-center flex items-center justify-center gap-2"
          >
            Crear cuenta
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <a
            href="#features"
            className="px-8 py-4 bg-transparent border border-white/20 hover:bg-white/5 text-white rounded-full font-medium transition-all text-center"
          >
            Cómo funciona
          </a>
        </div>

        {/* --- MOCKUP (REDISEÑADO EXACTO AL DASHBOARD) --- */}
        <div className="w-full max-w-6xl relative animate-fade-in-up delay-300 perspective-1000">
          <div className="relative bg-[#050505] border border-white/10 rounded-[32px] p-8 shadow-2xl transform rotate-x-12 overflow-hidden ring-1 ring-white/5">
            {/* Header Falso: Hola Usuario + Botón Nuevo */}
            <div className="flex justify-between items-end mb-8">
              <div className="space-y-3">
                <h2 className="text-4xl font-medium text-white tracking-tight">
                  Hola, Usuario
                </h2>
                <div className="flex gap-2">
                  <div className="h-8 w-32 bg-[#0A0A0A] border border-white/10 rounded-xl"></div>
                  <div className="h-8 w-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl"></div>
                </div>
              </div>
              <div className="px-6 py-3 bg-white text-black rounded-full font-bold text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                <Plus className="w-4 h-4" /> Nuevo Movimiento
              </div>
            </div>

            {/* Grid Principal (Layout 1/3 + 2/3) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Columna Izquierda: Métricas */}
              <div className="col-span-1 flex flex-col gap-6">
                {/* Tarjeta Patrimonio (Grande) */}
                <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-[32px] h-40 flex flex-col justify-center relative overflow-hidden">
                  {/* Brillo sutil */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 blur-2xl rounded-full"></div>
                  <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-2">
                    Patrimonio Neto
                  </div>
                  <div className="text-3xl font-mono text-white tracking-tight">
                    $ 1.500.000
                  </div>
                </div>

                {/* Tarjetas Pequeñas (Ingresos/Gastos) */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-[24px]">
                    <div className="text-emerald-400 mb-2">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-mono text-white">+1,5 M</div>
                  </div>
                  <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-[24px]">
                    <div className="text-rose-400 mb-2">
                      <ArrowUpRight className="w-5 h-5 rotate-90" />
                    </div>
                    <div className="text-sm font-mono text-white">-0</div>
                  </div>
                </div>
              </div>

              {/* Columna Derecha: Gráfico Tendencia (Estilo Exponencial) */}
              <div className="col-span-2 bg-[#0A0A0A]/50 border border-white/10 p-8 rounded-[32px] h-[300px] relative overflow-hidden flex flex-col">
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-white">
                    Tendencia Financiera
                  </h3>
                  <div className="text-xs text-zinc-600">
                    Valores expresados en COP
                  </div>
                </div>

                {/* Simulación SVG de Gráfico Exponencial */}
                <div className="flex-1 w-full relative flex items-end">
                  {/* Ejes falsos */}
                  <div className="absolute bottom-0 left-0 w-full h-[1px] bg-white/5"></div>
                  <div className="absolute bottom-0 left-0 w-[1px] h-full bg-white/5"></div>

                  <svg
                    viewBox="0 0 400 150"
                    className="w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="gradientChart"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#ffffff"
                          stopOpacity="0.2"
                        />
                        <stop
                          offset="100%"
                          stopColor="#ffffff"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    {/* Línea que empieza plana y sube al final (como tu imagen) */}
                    <path
                      d="M0 140 L 300 140 Q 350 140 380 20"
                      fill="none"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M0 140 L 300 140 Q 350 140 380 20 L 380 150 L 0 150 Z"
                      fill="url(#gradientChart)"
                      stroke="none"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Fila Inferior: Tabla y Distribución */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Tabla Movimientos (Ancho) */}
              <div className="col-span-2 bg-[#0A0A0A]/50 border border-white/10 p-6 rounded-[32px]">
                <div className="text-lg font-medium mb-4">Movimientos</div>
                {/* Fila Ejemplo */}
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                      <div className="w-4 h-5 bg-zinc-600 rounded-sm"></div>
                    </div>
                    <span className="text-sm font-medium">Salario</span>
                  </div>
                  <div className="text-emerald-400 font-mono font-bold text-sm">
                    + $ 1.500.000
                  </div>
                </div>
              </div>

              {/* Distribución (Angosto) */}
              <div className="col-span-1 bg-[#0A0A0A]/50 border border-white/10 p-6 rounded-[32px] flex flex-col items-center justify-center">
                <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">
                  Distribución
                </div>
                {/* Circle Placeholder */}
                <div className="w-24 h-24 rounded-full border-[6px] border-zinc-800 border-t-white"></div>
              </div>
            </div>

            {/* Overlay de Brillo para realismo */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050505]/50 pointer-events-none"></div>
          </div>
        </div>
      </main>

      {/* --- FEATURE SECTION --- */}
      <section
        id="features"
        className="py-32 px-4 relative z-10 w-full max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="group p-10 rounded-3xl border border-white/10 bg-white/2 hover:bg-white/4 transition duration-500">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition">
              <BarChart3 className="w-6 h-6 stroke-[1.5px]" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">
              Análisis Profundo
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              No solo registres gastos. Entiende tus hábitos de consumo con
              gráficos que te dicen la verdad sobre tu dinero.
            </p>
          </div>

          <div className="group p-10 rounded-3xl border border-white/10 bg-white/2 hover:bg-white/4 transition duration-500">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition">
              <Globe className="w-6 h-6 stroke-[1.5px]" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">
              Control Total
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              Tus datos te pertenecen. Expórtalos a CSV cuando quieras. Sin
              candados, sin letras pequeñas. Libertad financiera real.
            </p>
          </div>

          <div className="group p-10 rounded-3xl border border-white/10 bg-white/2 hover:bg-white/4 transition duration-500">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center text-white mb-6 group-hover:scale-105 transition">
              <Smartphone className="w-6 h-6 stroke-[1.5px]" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Ecosistema</h3>
            <p className="text-zinc-400 leading-relaxed">
              Una experiencia fluida en tu escritorio o en tu móvil. Diseñado
              para sentirse nativo en cualquier dispositivo.
            </p>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="py-12 border-t border-white/5 bg-[#050505] text-center relative z-10">
        <p className="text-zinc-600 text-sm font-medium">
          &copy; 2026 Volu Finance.
        </p>
      </footer>
    </div>
  );
};

export default Landing;
