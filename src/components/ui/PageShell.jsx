import Navbar from "../Navbar";

export default function PageShell({
  children,
  onOpenSettings,
  className = "",
  wide = false,
}) {
  return (
    <div className="min-h-screen bg-volu-paper text-volu-ink pb-safe">
      <Navbar onOpenSettings={onOpenSettings} />
      <main
        className={`pt-20 md:pt-8 px-4 md:px-6 pb-28 md:pb-12 mx-auto animate-fade-in-up ${wide ? "max-w-7xl" : "max-w-5xl"} ${className}`}
      >
        {children}
      </main>
    </div>
  );
}
