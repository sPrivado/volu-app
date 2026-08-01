import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import { RefreshCw } from "lucide-react";
import Button from "./ui/Button";

/**
 * vite-plugin-pwa only reloads on `controlling` when event.isUpdate is true.
 * That flag is often false (first update / tab never had a controller), so the
 * Update button appears to do nothing — especially on desktop Chrome.
 */
async function applyPwaUpdate(updateSW) {
  let reloaded = false;
  const reload = () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  };

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", reload, {
      once: true,
    });
  }

  try {
    if (typeof updateSW === "function") {
      await updateSW(true);
    }
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg?.waiting) {
      reg.waiting.postMessage({ type: "SKIP_WAITING" });
    }
  } catch {
    /* still fall through to reload */
  }

  // Guarantees a refresh even when Workbox skips reload (isUpdate === false).
  window.setTimeout(reload, 350);
}

export default function PwaUpdateBanner() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updating, setUpdating] = useState(false);
  const updateSWRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    updateSWRef.current = registerSW({
      immediate: true,
      onNeedRefresh() {
        if (!cancelled) setNeedRefresh(true);
      },
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-[99998] max-w-md mx-auto md:mx-0 rounded-2xl border border-volu-border bg-volu-surface shadow-[var(--volu-shadow)] px-4 py-3 flex items-center gap-3"
    >
      <RefreshCw
        className={`w-5 h-5 text-volu-emerald shrink-0 ${updating ? "animate-spin" : ""}`}
        aria-hidden
      />
      <p className="flex-1 text-sm text-volu-ink">
        Hay una nueva versión de Volu.
      </p>
      <Button
        type="button"
        size="sm"
        disabled={updating}
        onClick={() => {
          setUpdating(true);
          void applyPwaUpdate(updateSWRef.current);
        }}
      >
        {updating ? "Actualizando…" : "Actualizar"}
      </Button>
    </div>
  );
}
