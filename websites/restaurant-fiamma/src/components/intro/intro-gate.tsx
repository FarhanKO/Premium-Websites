"use client";

import * as React from "react";
import { animate, AnimatePresence, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, Flame } from "lucide-react";

import { useScrollLock } from "@/components/site/providers";
import { MagneticButton } from "@/components/unlumen-ui/magnetic-button";
import { site } from "@/lib/site";
import { useUI } from "@/lib/store";

import { INTRO_KEY } from "./intro-script";

import { FireCanvas, type FireEngine } from "./fire-canvas";
import { OvenArt } from "./oven-art";



/** The intro always runs at least this long so the oven has time to draw, and never blocks longer than the max. */
const MIN_MS = 2800;
const MAX_MS = 9000;

const statuses = ["Lighting the oak…", "Stretching the dough…", "Tearing the basil…", "Uncorking the Etna Rosso…", "Folding the napkins…", "Warming the plates…"];

export function IntroGate() {
  const intro = useUI((s) => s.intro);

  React.useEffect(() => {
    const seen = document.documentElement.dataset.intro === "seen";
    useUI.getState().setIntro(seen ? "done" : "playing");
  }, []);

  useScrollLock(intro === "playing" || intro === "revealing");

  // Keep keyboard focus inside the intro while it plays.
  React.useEffect(() => {
    if (intro !== "playing") return;
    const behind = Array.from(document.querySelectorAll<HTMLElement>("body > header, body > main, body > footer"));
    behind.forEach((el) => (el.inert = true));
    return () => behind.forEach((el) => (el.inert = false));
  }, [intro]);

  if (intro === "done") return null;
  return <IntroScene />;
}

/** One letter of the wordmark; it lifts and tilts toward a nearby pointer. */
function Letter({ char, index, px, py }: { char: string; index: number; px: MotionValue<number>; py: MotionValue<number> }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const y = useSpring(0, { stiffness: 260, damping: 16 });
  const rotate = useSpring(0, { stiffness: 260, damping: 16 });

  const follow = () => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = px.get() - (r.left + r.width / 2);
    const dy = py.get() - (r.top + r.height / 2);
    const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 300);
    y.set(-pull * r.height * 0.16);
    rotate.set(Math.max(-1, Math.min(1, dx / 300)) * pull * -9);
  };
  useMotionValueEvent(px, "change", follow);
  useMotionValueEvent(py, "change", follow);

  return (
    <span className="inline-block overflow-hidden pb-[0.02em]">
      <span className="intro-rise inline-block" style={{ animationDelay: `${0.15 + index * 0.07}s` }}>
        <motion.span ref={ref} className="inline-block" style={{ y, rotate }}>
          {char}
        </motion.span>
      </span>
    </span>
  );
}

