import { getPolicy } from "@/server/settings";

/** A policy written in the admin: "## " starts a heading, "- " a list item, a blank line a new paragraph. */
export async function PolicyPage({ id }: { id: string }) {
  const p = await getPolicy(id);
  const blocks = p.body.split(/\n{2,}/).flatMap((b) => {
    const lines = b.trim().split("\n");
    return lines[0].startsWith("## ") ? [lines[0], lines.slice(1).join("\n")].filter(Boolean) : [b.trim()];
  });
  return (
    <article className="mx-auto max-w-3xl px-4 pb-28 pt-12 sm:px-8 sm:pt-16">
      <h1 className="font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.95] tracking-[-0.04em]">{p.title}</h1>
      {!p.reviewed && <p className="mt-6 rounded-2xl border border-ember/40 bg-ember-3/30 p-4 text-sm text-ink-2">Draft: this page hasn&apos;t been checked and approved by the store yet.</p>}
      <div className="mt-8 text-ink-2">
        {blocks.map((b, i) => {
          if (b.startsWith("## ")) return <h2 key={i} className="mb-2 mt-9 font-display text-2xl tracking-tight text-ink">{b.slice(3)}</h2>;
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
