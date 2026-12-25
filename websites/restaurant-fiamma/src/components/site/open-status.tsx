"use client";

import { GlowingBadge } from "@/components/unlumen-ui/glowing-badge";
import { getOpenState, weekdays } from "@/lib/site";
import { cn, formatTime } from "@/lib/utils";

import { useNow } from "./providers";

export function openLabel(now: Date) {
  const state = getOpenState(now);
  if (state.open) {
    return { open: true, text: `Open now · until ${formatTime(state.closesAt)}`, closingSoon: state.closingSoon };
  }
  if (!state.next) return { open: false, text: "Closed", closingSoon: false };
  const { daysAhead, day, session } = state.next;
  const when = daysAhead === 0 ? "today" : daysAhead === 1 ? "tomorrow" : weekdays[day];
  return { open: false, text: `Closed · opens ${when} ${formatTime(session.open)}`, closingSoon: false };
}

/** Live open/closed pill, computed from the visitor's clock. */
export function OpenStatus({ className, compact = false }: { className?: string; compact?: boolean }) {
  const now = useNow(60_000);
  if (!now) return <span className={cn("inline-block h-6 w-36 rounded-full bg-ink/5", className)} aria-hidden />;
  const label = openLabel(now);
  const text = compact ? (label.open ? "Open now" : "Closed now") : label.text;
  return (
    <GlowingBadge
      variant={label.open ? (label.closingSoon ? "warning" : "basil") : "neutral"}
      pulse={label.open}
      className={cn("whitespace-nowrap", !label.open && "bg-paper-2 text-ink-2", className)}
    >
      {text}
    </GlowingBadge>
  );
}
