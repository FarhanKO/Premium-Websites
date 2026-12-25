import { Eyebrow } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

/** Shared top-of-page heading for inner pages. */
export function PageHero({
  eyebrow,
  title,
  accent,
  intro,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden border-b border-line", className)}>
      <div
        aria-hidden
        className="linen absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(to top, transparent 7%, var(--color-tomato) 7% 9%, transparent 9% 11%, var(--color-tomato) 11% 11.6%, transparent 11.6%), repeating-linear-gradient(0deg, rgba(120,100,70,.045) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(120,100,70,.04) 0 1px, transparent 1px 4px)",
        }}
      />
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 pb-24 pt-36 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12 lg:pb-28 lg:pt-44">
        <div className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-5 font-condensed text-[clamp(3.8rem,10vw,9rem)] font-extrabold uppercase leading-[0.82] text-tomato">
            {title}
            {accent && (
              <>
                {" "}
                <span className="font-serif text-[0.6em] font-normal normal-case italic leading-none tracking-normal text-ink">{accent}</span>
              </>
            )}
          </h1>
          {intro && <div className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 text-pretty">{intro}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
