import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import Button from "./ui/Button";
import { feedbackMailto } from "../lib/support";

const DISMISS_KEY = "volu_beta_banner_dismissed";

export default function BetaBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY) === "1") return;
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="fixed top-16 md:top-3 left-4 right-4 md:left-auto md:right-6 z-[50] max-w-md mx-auto md:mx-0 rounded-2xl border border-volu-emerald/25 bg-volu-emerald-soft/90 backdrop-blur-sm px-4 py-3 flex flex-wrap items-center gap-3 shadow-[var(--volu-shadow)]"
    >
      <MessageCircle className="w-5 h-5 text-volu-emerald shrink-0" aria-hidden />
      <p className="flex-1 text-sm text-volu-ink min-w-[12rem]">
        Estás en la <strong className="font-semibold">beta</strong> de Volu.{" "}
        <Link to="/beta" className="underline font-medium">
          Guía rápida
        </Link>
      </p>
      <div className="flex items-center gap-2 shrink-0">
        <a href={feedbackMailto()}>
          <Button type="button" size="sm">
            Feedback
          </Button>
        </a>
        <button
          type="button"
          className="text-xs font-semibold text-volu-muted hover:text-volu-ink px-2 py-1"
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, "1");
            setVisible(false);
          }}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
