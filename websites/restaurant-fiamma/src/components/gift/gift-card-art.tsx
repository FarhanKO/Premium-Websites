import { FlameMark } from "@/components/ui/primitives";
import type { GiftDesign } from "@/lib/events";
import { site } from "@/lib/site";
import { cn, formatPrice } from "@/lib/utils";

const designs: Record<GiftDesign, { bg: string; ink: string; accent: string; pattern?: string }> = {
  pomodoro: { bg: "bg-tomato", ink: "text-card", accent: "text-card" },
  basilico: { bg: "bg-basil", ink: "text-card", accent: "text-basil-3/80" },
  lino: { bg: "linen", ink: "text-tomato", accent: "text-ink-3", pattern: "stripes" },
  notte: { bg: "bg-ink", ink: "text-saffron", accent: "text-paper/60" },
};

/** The printed gift card, drawn in CSS so every design and amount previews live. */
export function GiftCardArt({
  design,
  amount,
  label,
  to,
  from,
  code,
  className,
}: {
  design: GiftDesign;
  amount: number;
  label?: string;
  to?: string;
  from?: string;
  code?: string;
  className?: string;
}) {
  const d = designs[design];
  return (
    <div
      className={cn(
        "@container relative aspect-[1.6/1] w-full overflow-hidden rounded-[22px] p-[6%] shadow-[0_40px_80px_-36px_rgba(60,40,20,0.7)]",
        d.bg,
        d.ink,
        className,
      )}
    >
      {d.pattern === "stripes" && (
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-[14%] h-[16%]"
          style={{ background: "linear-gradient(to bottom, var(--color-tomato) 0 38%, transparent 38% 62%, var(--color-tomato) 62% 72%, transparent 72%)" }}
        />
      )}
      {design === "notte" && (
        <div aria-hidden className="absolute -right-[20%] -top-[40%] size-[90%] rounded-full bg-saffron/15 blur-2xl" />
      )}
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            <FlameMark className={cn("h-[1.6em] w-[1.15em]", design === "lino" ? "[--color-paper:var(--color-card)]" : "[--color-paper:currentColor] opacity-90")} />
            <span className="font-condensed text-[clamp(1.4rem,4.2cqw,2.2rem)] font-extrabold uppercase leading-none">{site.name}</span>
          </div>
          <span className={cn("font-mono text-[10px] uppercase tracking-[0.2em]", d.accent)}>Gift card</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3">
          <div className="min-w-0">
            {label ? (
              <p className="max-w-[18ch] font-serif text-[clamp(1.2rem,3vw,1.9rem)] italic leading-tight">{label}</p>
            ) : (
              <p className="font-condensed text-[clamp(3rem,9vw,5.2rem)] font-extrabold leading-none">{formatPrice(amount)}</p>
            )}
            {(to || from) && (
              <p className={cn("mt-1 truncate text-sm", d.accent)}>
                {to && <>For {to}</>}
                {to && from && " · "}
                {from && <>from {from}</>}
              </p>
            )}
          </div>
          {code && <p className={cn("shrink-0 font-mono text-xs tracking-[0.12em]", d.accent)}>{code}</p>}
        </div>
      </div>
    </div>
  );
}
