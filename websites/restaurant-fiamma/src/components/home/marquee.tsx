import { cn } from "@/lib/utils";

const defaults = ["Hand-rolled pasta", "72-hour dough", "900°F oak oven", "Natural wine", "Open late Fri & Sat", "Kids eat free on Sundays"];

export function Marquee({ items = defaults, className, reverse = false }: { items?: string[]; className?: string; reverse?: boolean }) {
  const row = [...items, ...items];
  return (
    <div className={cn("relative overflow-hidden bg-tomato py-4 text-card", className)} aria-hidden>
      <div
        className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap [--marquee-duration:38s]"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8">
            {row.map((item, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-8 font-condensed text-3xl font-extrabold uppercase leading-none sm:text-4xl">
                {item}
                <svg viewBox="0 0 24 24" className="size-6 text-card/70">
                  <path d="M12 0l2.4 8.2L22 6l-5.6 6L22 18l-7.6-2.2L12 24l-2.4-8.2L2 18l5.6-6L2 6l7.6 2.2z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
