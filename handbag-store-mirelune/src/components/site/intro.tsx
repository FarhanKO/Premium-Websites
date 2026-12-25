import { Logo } from "@/components/site/logo";

const WORDS = "Where excellence meets production".split(" ");

/** The opening. All of its timing is in globals.css. */
export function Intro() {
  return (
    <div className="intro" aria-hidden>
      <div className="intro-mark">
        <Logo className="h-28 sm:h-36" />
      </div>
      <p className="intro-words font-display text-lg tracking-wider sm:text-2xl">
        {WORDS.map((w, i) => (
          <span key={w} style={{ "--i": i } as React.CSSProperties}>
            {w}
            {i < WORDS.length - 1 && <>&nbsp;</>}
          </span>
        ))}
      </p>
    </div>
  );
}
