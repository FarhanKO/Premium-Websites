import { ContactView } from "@/components/contact/contact-view";
import { PageHero } from "@/components/site/page-hero";
import { img } from "@/lib/media";
import { words } from "@/lib/story";
import { loadLive } from "@/server/live";
import { pageMeta } from "@/server/page";

export const generateMetadata = () => pageMeta("contact", "Contact", "contact/");

export default async function ContactPage() {
  await loadLive();
  const w = words("contact");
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
        image={img.balustrade}
        imageAlt="A white stone balustrade above the sea"
        tall={false}
      />
      <ContactView />
    </>
  );
}
