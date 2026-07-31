import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import Button from "./ui/Button";

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm animate-fade-in"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="bg-volu-surface border border-volu-border w-full max-w-sm rounded-3xl p-6 shadow-[var(--volu-shadow)] scale-100 animate-jump-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-volu-rose border border-rose-200">
            <AlertTriangle className="w-6 h-6" aria-hidden />
          </div>
          <div>
            <h3
              id="confirm-modal-title"
              className="text-lg font-display font-semibold text-volu-ink"
            >
              {title || "¿Estás seguro?"}
            </h3>
            <p className="text-sm text-volu-muted mt-1">
              {message || "Esta acción no se puede deshacer."}
            </p>
          </div>
          <div className="flex gap-3 w-full mt-2">
            <Button variant="secondary" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="danger" className="flex-1" onClick={onConfirm}>
              Confirmar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
