import { useEffect, useRef } from "react";

import { useReducedMotion } from "../hooks/useReducedMotion";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

const PARTICLE_COUNT = 28;
const CONNECT_DIST = 90;
/** Cap decorative canvas at ~30fps (N11). */
const FRAME_MS = 33;

/** Floating "data signals" that drift toward erasure (center fade). */
export function SignalField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let raf = 0;
    let lastTick = 0;
    let visible = document.visibilityState === "visible";
    const particles: Particle[] = [];

    const isActive = (): boolean => visible && document.hasFocus();

    const onVisibility = (): void => {
      visible = document.visibilityState === "visible";
      if (!isActive()) {
        cancelAnimationFrame(raf);
        raf = 0;
        drawStatic();
      } else if (!reduced && raf === 0) {
        lastTick = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onFocus = (): void => {
      if (isActive() && !reduced && raf === 0) {
        lastTick = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onBlur = (): void => {
      cancelAnimationFrame(raf);
      raf = 0;
      drawStatic();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = (): void => {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          life: Math.random(),
          size: Math.random() * 1.8 + 0.6,
        });
      }
    };

    const drawStatic = (): void => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      for (const p of particles) {
        const dist = Math.hypot(p.x - cx, p.y - cy);
        const alpha = Math.max(0.08, 1 - dist / (Math.min(window.innerWidth, window.innerHeight) * 0.55));
        ctx.fillStyle = `rgba(45, 212, 191, ${alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number): void => {
      if (!isActive()) {
        return;
      }

      if (lastTick && now - lastTick < FRAME_MS) {
        raf = requestAnimationFrame(tick);
        return;
      }
      lastTick = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        const dx = cx - p.x;
        const dy = cy - p.y;
        const dist = Math.hypot(dx, dy);
        const pull = dist > 1 ? 0.0008 : 0;
        p.vx += dx * pull;
        p.vy += dy * pull;
        p.vx *= 0.995;
        p.vy *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        p.life = Math.max(0, 1 - dist / (Math.min(w, h) * 0.52));
      }

      const drawLines = frame % 3 === 0;
      if (drawLines) {
        for (let i = 0; i < particles.length; i += 1) {
          for (let j = i + 1; j < particles.length; j += 1) {
            const a = particles[i];
            const b = particles[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < CONNECT_DIST) {
              const alpha = (1 - d / CONNECT_DIST) * 0.12 * Math.min(a.life, b.life);
              ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      for (const p of particles) {
        ctx.fillStyle = `rgba(45, 212, 191, ${0.15 + p.life * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      frame += 1;
      if (frame % 120 === 0) {
        const dying = particles.findIndex((p) => p.life < 0.05);
        if (dying >= 0) {
          particles[dying] = {
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            life: 1,
            size: Math.random() * 1.8 + 0.6,
          };
        }
      }

      raf = requestAnimationFrame(tick);
    };

    resize();
    seed();
    window.addEventListener("resize", resize);

    if (reduced) {
      drawStatic();
    } else if (isActive()) {
      raf = requestAnimationFrame(tick);
    } else {
      drawStatic();
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[4] opacity-80"
      aria-hidden
    />
  );
}
