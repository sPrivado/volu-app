/**
 * Distinct section backdrops — NOT the hero blob/mesh look.
 * Symmetric / edge decorations so they don't shove content off-grid.
 */
export default function SectionAtmosphere({ variant = "sage" }) {
  if (variant === "sage") {
    return (
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-[#d7dfda]" />
        <div className="absolute inset-x-0 top-0 h-1 bg-volu-emerald" />
      </div>
    );
  }

  if (variant === "stripe") {
    return (
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-volu-paper" />
        <div
          className="absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-12deg, transparent, transparent 48px, rgba(15,118,110,0.04) 48px, rgba(15,118,110,0.04) 49px)",
          }}
        />
      </div>
    );
  }

  if (variant === "mint") {
    return (
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-volu-emerald-soft" />
        <div className="absolute inset-x-0 top-0 h-px bg-volu-emerald/20" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-volu-emerald/20" />
      </div>
    );
  }

  if (variant === "ink") {
    return (
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-volu-ink" />
        <div className="absolute inset-x-0 top-0 h-1 bg-volu-emerald" />
      </div>
    );
  }

  // slate — product
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      <div className="absolute inset-0 bg-[#c8d2cc]" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(28,43,36,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(28,43,36,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
