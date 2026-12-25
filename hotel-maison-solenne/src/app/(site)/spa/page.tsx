import { PageHero } from "@/components/site/page-hero";
import { SpaView } from "@/components/spa/spa-view";
import { film } from "@/lib/media";
import { words } from "@/lib/story";
import { loadLive } from "@/server/live";
import { pageMeta } from "@/server/page";

export const generateMetadata = () => pageMeta("spa", "Spa", "spa/");

export default async function SpaPage() {
  await loadLive();
  const w = words("spa");
  return (
    <>
      <PageHero
        eyebrow={w.eyebrow ?? ""}
        title={
          <>
            {w.title} {w.accent && <em>{w.accent}</em>}
          </>
        }
        intro={w.body}
        film={film.shade}
        imageAlt="Leaf shadows moving across a limestone wall"
      />
      <SpaView />
    </>
  );
}
