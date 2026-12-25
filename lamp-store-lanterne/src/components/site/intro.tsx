"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform } from "motion/react";

import { INTRO_STORAGE_KEY } from "@/lib/site";
import { useUI } from "@/lib/store";

const WORD = "Lanterne";
const ease = [0.76, 0, 0.24, 1] as const;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Timeline in ms from first paint. The CSS classes in globals.css use the same numbers.
const T = { lightOn: 800, kelvinFor: 1900, lettersAt: 1350, lettersSpread: 1300, handOver: 2900 };

// Deterministic "dust" drifting through the beam.
const motes = Array.from({ length: 18 }, (_, i) => ({
  left: 30 + ((i * 37) % 40),
  top: 8 + ((i * 53) % 70),
  size: 1 + (i % 3),
  duration: 7 + (i % 5) * 1.3,
  delay: -((i * 0.9) % 7),
}));

// Read once: the attribute flips to "done" mid-exit and must not hide the curtain early.
let initialMode: string | null = null;
const getMode = () => (initialMode ??= document.documentElement.dataset.intro ?? "skip");
const getServerMode = () => "play";
const noopSubscribe = () => () => {};

function pageReady() {
  const loaded = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
  // Never hold visitors for long: slow images can finish loading behind the curtain.
  return Promise.race([Promise.all([loaded, document.fonts?.ready]), wait(2800)]);
}

/**
 * Landing intro: a pendant drops in and swings, its bulb flickers on while a
 * colour-temperature counter warms to 2,700 K, the wordmark brightens from
 * the centre outward, then a curtain lifts onto the site.
 *
 * Whether it plays is decided before first paint by the inline script in the
 * root layout (`html[data-intro]`). The visual timeline is plain CSS so it
 * starts on first paint, even before this component's JavaScript has loaded;
 * on hydration the counter and hand-over sync to the CSS clock.
 */
