"use client";

import * as React from "react";

/** Shared, mutable state the intro scene writes and the fire loop reads every frame. */
export type FireEngine = {
  /** 0..1 loading progress (drives how big the fire is) */
  progress: number;
  /** extra heat from stoking; decays every frame */
  stoke: number;
  /** sparks waiting to burst out of the mouth */
  burst: number;
  /** pointer position in viewport pixels */
  px: number;
  py: number;
};

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; ember: boolean };

/** Soft round sprites, pre-rendered once so each flame is a cheap drawImage. */
function sprite(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.45, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/**
 * Full-screen canvas for the intro fire. Flames are clipped to the oven mouth
 * (an arch: a rectangle with a half-circle top); embers float anywhere and are
 * pushed aside by the pointer.
 */
export function FireCanvas({ engine, mouthRef }: { engine: React.RefObject<FireEngine>; mouthRef: React.RefObject<SVGPathElement | null> }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const sprites = [sprite("rgba(255,246,214,1)", "rgba(255,214,140,0.55)"), sprite("rgba(255,196,92,1)", "rgba(246,140,50,0.5)"), sprite("rgba(236,96,52,0.95)", "rgba(207,58,36,0.4)")];
    const particles: Particle[] = [];
    let dpr = 1;
    let frame = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      frame = requestAnimationFrame(loop);
      const e = engine.current;
      const mouth = mouthRef.current;
      if (!e || !mouth) return;
      const rect = mouth.getBoundingClientRect();
      const w = rect.width;
      if (w < 4) return;
      const left = rect.left;
      const right = rect.right;
      const bottom = rect.bottom;
      const cx = left + w / 2;
      const r = w / 2;
      const spring = rect.top + r;
      const scale = w / 128;

      e.stoke *= 0.965;
      const heat = Math.min(2.2, 0.18 + e.progress * 0.75 + e.stoke);

      // spawn flames along the hearth
      const flames = Math.round(2 + heat * 5);
      for (let i = 0; i < flames; i++) {
        particles.push({
          x: cx + (Math.random() - 0.5) * w * 0.72,
          y: bottom - 3 * scale,
          vx: (Math.random() - 0.5) * 0.5 * scale,
          vy: -(0.7 + Math.random() * 1.5) * (0.55 + heat * 0.55) * scale,
          life: 0,
          max: 26 + Math.random() * 30,
          size: w * (0.13 + Math.random() * 0.12) * (0.7 + heat * 0.35),
          ember: false,
        });
      }
      // embers drift out of the mouth
      if (Math.random() < 0.06 + heat * 0.14) {
        particles.push({
          x: cx + (Math.random() - 0.5) * w * 0.5,
          y: spring - r * 0.2,
          vx: (Math.random() - 0.5) * 1.1 * scale,
          vy: -(0.6 + Math.random() * 1.3) * scale,
          life: 0,
          max: 110 + Math.random() * 140,
          size: (1 + Math.random() * 1.8) * Math.max(1, scale * 0.8),
          ember: true,
        });
      }
      // a stoke throws a spray of sparks
      while (e.burst > 0) {
        e.burst--;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const speed = (2.5 + Math.random() * 5) * scale;
        particles.push({ x: cx, y: spring, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 0, max: 60 + Math.random() * 70, size: (1.2 + Math.random() * 2) * Math.max(1, scale * 0.8), ember: true });
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // warm light spilling onto the floor in front of the oven
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.min(0.55, 0.12 + heat * 0.2);
      ctx.drawImage(sprites[1], cx - w * 1.6, bottom - w * 0.45, w * 3.2, w * 0.9);

      // flames, clipped to the arch of the mouth
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(left + 2, bottom);
      ctx.lineTo(left + 2, spring);
      ctx.arc(cx, spring, r - 2, Math.PI, 0);
      ctx.lineTo(right - 2, bottom);
      ctx.closePath();
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(0.8, 0.25 + heat * 0.3);
      ctx.drawImage(sprites[2], cx - w * 0.7, bottom - w * 0.7, w * 1.4, w * 1.4);
      for (const p of particles) {
        if (p.ember) continue;
        const t = p.life / p.max;
        const s = p.size * (1 - t * 0.55);
        ctx.globalAlpha = (1 - t) * 0.6;
        ctx.drawImage(sprites[t < 0.25 ? 0 : t < 0.55 ? 1 : 2], p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.restore();

      // embers float in front of everything
      ctx.globalCompositeOperation = "source-over";
      for (const p of particles) {
        if (!p.ember) continue;
        const t = p.life / p.max;
        ctx.globalAlpha = Math.min(1, (1 - t) * 1.4);
        ctx.fillStyle = t < 0.4 ? "#f7b23b" : t < 0.75 ? "#ec7a3a" : "#cf3a24";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // physics
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        if (p.ember) {
          p.vx += Math.sin((p.life + p.x) * 0.05) * 0.02;
          const dx = p.x - e.px;
          const dy = p.y - e.py;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 0.1) {
            const push = (1 - dist / 130) * 0.9;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }
          p.vx *= 0.97;
          p.vy = p.vy * 0.985 - 0.012;
        } else {
          // flames lean toward a nearby pointer, like a draught
          if (Math.abs(e.py - spring) < r * 2.2) p.vx += Math.max(-0.08, Math.min(0.08, (e.px - cx) * 0.0004));
          p.vy *= 0.99;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.life >= p.max || p.y < -20) particles.splice(i, 1);
      }
      if (particles.length > 900) particles.splice(0, particles.length - 900);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [engine, mouthRef]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-20 size-full" />;
}
