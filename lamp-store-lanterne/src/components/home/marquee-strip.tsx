const items = [
  "Hand-spun aluminium",
  "Warm 2700 K dimmable LEDs",
  "5-year warranty",
  "Free returns for 30 days",
  "Carbon-neutral shipping",
  "Made in small batches",
];

export function MarqueeStrip() {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-paper/10 bg-night py-5 text-paper" aria-label="Store promises">
      <div className="flex w-max animate-marquee [--marquee-duration:45s] hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {row.map((item, i) => (
              <li key={i} className="flex items-center whitespace-nowrap px-6 font-display text-2xl italic tracking-tight text-paper/85 sm:text-3xl">
                {item}
                <span className="ml-12 text-base not-italic text-ember">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
