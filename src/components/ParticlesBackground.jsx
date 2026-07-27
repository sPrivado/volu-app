import { useEffect, useRef } from "react";

/**
 * Very soft floating dots — hero atmosphere only, respects reduced motion.
 */
export default function ParticlesBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const particles = [];
    // Fewer, quieter — professional, not decorative noise
    const COUNT = reduceMotion ? 14 : 36;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      particles.length = 0;
      // Bias toward upper viewport (behind hero)
      const bandH = Math.min(h * 0.72, 780);
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * bandH,
          r: 0.8 + Math.random() * 1.6,
          vx: (Math.random() - 0.5) * (reduceMotion ? 0 : 0.1),
          vy: (Math.random() - 0.5) * (reduceMotion ? 0 : 0.1),
          a: 0.08 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2,
          maxY: bandH,
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += 0.005;
          if (p.x < -8) p.x = w + 8;
          if (p.x > w + 8) p.x = -8;
          if (p.y < -8) p.y = p.maxY + 8;
          if (p.y > p.maxY + 8) p.y = -8;
        }

        const pulse = reduceMotion ? 1 : 0.92 + Math.sin(p.phase) * 0.08;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15, 118, 110, ${p.a * pulse})`;
        ctx.fill();
      }

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    resize();
    seed();
    draw();

    const onResize = () => {
      resize();
      seed();
      if (reduceMotion) draw();
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
