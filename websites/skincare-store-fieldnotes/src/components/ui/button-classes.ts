import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "clay" | "outline" | "ghost" | "light";
export type ButtonSize = "sm" | "md" | "lg";

// Plain function (no "use client") so server components can style links too.
export function buttonClasses({ variant = "primary", size = "md", className }: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden font-medium transition-[background-color,color,box-shadow,transform] duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
    size === "sm" && "h-9 px-4 text-sm",
    size === "md" && "h-11 px-6 text-sm",
    size === "lg" && "h-13 px-7 text-[15px]",
    variant === "primary" && "bg-forest text-paper hover:bg-forest-3 hover:-translate-y-0.5",
    variant === "clay" && "bg-clay-2 text-ink hover:bg-clay-3",
    variant === "outline" && "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
    variant === "ghost" && "text-ink hover:bg-ink/5",
    variant === "light" && "border border-paper/25 text-paper hover:bg-paper hover:text-ink",
    className,
  );
}
