"use client";

import * as React from "react";
import { motion } from "motion/react";

import { site } from "@/lib/site";
import { cn, hashString } from "@/lib/utils";

import { FlameMark } from "./primitives";

/** Barcode bars derived from the code, so each ticket looks unique. */
function Barcode({ value }: { value: string }) {
  const bars = React.useMemo(() => {
    const out: number[] = [];
    let h = hashString(value);
    for (let i = 0; i < 42; i++) {
      h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
      out.push(1 + (h % 3));
    }
    return out;
  }, [value]);
  let x = 0;
  return (
    <svg viewBox="0 0 168 40" className="h-10 w-full" aria-hidden preserveAspectRatio="none">
      {bars.map((w, i) => {
        const rect = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="40" fill="currentColor" /> : null;
        x += w + 1;
        return rect;
      })}
    </svg>
  );
}

export function ReceiptRow({ label, value, strong }: { label: React.ReactNode; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={cn("flex items-baseline gap-2", strong && "font-semibold")}>
      <span className="shrink-0">{label}</span>
      <span className="flex-1 -translate-y-1 border-b border-dotted border-ink/30" aria-hidden />
      <span className="shrink-0 text-right">{value}</span>
    </div>
  );
}

export function ReceiptRule() {
  return <div className="my-3 border-t border-dashed border-ink/35" aria-hidden />;
}

/**
 * A thermal printer that feeds out a paper ticket (the Brewns "receipt" idea).
 * Content is real text, so it's readable by screen readers and copyable.
 */
export function Receipt({ code, heading, children, className }: { code: string; heading: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative mx-auto w-full max-w-[360px]", className)}>
      {/* printer body */}
      <div className="relative z-10 rounded-[22px] bg-[#e9e0cf] p-3 shadow-[0_24px_40px_-24px_rgba(60,40,20,0.6),inset_0_2px_0_rgba(255,255,255,0.6)]">
        <div className="flex items-center justify-between px-2 pb-2">
          <div className="flex items-center gap-1.5 text-tomato-deep">
            <FlameMark className="h-4 w-3 [--color-paper:#e9e0cf]" />
            <span className="font-condensed text-sm font-extrabold uppercase tracking-wide">{site.name}</span>
          </div>
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">
            <motion.span
              className="size-1.5 rounded-full bg-basil-2"
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 0.6, repeat: 4 }}
            />
            Printing
          </span>
        </div>
        <div className="h-3 rounded-full bg-[#2a2420] shadow-[inset_0_2px_3px_rgba(0,0,0,0.6)]" />
      </div>

      {/* paper feeding out of the slot */}
      <div className="relative -mt-2 overflow-hidden px-5 pb-6">
        <motion.div
          initial={{ y: "-100%" }}
          animate={{ y: ["-100%", "-62%", "-60%", "-24%", "-22%", "0%"] }}
          transition={{ duration: 2.4, times: [0, 0.35, 0.45, 0.8, 0.88, 1], ease: "linear" }}
          className="receipt-paper relative px-6 pb-9 pt-6 font-mono text-[12.5px] leading-relaxed text-ink shadow-[0_18px_30px_-18px_rgba(60,40,20,0.45)]"
        >
          <div className="text-center">
            <p className="font-condensed text-3xl font-extrabold uppercase leading-none tracking-wide text-tomato">{site.name}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-ink-3">{site.address.street}</p>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em]">{heading}</p>
            <p className="mt-1 text-2xl font-semibold tracking-[0.12em]">{code}</p>
          </div>
          <ReceiptRule />
          {children}
          <ReceiptRule />
          <div className="text-ink">
            <Barcode value={code} />
          </div>
          <p className="mt-3 text-center text-[11px] uppercase tracking-[0.2em] text-ink-3">Grazie · a presto</p>
        </motion.div>
      </div>
    </div>
  );
}
