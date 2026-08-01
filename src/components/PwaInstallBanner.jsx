import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Smartphone, X } from "lucide-react";
import Button from "./ui/Button";

const DISMISS_KEY = "volu_pwa_install_dismissed";

function isStandalone() {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

/** Real phone (not desktop, not tablet). Banner is for phone visitors. */
function isPhoneDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPhone|iPod/i.test(ua)) return true;
  if (/Android/i.test(ua) && /Mobile/i.test(ua)) return true;
  if (/Windows Phone|IEMobile|Opera Mini/i.test(ua)) return true;
  return false;
}

/**
 * Soft tip for phone browsers only: explain PWA install.
 * Native install on Chrome/Android when available; else link to /faq#instalar.
 */
export default function PwaInstallBanner() {
  const { pathname, hash } = useLocation();
  const [visible, setVisible] = useState(false);
  const [deferred, setDeferred] = useState(null);

  const onInstallFaq =
    pathname === "/faq" && (hash === "#instalar" || hash === "");

  useEffect(() => {
    if (isStandalone()) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;
    if (!isPhoneDevice()) return;

    const t = window.setTimeout(() => setVisible(true), 1200);
    const onBip = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onBip);
    };
  }, []);

  if (!visible || onInstallFaq) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const installNative = async () => {
    if (!deferred) return;
    deferred.prompt();
    try {
      await deferred.userChoice;
    } catch {
      /* ignore */
    }
    setDeferred(null);
    dismiss();
  };

  return (
    <div
      role="status"
      className="fixed bottom-24 left-4 right-4 z-[99997] max-w-md mx-auto rounded-2xl border border-volu-border bg-volu-surface shadow-[var(--volu-shadow)] px-4 py-3 md:hidden"
    >
      <div className="flex items-start gap-3">
        <Smartphone
          className="w-5 h-5 text-volu-emerald shrink-0 mt-0.5"
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-volu-ink mb-0.5">
            Úsala como app
          </p>
          <p className="text-xs text-volu-muted leading-relaxed mb-3">
            Sin APK ni tienda: añádela a la pantalla de inicio desde el navegador.
          </p>
          <div className="flex flex-wrap gap-2">
            {deferred ? (
              <Button type="button" size="sm" onClick={installNative}>
                Instalar
              </Button>
            ) : (
              <Link to="/faq#instalar" onClick={dismiss}>
                <Button type="button" size="sm">
                  Cómo instalar
                </Button>
              </Link>
            )}
            <Button type="button" size="sm" variant="ghost" onClick={dismiss}>
              Ahora no
            </Button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="p-1.5 rounded-lg text-volu-muted hover:text-volu-ink shrink-0"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
