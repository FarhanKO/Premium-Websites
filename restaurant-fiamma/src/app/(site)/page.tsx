import { Chef, Spaces } from "@/components/home/chef";
import { DayClock } from "@/components/home/day-clock";
import { Gather } from "@/components/home/gather";
import { Hero } from "@/components/home/hero";
import { Ingredients } from "@/components/home/ingredients";
import { Manifesto } from "@/components/home/manifesto";
import { Marquee } from "@/components/home/marquee";
import { Reviews } from "@/components/home/reviews";
import { Signatures } from "@/components/home/signatures";
import { SpecialsDeck } from "@/components/home/specials-deck";
import { VisitStrip } from "@/components/home/visit-strip";
import { publicReviewsForHome } from "@/server/reviews";

export default async function HomePage() {
  const reviews = await publicReviewsForHome();
  return (
    <>
      <Hero />
      <Marquee />
      <Manifesto />
      <Signatures />
      <Ingredients />
      <SpecialsDeck />
      <DayClock />
      <Chef />
      <Spaces />
      <Reviews reviews={reviews} />
      <Gather />
      <VisitStrip />
    </>
  );
}
