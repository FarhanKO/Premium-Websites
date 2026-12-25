import { cn } from "@/lib/utils";

export type ButtonVariant = "ink" | "outline" | "light" | "light-solid" | "brass" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

// Plain function (no "use client") so server components can style links too.
// Square corners and tracked capitals: the house style is a printed card, not an app.
export function buttonClasses({ variant = "ink", size = "md", className }: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "group/btn relative isolate inline-flex select-none items-center justify-center gap-3 overflow-hidden whitespace-nowrap font-sans font-medium uppercase transition-[background-color,color,border-color,opacity] duration-500 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-40",
    "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:transition-transform before:duration-700 before:ease-[var(--ease-out-expo)] hover:before:scale-x-100",
    size === "sm" && "h-10 px-5 text-[10.5px] tracking-[0.26em]",
    size === "md" && "h-12 px-7 text-[11px] tracking-[0.28em]",
    size === "lg" && "h-14 px-9 text-[11.5px] tracking-[0.3em]",
    variant === "ink" && "bg-ink text-ivory before:bg-brass",
    variant === "brass" && "bg-brass text-ivory before:bg-ink",
    variant === "outline" && "border border-ink/25 text-ink before:bg-ink hover:border-ink hover:text-ivory",
    variant === "light" && "border border-white/60 text-white before:bg-white hover:text-ink",
    variant === "light-solid" && "bg-white text-ink before:bg-ivory-2",
    variant === "ghost" && "px-0 text-ink before:hidden hover:text-brass",
    className,
  );
}
