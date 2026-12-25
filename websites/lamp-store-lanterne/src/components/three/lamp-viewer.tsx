"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useInView } from "motion/react";

import { cn } from "@/lib/utils";
import type { LampSceneProps } from "./lamp-scene";

const LampScene = dynamic(() => import("./lamp-scene"), { ssr: false });

class WebGLBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

let webglSupport: boolean | null = null;
function supportsWebGL() {
  if (webglSupport === null) {
    try {
      const c = document.createElement("canvas");
      webglSupport = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
const noopSubscribe = () => () => {};

export function LampViewer({
  className,
  fallback,
  paused = false,
  hold = false,
  ...props
}: Omit<LampSceneProps, "active"> & {
  className?: string;
  fallback?: React.ReactNode;
  paused?: boolean;
  /** Download three.js but don't start WebGL yet (e.g. while the landing intro plays). */
  hold?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const near = useInView(ref, { margin: "200px" });
  const seen = useInView(ref, { margin: "200px", once: true });
  const webgl = React.useSyncExternalStore(noopSubscribe, supportsWebGL, () => true);

  // Fetch three.js once the browser is idle after first load, so it doesn't
  // compete with the page's own scripts for the first seconds.
  const [idle, setIdle] = React.useState(false);
  React.useEffect(() => {
    if (!seen || idle) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(
      () => {
        void import("./lamp-scene");
        setIdle(true);
      },
      { timeout: 1200 },
    );
    return () => cancel(id);
  }, [seen, idle]);
  // Starting WebGL (shader compile, first render) is the heavy part: wait for `hold` to clear.
  const mounted = seen && idle && !hold;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-[1400ms]"
        style={{
          opacity: props.on ? 1 : 0.18,
          background: "radial-gradient(42% 46% at 50% 58%, rgba(243,180,110,0.38), rgba(224,137,58,0.08) 55%, transparent 75%)",
        }}
      />
      {mounted && webgl ? (
        <WebGLBoundary fallback={fallback}>
          {/* Feather the canvas edges so the lit floor never shows a hard border. */}
          <div className="absolute inset-0 [mask-image:radial-gradient(closest-side_at_50%_46%,#000_70%,transparent_100%)]">
            <LampScene {...props} active={near && !paused} />
          </div>
        </WebGLBoundary>
      ) : mounted ? (
        fallback
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <span className="size-2 animate-ping rounded-full bg-ember-2" />
        </div>
      )}
    </div>
  );
}
