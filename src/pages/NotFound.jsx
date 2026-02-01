import { Link } from "react-router-dom";
import { Home, MoveLeft } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Fondo Ambiental (Coherencia Visual) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-emerald-500/[0.03] rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 text-center space-y-8 animate-fade-in-up">
        {/* El "404" Gigante */}
        <h1 className="text-[120px] md:text-[180px] font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-zinc-200 to-zinc-900 select-none opacity-80">
          404
        </h1>

        <div className="space-y-3 -mt-4">
          <div className="inline-block px-4 py-1.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-400 text-xs font-mono tracking-widest uppercase">
            Error de navegación
          </div>
          <h2 className="text-2xl md:text-3xl font-medium text-white">
            Ruta desconocida
          </h2>
          <p className="text-zinc-500 max-w-xs mx-auto">
            Lo sentimos, no pudimos encontrar la página que estás buscando.
          </p>
        </div>

        {/* Botones de Acción */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Link
            to="/dashboard"
            className="px-8 py-3 bg-white text-black rounded-full font-bold text-sm hover:scale-105 transition flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.1)] group"
          >
            <Home className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />{" "}
            Ir al Dashboard
          </Link>

          <button
            onClick={() => window.history.back()}
            className="px-8 py-3 rounded-full font-medium text-sm text-zinc-400 hover:text-white border border-white/5 hover:bg-white/5 transition flex items-center gap-2"
          >
            <MoveLeft className="w-4 h-4" /> Regresar
          </button>
        </div>
      </div>

      {/* Footer pequeño */}
      <div className="absolute bottom-8 text-[10px] text-zinc-700 font-mono">
        Volu. Financial Intelligence
      </div>
    </div>
  );
};

export default NotFound;
