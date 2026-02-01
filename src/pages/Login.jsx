import { useState } from "react";
import { supabase } from "../services/supabase";
// Importamos los tipos de persistencia
import {
  browserLocalPersistence,
  browserSessionPersistence,
} from "@supabase/supabase-js";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckSquare, // Icono para el checkbox activado
  Square, // Icono para el checkbox desactivado
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();

  // Estados del formulario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Estado para Recordar Usuario (Por defecto true)
  const [rememberMe, setRememberMe] = useState(true);

  // Estados de interfaz
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        // --- REGISTRO ---
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              first_name: firstName,
              last_name: lastName,
            },
          },
        });

        if (error) throw error;

        if (data.user && !data.session) {
          setNeedsVerification(true);
        } else if (data.session) {
          navigate("/dashboard");
        }
      } else {
        // --- LOGIN CON PERSISTENCIA DINÁMICA ---

        // Configurar persistencia según el checkbox
        const persistenceMode = rememberMe
          ? browserLocalPersistence // 30 días (LocalStorage)
          : browserSessionPersistence; // Solo esta sesión (SessionStorage)

        await supabase.auth.setPersistence(persistenceMode);

        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate("/dashboard");
      }
    } catch (error) {
      let msg = error.message;
      if (msg.includes("Email not confirmed"))
        msg = "Tu correo no ha sido confirmado aún. Revísalo.";
      if (msg.includes("Invalid login")) msg = "Credenciales incorrectas.";
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  // --- PANTALLA DE ÉXITO (VERIFICACIÓN) ---
  if (needsVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505] text-white p-4 font-sans relative overflow-hidden">
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-50%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] bg-white/2 rounded-full blur-[120px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>

        <div className="w-full max-w-md bg-[#0A0A0A] border border-white/10 p-8 rounded-3xl text-center relative z-10 shadow-2xl animate-fade-in-up">
          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
            <Mail className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-medium text-white mb-2">¡Casi listo!</h2>
          <p className="text-zinc-400 mb-6">
            Hemos enviado un enlace de confirmación a <br />{" "}
            <span className="text-white font-medium">{email}</span>.
          </p>
          <div className="bg-white/3 border border-white/5 p-4 rounded-xl text-sm text-zinc-500 mb-6">
            <p className="flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              Por seguridad, no podrás acceder a tu cuenta hasta que verifiques
              tu correo.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-zinc-200 transition"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  // --- PANTALLA NORMAL (LOGIN / REGISTRO) ---
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] text-white p-4 relative overflow-hidden font-sans selection:bg-white/20">
      {/* Fondo Ambiental */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-50%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] bg-white/2 rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Link
        to="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-zinc-500 hover:text-white transition text-sm font-medium z-20 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="hidden sm:inline">Volver al inicio</span>
      </Link>

      <div className="w-full max-w-100 relative z-10 animate-fade-in-up">
        <div className="text-center mb-10">
          {/* LOGO REAL */}
          <img
            src="/logo.svg"
            alt="Volu Logo"
            className="w-12 h-12 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          />
          <h2 className="text-2xl font-medium tracking-tight text-white mb-2">
            {isRegistering ? "Crear Cuenta" : "Acceder a Volu"}
          </h2>
          <p className="text-zinc-500 text-sm">
            {isRegistering
              ? "Gestiona tu patrimonio con seguridad."
              : "Ingresa tus credenciales."}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegistering && (
            <div className="grid grid-cols-2 gap-4 animate-fade-in-up">
              <div className="group">
                <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">
                  Nombre
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500 group-focus-within:text-white transition" />
                  <input
                    type="text"
                    required
                    className="w-full bg-white/3 border border-white/10 text-white pl-10 pr-4 py-3 rounded-xl focus:bg-white/5 focus:border-white/20 focus:ring-0 outline-none transition placeholder-zinc-600 text-sm"
                    placeholder="Alex"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
              </div>
              <div className="group">
                <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">
                  Apellido
                </label>
                <input
                  type="text"
                  required
                  className="w-full bg-white/3 border border-white/10 text-white px-4 py-3 rounded-xl focus:bg-white/5 focus:border-white/20 focus:ring-0 outline-none transition placeholder-zinc-600 text-sm"
                  placeholder="Morgan"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="group">
            <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500 group-focus-within:text-white transition" />
              <input
                type="email"
                required
                className="w-full bg-white/3 border border-white/10 text-white pl-10 pr-4 py-3 rounded-xl focus:bg-white/5 focus:border-white/20 focus:ring-0 outline-none transition placeholder-zinc-600 text-sm"
                placeholder="nombre@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="group">
            <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500 group-focus-within:text-white transition" />
              <input
                type="password"
                required
                className="w-full bg-white/3 border border-white/10 text-white pl-10 pr-4 py-3 rounded-xl focus:bg-white/5 focus:border-white/20 focus:ring-0 outline-none transition placeholder-zinc-600 text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* CHECKBOX "RECORDAR USUARIO" (Solo visible en Login) */}
          {!isRegistering && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setRememberMe(!rememberMe)}
                className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition group"
              >
                {rememberMe ? (
                  <CheckSquare className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Square className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                )}
                Recordar por 30 días
              </button>

              <a
                href="#"
                className="text-xs text-zinc-500 hover:text-white transition"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white hover:bg-zinc-200 text-black py-3.5 rounded-xl font-medium transition disabled:opacity-50 mt-6 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading
              ? "Procesando..."
              : isRegistering
                ? "Crear cuenta"
                : "Ingresar"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm border-t border-white/5 pt-6">
          <p className="text-zinc-500">
            {isRegistering ? "¿Ya tienes cuenta?" : "¿Primera vez aquí?"}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="ml-2 text-white font-medium hover:underline transition"
            >
              {isRegistering ? "Inicia Sesión" : "Regístrate gratis"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
