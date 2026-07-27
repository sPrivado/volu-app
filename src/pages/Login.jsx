import { useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link, useSearchParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckSquare,
  Square,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

const REMEMBER_KEY = "volu_remember_me";

const Login = () => {
  const navigate = useNavigate();
  const notify = useNotification();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [rememberMe, setRememberMe] = useState(() => {
    const saved = localStorage.getItem(REMEMBER_KEY);
    return saved === null ? true : saved === "true";
  });
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(() => {
    if (location.pathname === "/register") return true;
    const mode = searchParams.get("mode") || searchParams.get("register");
    return mode === "register" || mode === "1" || mode === "true";
  });
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  const switchMode = (registering) => {
    setIsRegistering(registering);
    setResetMode(false);
    navigate(registering ? "/login?mode=register" : "/login", {
      replace: true,
    });
  };

  const configureSessionStorage = (persist) => {
    localStorage.setItem(REMEMBER_KEY, String(persist));
    // Supabase persists to localStorage by default. When "remember" is off,
    // we clear session on tab close by also mirroring a session flag.
    if (persist) {
      sessionStorage.removeItem("volu_ephemeral_session");
    } else {
      sessionStorage.setItem("volu_ephemeral_session", "1");
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!email) return notify.error("Ingresa tu email");
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      notify.success("Te enviamos un enlace para restablecer la contraseña");
      setResetMode(false);
    } catch (error) {
      notify.error(error.message || "No se pudo enviar el correo");
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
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
          configureSessionStorage(true);
          navigate("/dashboard");
        }
      } else {
        configureSessionStorage(rememberMe);
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (!rememberMe) {
          // Mark session as ephemeral; AuthContext clears on unload when set.
          sessionStorage.setItem("volu_ephemeral_session", "1");
        }

        navigate("/dashboard");
      }
    } catch (error) {
      let msg = error.message;
      if (msg.includes("Email not confirmed"))
        msg = "Tu correo no ha sido confirmado aún. Revísalo.";
      if (msg.includes("Invalid login")) msg = "Credenciales incorrectas.";
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (needsVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-volu-paper text-volu-ink p-4 relative overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[70vw] h-[40vw] bg-volu-emerald/15 rounded-full blur-[90px]" />
        <div className="w-full max-w-md bg-volu-surface border border-volu-border p-8 rounded-3xl text-center relative z-10 shadow-[var(--volu-shadow)] animate-fade-in-up">
          <div className="w-16 h-16 bg-volu-emerald-soft text-volu-emerald rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-semibold mb-2">
            ¡Casi listo!
          </h2>
          <p className="text-volu-muted mb-6">
            Enviamos un enlace de confirmación a{" "}
            <span className="text-volu-ink font-medium">{email}</span>.
          </p>
          <div className="bg-volu-paper border border-volu-border p-4 rounded-2xl text-sm text-volu-muted mb-6">
            <p className="flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-volu-emerald" />
              No podrás acceder hasta verificar tu correo.
            </p>
          </div>
          <Button className="w-full" onClick={() => window.location.reload()}>
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-volu-paper text-volu-ink p-4 relative overflow-hidden">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[70vw] h-[40vw] bg-volu-emerald/15 rounded-full blur-[90px] pointer-events-none" />

      <Link
        to="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-volu-muted hover:text-volu-ink transition text-sm font-medium z-20 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="hidden sm:inline">Volver al inicio</span>
      </Link>

      <div className="w-full max-w-md relative z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <img
            src="/logo.svg"
            alt="Volu Logo"
            className="w-12 h-12 mx-auto mb-5 rounded-2xl"
          />
          <h2 className="font-display text-3xl font-semibold tracking-tight mb-2">
            {resetMode
              ? "Restablecer acceso"
              : isRegistering
                ? "Crear cuenta"
                : "Acceder a Volu"}
          </h2>
          <p className="text-volu-muted text-sm">
            {resetMode
              ? "Te enviaremos un enlace a tu correo."
              : isRegistering
                ? "Empieza a clarificar tu dinero hoy."
                : "Ingresa tus credenciales."}
          </p>
        </div>

        {resetMode ? (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <Input
              label="Email"
              icon={Mail}
              type="email"
              required
              placeholder="nombre@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Enviar enlace
            </Button>
            <button
              type="button"
              onClick={() => setResetMode(false)}
              className="w-full text-sm text-volu-muted hover:text-volu-ink mt-2"
            >
              Volver al login
            </button>
          </form>
        ) : (
          <form onSubmit={handleAuth} className="space-y-4">
            {isRegistering && (
              <div className="grid grid-cols-2 gap-4 animate-fade-in-up">
                <Input
                  label="Nombre"
                  icon={User}
                  type="text"
                  required
                  placeholder="Alex"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <Input
                  label="Apellido"
                  type="text"
                  required
                  placeholder="Morgan"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            )}

            <Input
              label="Email"
              icon={Mail}
              type="email"
              required
              placeholder="nombre@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Contraseña"
              icon={Lock}
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {!isRegistering && (
              <div className="flex items-center justify-between mt-1">
                <button
                  type="button"
                  onClick={() => setRememberMe(!rememberMe)}
                  className="flex items-center gap-2 text-sm text-volu-muted hover:text-volu-ink transition"
                >
                  {rememberMe ? (
                    <CheckSquare className="w-5 h-5 text-volu-emerald" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                  Recordar en este dispositivo
                </button>

                <button
                  type="button"
                  onClick={() => setResetMode(true)}
                  className="text-xs text-volu-muted hover:text-volu-emerald transition font-medium"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full mt-4">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading
                ? "Procesando..."
                : isRegistering
                  ? "Crear cuenta"
                  : "Ingresar"}
            </Button>
          </form>
        )}

        {!resetMode && (
          <div className="mt-8 text-center text-sm border-t border-volu-border pt-6">
            <p className="text-volu-muted">
              {isRegistering ? "¿Ya tienes cuenta?" : "¿Primera vez aquí?"}
              <button
                onClick={() => switchMode(!isRegistering)}
                className="ml-2 text-volu-emerald font-semibold hover:underline"
              >
                {isRegistering ? "Inicia sesión" : "Regístrate gratis"}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
