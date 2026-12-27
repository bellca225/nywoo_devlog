"use client";

import { useEffect, useRef } from "react";

// Project the original rotating point cloud onto a lightweight 2D canvas.
// No WebGL dependency is needed for this decorative background.
export default function ParticleBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const points = Array.from({ length: 800 }, () => ({
      x: (Math.random() - 0.5) * 20,
      y: (Math.random() - 0.5) * 20,
      z: (Math.random() - 0.5) * 10,
      grey: Math.round(77 + Math.random() * 102),
    }));
    let width = 1;
    let height = 1;
    let angleY = 0;
    let angleX = 0;
    let frame = 0;
    let last = 0;

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const focal = height / (2 * Math.tan(Math.PI / 6));
      const cy = Math.cos(angleY), sy = Math.sin(angleY);
      const cx = Math.cos(angleX), sx = Math.sin(angleX);
      for (const p of points) {
        const x = p.x * cy + p.z * sy;
        const z = -p.x * sy + p.z * cy;
        const y = p.y * cx - z * sx;
        const depth = 6 - (p.y * sx + z * cx);
        if (depth < 0.2) continue;
        const px = width / 2 + x * focal / depth;
        const py = height / 2 - y * focal / depth;
        if (px < 0 || px > width || py < 0 || py > height) continue;
        const radius = Math.min(2, Math.max(0.4, 0.02 * focal / depth));
        ctx.fillStyle = `rgba(${p.grey},${p.grey},${p.grey},0.6)`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function tick(time: number) {
      const delta = last ? Math.min((time - last) / 1000, 0.1) : 0;
      last = time;
      angleY += delta * 0.03;
      angleX += delta * 0.01;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
      else draw();
    }

    resize();
    syncAnimation();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncAnimation);
    reducedMotion.addEventListener("change", syncAnimation);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncAnimation);
      reducedMotion.removeEventListener("change", syncAnimation);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none w-full h-full" />;
}