function IntroScene() {
  const phase = useUI((s) => s.intro);
  const setIntro = useUI((s) => s.setIntro);
  const engine = React.useRef<FireEngine>({ progress: 0, stoke: 0, burst: 0, px: -999, py: -999 });
  const mouthRef = React.useRef<SVGPathElement>(null);

  const progress = useMotionValue(0);
  const smooth = useSpring(progress, { stiffness: 46, damping: 18, restDelta: 0.0005 });
  const temperature = useTransform(smooth, (v) => String(Math.round(Math.min(1, v) * 900)));
  const gauge = useTransform(smooth, (v) => `${Math.min(100, v * 100)}%`);
  const glow = useTransform(smooth, (v) => 0.2 + Math.min(1, v) * 0.6);
  const px = useMotionValue(-999);
  const py = useMotionValue(-999);

  const [ready, setReady] = React.useState(false);
  const [pct, setPct] = React.useState(0);
  const [status, setStatus] = React.useState(0);
  const [stokes, setStokes] = React.useState(0);
  const [stage, setStage] = React.useState<"idle" | "entering" | "leaving">("idle");
  const [skipped, setSkipped] = React.useState(false);

  // Clip paths are built from plain numbers so Motion can always interpolate them.
  const discR = useMotionValue(0);
  const discX = useMotionValue(0);
  const discY = useMotionValue(0);
  const discClip = useMotionTemplate`circle(${discR}px at ${discX}px ${discY}px)`;
  const wipe = useMotionValue(0);
  const gateClip = useMotionTemplate`inset(0% 0% ${wipe}% 0%)`;

  useMotionValueEvent(smooth, "change", (v) => {
    engine.current.progress = Math.min(1, v);
  });

  // Track what the page underneath actually needs: fonts, above-the-fold photos and the WebGL cloth.
  React.useEffect(() => {
    if (phase !== "playing") return;
    const start = performance.now();
    let fonts = false;
    document.fonts?.ready.then(() => (fonts = true));
    const images = Array.from(document.querySelectorAll<HTMLImageElement>("main img")).filter((img) => {
      if (!img.getClientRects().length) return false;
      const r = img.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0;
    });
    const needsCloth = !!document.querySelector("[data-linen]");

    const id = setInterval(() => {
      const elapsed = performance.now() - start;
      const loaded = images.filter((img) => img.complete).length;
      const real = 0.2 * (fonts ? 1 : 0) + 0.55 * (images.length ? loaded / images.length : 1) + 0.25 * (!needsCloth || useUI.getState().clothReady ? 1 : 0);
      const value = elapsed > MAX_MS ? 1 : Math.min(real, elapsed / MIN_MS);
      progress.set(value);
      setPct(Math.round(value * 100));
      if (value >= 1 && smooth.get() > 0.995) {
        setReady(true);
        clearInterval(id);
      }
    }, 100);
    const rotate = setInterval(() => setStatus((s) => (s + 1) % statuses.length), 1100);
    return () => {
      clearInterval(id);
      clearInterval(rotate);
    };
  }, [phase, progress, smooth]);

  const stoke = () => {
    engine.current.stoke = Math.min(1.5, engine.current.stoke + 0.75);
    engine.current.burst += 30;
    setStokes((n) => n + 1);
  };

  const finish = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    document.documentElement.dataset.intro = "seen";
    setIntro("done");
  };

  // the curtain lifts off the page; the hero starts rising underneath it
  const lift = (fast: boolean) => {
    setIntro("revealing");
    setStage("leaving");
    animate(wipe, 100, { duration: fast ? 0.65 : 1, ease: [0.76, 0, 0.24, 1], onComplete: finish });
  };

  const enter = () => {
    if (stage !== "idle") return;
    const r = mouthRef.current?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r ? r.top + r.height * 0.65 : window.innerHeight * 0.6;
    const far = Math.max(Math.hypot(x, y), Math.hypot(window.innerWidth - x, y), Math.hypot(x, window.innerHeight - y), Math.hypot(window.innerWidth - x, window.innerHeight - y));
    discX.set(x);
    discY.set(y);
    engine.current.stoke = 2;
    engine.current.burst += 70;
    setStage("entering");
    // stepping into the oven: a flame-red disc grows out of the mouth
    animate(discR, far + 40, { delay: 0.2, duration: 0.95, ease: [0.7, 0, 0.2, 1], onComplete: () => setTimeout(() => lift(false), 380) });
  };

  const skip = () => {
    if (stage !== "idle") return;
    setSkipped(true);
    lift(true);
  };

  // Enter steps inside once the oven is hot; Escape skips at any time.
  const keys = React.useRef({ enter, skip, ready });
  React.useEffect(() => {
    keys.current = { enter, skip, ready };
  });
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && keys.current.ready) keys.current.enter();
      if (e.key === "Escape") keys.current.skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${site.name}`}
      className="intro-gate fixed inset-0 z-[120] overflow-hidden bg-paper"
      style={{ clipPath: gateClip }}
      onPointerMove={(e) => {
        engine.current.px = e.clientX;
        engine.current.py = e.clientY;
        px.set(e.clientX);
        py.set(e.clientY);
      }}
      onPointerLeave={() => {
        engine.current.px = -999;
        engine.current.py = -999;
      }}
    >
      {/* linen and a warm glow that grows with the fire */}
      <div aria-hidden className="linen absolute inset-0" />
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-[58%] size-[min(120vw,1100px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ opacity: glow, background: "radial-gradient(closest-side, rgba(246,164,58,0.35), rgba(231,88,60,0.12) 55%, transparent)" }}
      />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-6 pt-20 sm:px-8">
        <h1 className="pointer-events-none select-none whitespace-nowrap font-condensed text-[min(27vw,30svh)] font-extrabold uppercase leading-[0.8] tracking-[-0.01em] text-tomato" aria-label={site.name}>
          {site.name.toUpperCase().split("").map((c, i) => (
            <Letter key={i} char={c} index={i} px={px} py={py} />
          ))}
        </h1>

        <button
          type="button"
          onClick={stoke}
          aria-label="Stoke the fire"
          className="group relative -mt-[min(9vw,10svh)] w-[min(88vw,56svh,560px)] cursor-pointer rounded-[40px] outline-none focus-visible:ring-2 focus-visible:ring-tomato focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
        >
          <OvenArt mouthRef={mouthRef} logsShake={stokes} className="w-full transition-transform duration-500 group-hover:-translate-y-1 group-active:translate-y-0.5" />
        </button>

        <div className="mt-6 flex w-full max-w-5xl flex-col items-center gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-3">{ready ? "The oven is ready" : "Heating the oven"}</p>
            <p className="mt-1 font-condensed text-6xl font-extrabold leading-none text-ink tabular-nums">
              <motion.span>{temperature}</motion.span>
              <span className="text-tomato">°F</span>
            </p>
            <div
              className="mx-auto mt-3 h-1.5 w-56 overflow-hidden rounded-full bg-ink/10 sm:mx-0"
              role="progressbar"
              aria-label="Loading the site"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <motion.div className="h-full rounded-full bg-gradient-to-r from-saffron to-tomato" style={{ width: gauge }} />
            </div>
            <p className="mt-3 h-6 font-serif text-xl italic text-ink-2" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.span
                  key={ready ? "ready" : status}
                  className="inline-block"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  {ready ? "La tavola è pronta." : statuses[status]}
                </motion.span>
              </AnimatePresence>
            </p>
          </div>

          <div className="flex min-h-[88px] flex-col items-center gap-2 sm:items-end">
            <AnimatePresence mode="wait">
              {ready ? (
                <motion.div key="cta" initial={{ opacity: 0, y: 16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="flex flex-col items-center gap-2 sm:items-end">
                  <MagneticButton
                    autoFocus
                    onClick={enter}
                    radius={160}
                    strength={0.35}
                    className="group/cta h-16 gap-3 rounded-full bg-tomato px-9 text-lg font-semibold text-card shadow-[0_18px_40px_-14px_rgba(207,58,36,0.75)] hover:bg-tomato-deep focus-visible:ring-tomato"
                  >
                    Step inside
                    <ArrowRight size={20} className="transition-transform group-hover/cta:translate-x-1" />
                  </MagneticButton>
                  <p className="text-xs text-ink-3 [@media(pointer:coarse)]:hidden">or press Enter</p>
                </motion.div>
              ) : (
                <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 1.2 }} className="flex items-center gap-2 text-sm text-ink-2">
                  <Flame size={16} className="animate-pulse text-tomato" />
                  <span className="[@media(pointer:coarse)]:hidden">Click</span>
                  <span className="hidden [@media(pointer:coarse)]:inline">Tap</span> the oven to stoke the fire
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <FireCanvas engine={engine} mouthRef={mouthRef} />

      {/* top bar */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-3">
          {site.address.area} · since {site.established}
        </p>
        <button type="button" onClick={skip} className="group flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink">
          Skip intro <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* the red "inside the oven" layer */}
      {stage !== "idle" && !skipped && (
        <motion.div aria-hidden className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-tomato text-card" style={{ clipPath: discClip }}>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6, ease: [0.23, 1, 0.32, 1] }} className="font-serif text-[clamp(3.5rem,11vw,9rem)] italic leading-none">
            Benvenuti.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.5 }} className="mt-4 font-mono text-xs uppercase tracking-[0.3em] text-card/75">
            {site.address.street} · {site.address.area}
          </motion.p>
        </motion.div>
      )}
    </motion.div>
  );
}
