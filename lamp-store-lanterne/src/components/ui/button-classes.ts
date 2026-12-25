import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "ember" | "outline" | "ghost" | "light";
export type ButtonSize = "sm" | "md" | "lg";

// Plain function (no "use client") so server components can style links too.
export function buttonClasses({ variant = "primary", size = "md", className }: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium tracking-tight transition-[background-color,color,box-shadow,transform] duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
    size === "sm" && "h-9 px-4 text-sm",
    size === "md" && "h-11 px-6 text-[15px]",
    size === "lg" && "h-14 px-8 text-base",
    variant === "primary" && "bg-ink text-paper hover:bg-night-3",
    variant === "ember" && "bg-ember text-night shadow-[0_0_0_0_rgba(224,137,58,0)] hover:bg-ember-2 hover:shadow-[0_0_40px_-4px_rgba(243,180,110,0.65)]",
    variant === "outline" && "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
    variant === "ghost" && "text-ink hover:bg-ink/5",
    variant === "light" && "border border-paper/25 text-paper hover:bg-paper hover:text-night",
    className,
  );
}
