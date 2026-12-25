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
      <h1 className="font-condensed text-[clamp(3rem,7vw,5.6rem)] font-extrabold uppercase leading-[0.86] text-tomato">{p.title}</h1>
      {!p.reviewed && <p className="mt-6 rounded-2xl bg-saffron-3/70 p-4 text-sm">Draft: this page hasn&apos;t been checked and approved by the restaurant yet.</p>}
      <div className="mt-8 text-ink-2">
        {blocks.map((b, i) => {
          if (b.startsWith("## ")) return <h2 key={i} className="mb-2 mt-9 text-xl font-semibold text-ink">{b.slice(3)}</h2>;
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
