import { DiningView } from "@/components/dining/dining-view";
import { PageHero } from "@/components/site/page-hero";
import { film } from "@/lib/media";
import { words } from "@/lib/story";
import { loadLive } from "@/server/live";
import { pageMeta } from "@/server/page";

export const generateMetadata = () => pageMeta("dining", "Dining", "dining/");

export default async function DiningPage() {
  await loadLive();
  const w = words("dining");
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
        film={film.kitchen}
        imageAlt="A chef plating a first course"
      />
      <DiningView />
    </>
  );
}
