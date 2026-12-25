import { cn } from "@/lib/utils";

export type ButtonVariant = "tomato" | "ink" | "outline" | "ghost" | "cream" | "basil";
export type ButtonSize = "sm" | "md" | "lg";

// Plain function (no "use client") so server components can style links too.
export function buttonClasses({ variant = "tomato", size = "md", className }: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "group/btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-semibold tracking-tight transition-[background-color,color,box-shadow,transform,border-color] duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
    size === "sm" && "h-9 px-4 text-sm",
    size === "md" && "h-11 px-6 text-[15px]",
    size === "lg" && "h-14 px-8 text-base",
    variant === "tomato" && "bg-tomato text-card shadow-[0_10px_30px_-12px_rgba(207,58,36,0.7)] hover:bg-tomato-deep",
    variant === "ink" && "bg-ink text-paper hover:bg-ink-2",
    variant === "basil" && "bg-basil text-card hover:bg-[#344f2c]",
    variant === "outline" && "border-[1.5px] border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
    variant === "ghost" && "text-ink hover:bg-ink/5",
    variant === "cream" && "bg-card text-tomato hover:bg-paper",
    className,
  );
}
