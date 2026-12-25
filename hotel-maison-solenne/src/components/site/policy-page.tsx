import { getPolicy } from "@/server/settings";

/** A policy written in the admin: "## " starts a heading, "- " a list item, a blank line a new paragraph. */
export async function PolicyPage({ id }: { id: string }) {
  const p = await getPolicy(id);
  const blocks = p.body.split(/\n{2,}/).flatMap((b) => {
    const lines = b.trim().split("\n");
    return lines[0].startsWith("## ") ? [lines[0], lines.slice(1).join("\n")].filter(Boolean) : [b.trim()];
  });
  return (
    <article className="mx-auto max-w-3xl px-5 pb-28 pt-32 sm:px-8 lg:pt-40">
      <h1 className="font-display text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.98]">{p.title}</h1>
      {!p.reviewed && <p className="mt-6 border-l border-brass bg-brass-3/50 p-4 text-[14px]">Draft: this page hasn&apos;t been checked and approved by the hotel yet.</p>}
      <div className="mt-8 text-ink-2">
        {blocks.map((b, i) => {
          if (b.startsWith("## ")) return <h2 key={i} className="font-display mb-2 mt-10 text-[26px] text-ink">{b.slice(3)}</h2>;
          const lines = b.split("\n");
          if (lines.every((l) => l.startsWith("- ")))
            return (
              <ul key={i} className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed">
                {lines.map((l) => <li key={l}>{l.slice(2)}</li>)}
              </ul>
            );
          return <p key={i} className="mt-3 whitespace-pre-line leading-relaxed">{b}</p>;
        })}
      </div>
    </article>
  );
}
