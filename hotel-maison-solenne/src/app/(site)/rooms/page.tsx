import { RoomsView } from "@/components/rooms/rooms-view";
import { PageHero } from "@/components/site/page-hero";
import { img } from "@/lib/media";
import { words } from "@/lib/story";
import { loadLive } from "@/server/live";
import { pageMeta } from "@/server/page";

export const generateMetadata = () => pageMeta("rooms", "Rooms & Suites", "rooms/");

export default async function RoomsPage() {
  await loadLive();
  const w = words("rooms");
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
        image={img.openWindowSea}
        imageAlt="French windows open onto the sea and pine-covered hills"
      />
      <RoomsView />
    </>
  );
}
