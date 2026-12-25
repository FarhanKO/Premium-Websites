import { ArchReveal } from "@/components/home/arch-reveal";
import { Chapters } from "@/components/home/chapters";
import { DiningFeature } from "@/components/home/dining-feature";
import { ExperiencesRail } from "@/components/home/experiences-rail";
import { Hero } from "@/components/home/hero";
import { Offers } from "@/components/home/offers";
import { Overture } from "@/components/home/overture";
import { RoomsRing } from "@/components/home/rooms-ring";
import { SpaFeature } from "@/components/home/spa-feature";
import { Voices } from "@/components/home/voices";
import { loadLive } from "@/server/live";
import { publicReviewsForHome } from "@/server/reviews";

export const metadata = { alternates: { canonical: "./" } };

export default async function Home() {
  const [reviews] = await Promise.all([publicReviewsForHome(), loadLive()]);
  return (
    <>
      <Hero />
      <Overture />
      <Chapters />
      <RoomsRing />
      <ArchReveal />
      <DiningFeature />
      <SpaFeature />
      <ExperiencesRail />
      <Voices reviews={reviews} />
      <Offers />
    </>
  );
}
