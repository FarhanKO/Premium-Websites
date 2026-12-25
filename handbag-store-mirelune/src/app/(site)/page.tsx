import type { Metadata } from "next";

import { Hero } from "@/components/home/hero";
import { Craft, Featured, LookbookTeaser, Sketch, Voices } from "@/components/home/sections";
import { Intro } from "@/components/site/intro";
import { publicReviewsForHome } from "@/server/reviews";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const reviews = await publicReviewsForHome();
  return (
    <>
      <Intro />
      <Hero />
      <Featured />
      <Craft />
      <LookbookTeaser />
      <Voices reviews={reviews} />
      <Sketch />
    </>
  );
}
