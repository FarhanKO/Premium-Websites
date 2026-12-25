import { ExperiencesView } from "@/components/experiences/experiences-view";
import { Offers } from "@/components/home/offers";
import { PageHero } from "@/components/site/page-hero";
import { film } from "@/lib/media";
import { words } from "@/lib/story";
import { loadLive } from "@/server/live";
import { pageMeta } from "@/server/page";

export const generateMetadata = () => pageMeta("experiences", "Experiences & offers", "experiences/");

export default async function ExperiencesPage() {
  await loadLive();
  const w = words("experiences");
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
        film={film.riviera}
        imageAlt="Yachts in a Riviera marina seen from the air"
      />
      <ExperiencesView />
      <Offers index="II" />
    </>
  );
}