export function Intro() {
  const setIntroDone = useUI((s) => s.setIntroDone);
  const mode = React.useSyncExternalStore(noopSubscribe, getMode, getServerMode);
  const [phase, setPhase] = React.useState<"play" | "exit" | "gone">("play");
  const skipRef = React.useRef<() => void>(() => {});
  const rootRef = React.useRef<HTMLDivElement>(null);

  const kelvin = useMotionValue(1000);
  const kelvinText = useTransform(kelvin, (v) => `${Math.round(v).toLocaleString("en-US")} K`);
  const progress = useTransform(kelvin, [1000, 2700], ["0%", "100%"]);

  const finish = React.useCallback(() => {
    document.documentElement.dataset.intro = "done";
    setIntroDone();
  }, [setIntroDone]);

  React.useEffect(() => {
    // Hydration renders with the server snapshot ("play"), so check the real mode here.
    if (getMode() !== "play") {
      finish();
      return;
    }
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {}

    const root = rootRef.current;
    const clock = () => Number(document.timeline.currentTime ?? performance.now());
    // When did the CSS timeline start? Use the drop animation's start time.
    const cssStart = root?.getAnimations({ subtree: true }).find((a) => (a as CSSAnimation).animationName === "intro-drop")?.startTime;
    const t0 = typeof cssStart === "number" ? cssStart : clock();
    const elapsed = () => clock() - t0;

    let cancelled = false;
    let frame = 0;
    const tick = () => {
      const x = Math.min(1, Math.max(0, (elapsed() - T.lightOn) / T.kelvinFor));
      kelvin.set(1000 + 1700 * (1 - Math.pow(1 - x, 5)));
      if (x < 1 && !cancelled) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const exit = () => {
      if (cancelled) return;
      cancelled = true;
      cancelAnimationFrame(frame);
      kelvin.set(2700);
      // Jump every finite intro animation to its end state. Leave the dust
      // drifting, and never fast-forward the failsafe fade (it would make the
      // curtain vanish instead of lifting).
      root?.getAnimations({ subtree: true }).forEach((a) => {
        if (a.effect?.getTiming().iterations === Infinity) return;
        if ((a as CSSAnimation).animationName === "intro-failsafe") return;
        a.finish();
      });
      setPhase("exit");
      setTimeout(finish, 380);
    };
    skipRef.current = exit;

    const ready = pageReady();
    Promise.all([wait(Math.max(0, T.handOver - elapsed())), ready]).then(exit);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [kelvin, finish]);

  if (mode !== "play" || phase === "gone") return null;

  return (
    <motion.div
      ref={rootRef}
      id="intro"
      role="status"
      aria-label="Loading Lanterne"
      className="fixed inset-0 z-[200] overflow-hidden bg-night text-paper"
      initial={false}
      animate={phase === "exit" ? { y: "-100%" } : { y: "0%" }}
      transition={{ duration: 1.15, ease }}
      onAnimationComplete={() => phase === "exit" && setPhase("gone")}
    >
      <motion.div
        aria-hidden
        className="grain absolute inset-0"
        initial={false}
        animate={phase === "exit" ? { y: "45vh", opacity: 0.4 } : { y: "0vh", opacity: 1 }}
        transition={{ duration: 1.15, ease }}
      >
        {/* warm ambient wash once the bulb is on */}
        <div className="intro-light absolute inset-0">
          <div
            className="absolute inset-0 opacity-75"
            style={{ background: "radial-gradient(55% 45% at 50% 36%, rgba(224,137,58,0.32), rgba(224,137,58,0.06) 55%, transparent 75%)" }}
          />
        </div>

        {/* pendant: drops in on its cord, then cord, shade, glow and beam swing together from the ceiling */}
        <div className="intro-drop absolute left-1/2 top-[-100vh] w-0">
          <div className="intro-swing flex w-0 flex-col items-center" style={{ transformOrigin: "50% 100vh" }}>
            <div className="h-[calc(100vh+24vh)] w-px bg-gradient-to-b from-paper/0 via-paper/35 to-paper/60" />
            <div className="relative w-[clamp(120px,15vw,200px)]">
              <svg viewBox="0 0 200 118" className="relative z-10 block w-full overflow-visible">
                <defs>
                  <linearGradient id="intro-brass" x1="0" x2="1">
                    <stop offset="0" stopColor="#5c4324" />
                    <stop offset="0.32" stopColor="#e6c78d" />
                    <stop offset="0.5" stopColor="#b8935a" />
                    <stop offset="1" stopColor="#3d2c17" />
                  </linearGradient>
                  <radialGradient id="intro-inner" cx="50%" cy="20%" r="75%">
                    <stop offset="0" stopColor="#fff6e2" />
                    <stop offset="0.6" stopColor="#f3b46e" />
                    <stop offset="1" stopColor="#e0893a" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect x="93" y="0" width="14" height="16" rx="3" fill="url(#intro-brass)" />
                <path d="M100 14 C46 14 9 60 4 106 L196 106 C191 60 154 14 100 14 Z" fill="url(#intro-brass)" />
                <ellipse cx="100" cy="106" rx="96" ry="8" fill="#140f0a" />
                <ellipse className="intro-light" cx="100" cy="106" rx="96" ry="8" fill="url(#intro-inner)" />
                <circle className="intro-light" cx="100" cy="108" r="11" fill="#fff7e8" />
              </svg>

              {/* bulb halo */}
              <div className="intro-light pointer-events-none absolute left-1/2 top-[88%] size-[min(70vmin,560px)] -translate-x-1/2 -translate-y-1/2">
                <div
                  className="size-full rounded-full opacity-90"
                  style={{ background: "radial-gradient(circle, rgba(255,236,205,0.95) 0%, rgba(243,180,110,0.4) 9%, rgba(224,137,58,0.12) 26%, transparent 55%)" }}
                />
              </div>

              {/* beam with drifting dust */}
              <div className="intro-light pointer-events-none absolute left-1/2 top-[88%] h-[90vh] w-[min(120vw,1400px)] -translate-x-1/2">
                <div
                  className="relative size-full opacity-90 blur-[6px]"
                  style={{
                    clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)",
                    background: "linear-gradient(to bottom, rgba(255,220,171,0.5), rgba(243,180,110,0.16) 45%, rgba(224,137,58,0) 85%)",
                  }}
                >
                  {motes.map((m, i) => (
                    <span
                      key={i}
                      className="absolute rounded-full bg-ember-3"
                      style={{
                        left: `${m.left}%`,
                        top: `${m.top}%`,
                        width: m.size,
                        height: m.size,
                        animation: `mote ${m.duration}s ease-in-out ${m.delay}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* wordmark, lit from the centre outward */}
        <div className="absolute inset-x-0 top-[57vh] text-center sm:top-[55vh]">
          <p className="font-display text-[clamp(3.6rem,15vw,11rem)] leading-none tracking-[-0.05em] [text-shadow:0_0_60px_rgba(243,180,110,0.35)]">
            {WORD.split("").map((ch, i) => (
              <Letter key={i} char={ch} index={i} total={WORD.length + 1} />
            ))}
            <Letter char="." index={WORD.length} total={WORD.length + 1} className="text-ember" />
          </p>
          <p className="intro-tagline mt-5 font-mono text-[11px] uppercase tracking-[0.32em] text-ember-2/90">Light, made to linger</p>
        </div>

        {/* corners */}
        <div
          className="absolute inset-x-0 top-0 flex justify-between px-5 pt-5 font-mono text-[10px] uppercase tracking-[0.24em] text-paper/55 sm:px-8 sm:pt-7"
          style={{ animation: "fade-in 0.8s ease-out both" }}
        >
          <span>Lanterne / Lighting studio</span>
          <span className="hidden sm:inline">Collection AW—2026</span>
        </div>

        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 sm:pb-8" style={{ animation: "fade-in 0.8s ease-out 0.2s both" }}>
          <div className="flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-paper/55">
            <span>
              Warming the filament
              <motion.span className="mt-1 block font-display text-3xl normal-case tracking-tight text-paper tabular-nums sm:text-4xl">{kelvinText}</motion.span>
            </span>
            <span className="hidden sm:block">Hand-spun · Dimmable · Warm</span>
          </div>
          <div className="mt-4 h-px w-full bg-paper/10">
            <motion.div className="h-px bg-gradient-to-r from-ember to-ember-2" style={{ width: progress }} />
          </div>
        </div>
      </motion.div>

      {/* glowing edge that leads the curtain as it lifts */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ember-2 to-transparent shadow-[0_0_30px_6px_rgba(243,180,110,0.55)]" />

      {phase === "play" && (
        <button
          type="button"
          onClick={() => skipRef.current()}
          className="absolute bottom-[4.5rem] right-5 rounded-full border border-paper/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-paper/60 transition hover:border-paper/40 hover:text-paper sm:bottom-[5.5rem] sm:right-8"
        >
          Skip intro
        </button>
      )}
    </motion.div>
  );
}

function Letter({ char, index, total, className }: { char: string; index: number; total: number; className?: string }) {
  const center = (total - 1) / 2;
  // Centre letters light first; the outermost start half a spread later.
  const start = (Math.abs(index - center) / center) * 0.5;
  const delay = (T.lettersAt + start * T.lettersSpread) / 1000;
  return (
    <span className={`intro-letter inline-block ${className ?? ""}`} style={{ animationDelay: `${delay}s` }}>
      {char}
    </span>
  );
}
