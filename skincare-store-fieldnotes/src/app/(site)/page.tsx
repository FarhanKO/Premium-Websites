import type { Metadata } from "next";

import { Hero } from "@/components/home/hero";
import { DailyEdit, MarqueeStrip, PromiseStrip, Quote, Rituals, Story, StoreFaq } from "@/components/home/sections";
import { publicReviewsForHome } from "@/server/reviews";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const reviews = await publicReviewsForHome();
  return (
    <>
      <Hero />
      <PromiseStrip />
      <MarqueeStrip />
      <DailyEdit />
      <Story />
      <Rituals />
      <Quote reviews={reviews} />
      <StoreFaq />
    </>
  );
}
