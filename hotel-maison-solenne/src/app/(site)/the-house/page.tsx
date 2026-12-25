import { HouseView } from "@/components/house/house-view";
import { PageHero } from "@/components/site/page-hero";
import { img } from "@/lib/media";
import { words } from "@/lib/story";
import { loadLive } from "@/server/live";
import { pageMeta } from "@/server/page";

export const generateMetadata = () => pageMeta("the-house", "The House", "the-house/");

export default async function HousePage() {
  await loadLive();
  const w = words("the-house");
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
        image={img.facade}
        imageAlt="The white Belle Époque façade among palms"
      />
      <HouseView />
    </>
  );
}
