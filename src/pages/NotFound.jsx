import { Link } from "react-router-dom";
import { Home, MoveLeft } from "lucide-react";
import Button from "../components/ui/Button";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-volu-paper text-volu-ink flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="relative z-10 text-center space-y-8 animate-fade-in-up">
        <h1 className="text-[120px] md:text-[180px] font-display font-bold leading-none tracking-tighter text-volu-emerald/20 select-none">
          404
        </h1>

        <div className="space-y-3 -mt-4">
          <div className="inline-block px-4 py-1.5 rounded-full border border-rose-200 bg-rose-50 text-volu-rose text-xs font-mono tracking-widest uppercase">
            Error de navegación
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-volu-ink">
            Ruta desconocida
          </h2>
          <p className="text-volu-muted max-w-xs mx-auto">
            Lo sentimos, no pudimos encontrar la página que estás buscando.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Link to="/dashboard">
            <Button size="lg">
              <Home className="w-4 h-4" /> Ir al Dashboard
            </Button>
          </Link>

          <Button
            variant="secondary"
            size="lg"
            onClick={() => window.history.back()}
          >
            <MoveLeft className="w-4 h-4" /> Regresar
          </Button>
        </div>
      </div>

      <div className="absolute bottom-8 text-[10px] text-volu-muted font-mono">
        Volu. Financial Intelligence
      </div>
    </div>
  );
};

export default NotFound;
