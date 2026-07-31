import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckSquare,
  Square,
  Eye,
  EyeOff,
  Check,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import {
  isValidEmail,
  passwordChecks,
  passwordStrength,
} from "../lib/passwordStrength";

const REMEMBER_KEY = "volu_remember_me";

function PasswordToggle({ show, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="p-1.5 rounded-lg text-volu-muted hover:text-volu-ink"
      aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
    >
      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  );
}

function StrengthMeter({ password }) {
  const { score, label, checks } = passwordStrength(password);
  if (!password) return null;
  const bar =
    score <= 1
      ? "bg-volu-rose w-1/3"
      : score === 2
        ? "bg-amber-500 w-2/3"
        : "bg-volu-emerald w-full";
  return (
    <div className="space-y-2 pt-1">
      <div className="h-1.5 rounded-full bg-volu-border overflow-hidden">
        <div className={`h-full rounded-full transition-all ${bar}`} />
      </div>
      <p className="text-[11px] text-volu-muted">
        Fortaleza: <span className="font-semibold text-volu-ink">{label}</span>
      </p>
      <ul className="grid grid-cols-1 gap-1 text-[11px]">
        {[
          [checks.length, "Al menos 8 caracteres"],
          [checks.upper, "Una mayúscula"],
          [checks.number, "Un número"],
        ].map(([ok, text]) => (
          <li
            key={text}
            className={`flex items-center gap-1.5 ${ok ? "text-volu-emerald" : "text-volu-muted"}`}
          >
            <Check className="w-3 h-3 shrink-0" aria-hidden />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

const Login = () => {
  const navigate = useNavigate();
  const notify = useNotification();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [rememberMe, setRememberMe] = useState(() => {
    const saved = localStorage.getItem(REMEMBER_KEY);
    return saved === null ? true : saved === "true";
  });
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(() => {
    const mode = searchParams.get("mode") || searchParams.get("register");
    return mode === "register" || mode === "1" || mode === "true";
  });
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
        setResetMode(false);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const switchMode = (registering) => {
    setIsRegistering(registering);
    setResetMode(false);
    setEmailError("");
    setPasswordError("");
    navigate(registering ? "/login?mode=register" : "/login", {
      replace: true,
    });
  };

  const configureSessionStorage = (persist) => {
    localStorage.setItem(REMEMBER_KEY, String(persist));
    if (persist) {
      sessionStorage.removeItem("volu_ephemeral_session");
    } else {
      sessionStorage.setItem("volu_ephemeral_session", "1");
    }
  };

  const validateEmailField = (value = email) => {
    if (!value.trim()) {
      setEmailError("Ingresa tu email");
      return false;
    }
    if (!isValidEmail(value)) {
      setEmailError("Email no válido");
      return false;
    }
    setEmailError("");
    return true;
  };

  const validatePasswordField = (value = password) => {
    if (!value) {
      setPasswordError("Ingresa tu contraseña");
      return false;
    }
    if (isRegistering && value.length < 8) {
      setPasswordError("Mínimo 8 caracteres");
      return false;
    }
    setPasswordError("");
    return true;
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!validateEmailField()) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login?recovery=1`,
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

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    const checks = passwordChecks(newPassword);
    if (!checks.length || !checks.upper || !checks.number) {
      setNewPasswordError("Cumple los 3 requisitos de fortaleza");
      return;
    }
    setNewPasswordError("");
    if (newPassword !== confirmPassword) {
      setConfirmError("Las contraseñas no coinciden");
      return;
    }
    setConfirmError("");
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      notify.success("Contraseña actualizada");
      setRecoveryMode(false);
      setNewPassword("");
      setConfirmPassword("");
      navigate("/dashboard");
    } catch (error) {
      notify.error(error.message || "No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setOauthLoading(true);
    try {
      configureSessionStorage(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
    } catch (error) {
      notify.error(error.message || "No se pudo iniciar con Google");
      setOauthLoading(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const emailOk = validateEmailField();
    const passOk = validatePasswordField();
    if (!emailOk || !passOk) return;

    if (isRegistering) {
      const checks = passwordChecks(password);
      if (!checks.length || !checks.upper || !checks.number) {
        setPasswordError("Cumple los 3 requisitos de fortaleza");
        return;
      }
    }

    setLoading(true);

    try {
      if (isRegistering) {
        const fullName = [firstName, lastName]
          .map((s) => s.trim())
          .filter(Boolean)
          .join(" ");

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              full_name: fullName,
              display_name: fullName,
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
      <div className="min-h-dvh flex flex-col justify-center bg-volu-paper text-volu-ink p-4 relative overflow-x-clip overflow-y-auto">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[70vw] h-[40vw] bg-volu-emerald/15 rounded-full blur-[90px]" />
        <div className="w-full max-w-md mx-auto bg-volu-surface border border-volu-border p-8 rounded-3xl text-center relative z-10 shadow-[var(--volu-shadow)] animate-fade-in-up">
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
    <div className="min-h-dvh flex flex-col justify-start sm:justify-center bg-volu-paper text-volu-ink px-4 pt-16 pb-10 sm:py-10 relative overflow-x-clip overflow-y-auto">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[70vw] h-[40vw] bg-volu-emerald/15 rounded-full blur-[90px] pointer-events-none" />

      <Link
        to="/"
        className="absolute top-5 left-4 sm:top-8 sm:left-8 flex items-center gap-2 text-volu-muted hover:text-volu-ink transition text-sm font-medium z-20 group min-h-11"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="sm:inline">Volver</span>
      </Link>

      <div className="w-full max-w-md mx-auto relative z-10 animate-fade-in-up">
        <div className="text-center mb-6 sm:mb-8">
          <img
            src="/logo.svg"
            alt="Volu Logo"
            className="w-12 h-12 mx-auto mb-4 sm:mb-5 rounded-2xl"
          />
          <h2 className="font-display text-3xl font-semibold tracking-tight mb-2">
            {recoveryMode
              ? "Nueva contraseña"
              : resetMode
                ? "Restablecer acceso"
                : isRegistering
                  ? "Crear cuenta"
                  : "Acceder a Volu"}
          </h2>
          <p className="text-volu-muted text-sm">
            {recoveryMode
              ? "Elige una contraseña nueva para tu cuenta."
              : resetMode
                ? "Te enviaremos un enlace a tu correo."
                : isRegistering
                  ? "Empieza a clarificar tu dinero hoy."
                  : "Ingresa tus credenciales."}
          </p>
        </div>

        {recoveryMode ? (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <Input
              label="Nueva contraseña"
              icon={Lock}
              type={showNewPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="••••••••"
              value={newPassword}
              error={newPasswordError}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setNewPasswordError("");
              }}
              rightElement={
                <PasswordToggle
                  show={showNewPassword}
                  onToggle={() => setShowNewPassword((v) => !v)}
                />
              }
            />
            <StrengthMeter password={newPassword} />
            <Input
              label="Confirmar contraseña"
              icon={Lock}
              type={showConfirmPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              error={confirmError}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setConfirmError("");
              }}
              rightElement={
                <PasswordToggle
                  show={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((v) => !v)}
                />
              }
            />
            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Guardar contraseña
            </Button>
          </form>
        ) : resetMode ? (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <Input
              label="Email"
              icon={Mail}
              type="email"
              required
              autoComplete="email"
              placeholder="nombre@ejemplo.com"
              value={email}
              error={emailError}
              onBlur={() => validateEmailField()}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError("");
              }}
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
          <>
            <Button
              type="button"
              variant="secondary"
              className="w-full mb-4 !min-h-12 shrink-0"
              disabled={oauthLoading || loading}
              onClick={handleGoogle}
            >
              {oauthLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden>
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M6.6 14.3l-.8.6-2.4 1.9C5.1 19.5 8.3 21.5 12 21.5c2.4 0 4.4-.8 5.9-2.1l-3.1-2.4c-.8.6-1.9.9-2.8.9-2.2 0-4-1.5-4.7-3.5z"
                  />
                  <path
                    fill="#4A90E2"
                    d="M3.4 7.2C2.8 8.4 2.5 9.7 2.5 11s.3 2.6.9 3.8l3.2-2.5c-.2-.5-.3-1.1-.3-1.3s.1-.8.3-1.3L3.4 7.2z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 5.1c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.4 2.3 14.4 1.5 12 1.5 8.3 1.5 5.1 3.5 3.4 7.2l3.2 2.5C7.9 6.6 9.8 5.1 12 5.1z"
                  />
                </svg>
              )}
              Continuar con Google
            </Button>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center" aria-hidden>
                <div className="w-full border-t border-volu-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-volu-paper px-3 text-volu-muted">o con email</span>
              </div>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {isRegistering && (
                <div className="grid grid-cols-2 gap-4 animate-fade-in-up">
                  <Input
                    label="Nombre"
                    icon={User}
                    type="text"
                    required
                    autoComplete="given-name"
                    placeholder="Alex"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                  <Input
                    label="Apellido"
                    type="text"
                    required
                    autoComplete="family-name"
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
                autoComplete="email"
                placeholder="nombre@ejemplo.com"
                value={email}
                error={emailError}
                onBlur={() => validateEmailField()}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                }}
              />

              <Input
                label="Contraseña"
                icon={Lock}
                type={showPassword ? "text" : "password"}
                required
                autoComplete={isRegistering ? "new-password" : "current-password"}
                placeholder="••••••••"
                value={password}
                error={passwordError}
                onBlur={() => validatePasswordField()}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError("");
                }}
                rightElement={
                  <PasswordToggle
                    show={showPassword}
                    onToggle={() => setShowPassword((v) => !v)}
                  />
                }
              />

              {isRegistering ? <StrengthMeter password={password} /> : null}

              {isRegistering && (
                <p className="text-[11px] text-volu-muted leading-relaxed">
                  Al crear cuenta aceptas los{" "}
                  <Link to="/terms" className="text-volu-emerald font-medium">
                    Términos
                  </Link>{" "}
                  y la{" "}
                  <Link to="/privacy" className="text-volu-emerald font-medium">
                    Privacidad
                  </Link>
                  .
                </p>
              )}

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
          </>
        )}

        {!resetMode && !recoveryMode && (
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
