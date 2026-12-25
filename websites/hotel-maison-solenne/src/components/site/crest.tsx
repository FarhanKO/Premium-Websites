import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The house seal: a ring of lettering around its initial, drawn in hairlines so it prints in one colour. */
export function Crest({ className, title = site.name }: { className?: string; title?: string }) {
  const id = "crest-ring";
  return (
    <svg viewBox="0 0 120 120" className={cn("block", className)} role="img" aria-label={title}>
      <defs>
        <path id={id} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="0.75" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="0.5" />
      <text fill="currentColor" style={{ fontFamily: "var(--font-sans)", fontSize: 8.4, letterSpacing: "0.42em", fontWeight: 500 }}>
        <textPath href={`#${id}`} startOffset="0">
          {[site.name, site.place, site.established, ""].join(" · ").toUpperCase()}
        </textPath>
      </text>
      <text
        x="60"
        y="73"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", fontSize: 40, fontStyle: "italic" }}
      >
        {site.short.charAt(0)}
      </text>
    </svg>
  );
}

/** Wordmark for the header and footer. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display inline-flex flex-col items-center leading-none", className)}>
      <span className="text-[19px] uppercase tracking-[0.34em] [margin-right:-0.34em]">{site.short}</span>
      <span className="eyebrow mt-1.5 text-[8.5px] tracking-[0.5em] opacity-70 [margin-right:-0.5em]">Since {site.established}</span>
    </span>
  );
}
