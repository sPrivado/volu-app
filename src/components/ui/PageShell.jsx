import Navbar from "../Navbar";
import { useState, useEffect } from "react";
import SettingsModal from "../SettingsModal";
import BetaBanner from "../BetaBanner";

export default function PageShell({
  children,
  onSettingsUpdate,
  className = "",
  wide = false,
  fillScreen = false,
  userName = "",
}) {
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const open = () => setShowSettings(true);
    window.addEventListener("volu-open-settings", open);
    return () => window.removeEventListener("volu-open-settings", open);
  }, []);

  return (
    <div className="min-h-dvh md:h-dvh bg-volu-paper text-volu-ink md:flex md:overflow-hidden">
      <Navbar
        onOpenSettings={() => setShowSettings(true)}
        userName={userName}
      />
      <BetaBanner />
      <main
        className={`
          flex-1 min-w-0 min-h-0
          pt-16 md:pt-0 pb-28 md:pb-0
          md:overflow-y-auto
          px-4 md:px-5 lg:px-6 py-5 md:py-6
          animate-fade-in-up
          ${wide || fillScreen ? "w-full" : "max-w-5xl mx-auto w-full"}
          ${className}
        `}
      >
        {children}
      </main>
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onUpdate={() => {
          onSettingsUpdate?.();
          window.dispatchEvent(new Event("volu-settings-updated"));
        }}
      />
    </div>
  );
}
