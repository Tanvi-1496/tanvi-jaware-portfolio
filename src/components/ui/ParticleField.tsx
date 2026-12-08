"use client";

import { useEffect, useRef } from "react";

/**
 * A quiet "constellation" of nodes and links — a nod to distributed systems.
 * ~40 points, 30 fps cap, pauses when off-screen or the tab is hidden,
 * and renders a single static frame for reduced-motion users.
 */
export function ParticleField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      raf = 0,
      last = 0,
      visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const N = window.innerWidth < 640 ? 22 : 42;
    const pts = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.00025, vy: (Math.random() - 0.5) * 0.00025, r: Math.random() * 1.2 + 0.6 }));

    const color = () => getComputedStyle(document.documentElement).getPropertyValue("--lavender").trim() || "#c9b8ff";

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const c = color();
      ctx!.clearRect(0, 0, w, h);
      for (let i = 0; i < N; i++) {
        const a = pts[i];
        for (let j = i + 1; j < N; j++) {
          const b = pts[j];
          const dx = (a.x - b.x) * w,
            dy = (a.y - b.y) * h;
          const d = Math.hypot(dx, dy);
          if (d < 130) {
            ctx!.globalAlpha = (1 - d / 130) * 0.16;
            ctx!.strokeStyle = c;
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(a.x * w, a.y * h);
            ctx!.lineTo(b.x * w, b.y * h);
            ctx!.stroke();
          }
        }
        ctx!.globalAlpha = 0.5;
        ctx!.fillStyle = c;
        ctx!.beginPath();
        ctx!.arc(a.x * w, a.y * h, a.r, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function tick(t: number) {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || t - last < 33) return;
      last = t;
      for (const p of pts) {
        p.x += p.vx * 16;
        p.y += p.vy * 16;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
      }
      draw();
    }

    resize();
    draw();
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
