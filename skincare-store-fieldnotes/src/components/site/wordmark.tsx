import { cn } from "@/lib/utils";

/** The logo. It's drawn as text, so it stays sharp and takes the colour around it. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("block w-max font-display text-[30px] font-medium leading-[0.8] tracking-[-0.065em]", className)}>
      fieldnotes{" "}
      <span className="mt-2.5 block pl-0.5 font-sans text-[11px] font-medium uppercase leading-none tracking-[0.17em]">botanical studio</span>
    </span>
  );
}
