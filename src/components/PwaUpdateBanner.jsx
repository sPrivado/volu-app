import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import { RefreshCw } from "lucide-react";
import Button from "./ui/Button";

export default function PwaUpdateBanner() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateSWRef = useRef(null);

  useEffect(() => {
    updateSWRef.current = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
    });
  }, []);

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-99998 max-w-md mx-auto md:mx-0 rounded-2xl border border-volu-border bg-volu-surface shadow-[var(--volu-shadow)] px-4 py-3 flex items-center gap-3"
    >
      <RefreshCw className="w-5 h-5 text-volu-emerald shrink-0" aria-hidden />
      <p className="flex-1 text-sm text-volu-ink">
        Hay una nueva versión de Volu.
      </p>
      <Button
        type="button"
        size="sm"
        onClick={() => {
          const update = updateSWRef.current;
          if (typeof update === "function") {
            update(true);
          } else {
            window.location.reload();
          }
        }}
      >
        Actualizar
      </Button>
    </div>
  );
}
