import { cn } from "@/lib/utils";

/** The Mirelune logo. Set its size with a height class and its colour with a text class. */
export function Logo({ mark, className }: { mark?: boolean; className?: string }) {
  return <span aria-hidden className={cn(mark ? "logo-m" : "logo", "text-clay", className)} />;
}
