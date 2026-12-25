"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { useUI } from "@/lib/store";

const LinenScene = dynamic(() => import("./linen-scene"), { ssr: false });

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The hero tablecloth. A static CSS linen with the same stripes renders first
 * (and stays for reduced-motion or no-WebGL visitors); the WebGL cloth fades
 * in over it once loaded.
 */
export function LinenBackdrop() {
  const [enabled, setEnabled] = React.useState(false);

  React.useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !hasWebGL()) {
      // nothing to wait for: the CSS linen is the final look
      useUI.getState().setClothReady();
      return;
    }
    // Safari has no requestIdleCallback
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setEnabled(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setEnabled(true), 200);
    return () => clearTimeout(id);
  }, []);

  return (
    <div aria-hidden data-linen className="absolute inset-0 overflow-hidden">
      <div
        className="linen absolute inset-0"
        style={{
          backgroundImage: [
            "linear-gradient(to bottom, transparent 2.4%, var(--color-tomato) 2.4% 2.8%, transparent 2.8% 3.6%, var(--color-tomato) 3.6% 4%, transparent 4%)",
            "linear-gradient(to top, transparent 0.6%, var(--color-tomato) 0.6% 3.4%, transparent 3.4% 5.6%, var(--color-tomato) 5.6% 6.4%, transparent 6.4% 7.6%, var(--color-tomato) 7.6% 8.4%, transparent 8.4%)",
            "repeating-linear-gradient(0deg, rgba(120,100,70,.045) 0 1px, transparent 1px 3px)",
            "repeating-linear-gradient(90deg, rgba(120,100,70,.04) 0 1px, transparent 1px 4px)",
          ].join(","),
        }}
      />
      {enabled && (
        <div className="absolute inset-0 animate-[fade-in_1.2s_ease_forwards] opacity-0">
          <LinenScene />
        </div>
      )}
      <style>{`@keyframes fade-in { to { opacity: 1; } }`}</style>
    </div>
  );
}
