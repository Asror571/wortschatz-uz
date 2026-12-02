"use client";

/**
 * Lightweight canvas confetti animation. Zero external dependencies.
 */
export function fireConfetti(durationMs = 2000) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (document.documentElement.getAttribute("data-effects") === "off") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "99999";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const colors = [
    "#4F46E5", // Indigo
    "#F59E0B", // Amber
    "#22C55E", // Green
    "#F43F5E", // Coral
    "#3B82F6", // Blue
    "#A855F7", // Purple
  ];

  type Particle = {
    x: number;
    y: number;
    size: number;
    color: string;
    vx: number;
    vy: number;
    rotation: number;
    vRot: number;
    opacity: number;
  };

  const count = 75;
  const particles: Particle[] = Array.from({ length: count }, () => {
    return {
      x: width * 0.5 + (Math.random() - 0.5) * 200,
      y: height * 0.45,
      size: Math.random() * 8 + 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.8) * 14,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      opacity: 1,
    };
  });

  const startTime = performance.now();

  function render(time: number) {
    const elapsed = time - startTime;
    const progress = elapsed / durationMs;

    if (progress >= 1) {
      canvas.remove();
      return;
    }

    ctx!.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // gravity
      p.vx *= 0.98; // drag
      p.rotation += p.vRot;
      p.opacity = Math.max(0, 1 - progress);

      ctx!.save();
      ctx!.globalAlpha = p.opacity;
      ctx!.translate(p.x, p.y);
      ctx!.rotate((p.rotation * Math.PI) / 180);
      ctx!.fillStyle = p.color;
      ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx!.restore();
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}
