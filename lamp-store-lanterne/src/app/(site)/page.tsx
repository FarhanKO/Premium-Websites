import type { Metadata } from "next";

import { Clothesline } from "@/components/home/clothesline";
import { Hero } from "@/components/home/hero";
import { MarqueeStrip } from "@/components/home/marquee-strip";
import { FeaturedGrid, Lookbook, Process, Reviews, ShopByRoom, StoreFaq } from "@/components/home/sections";
import { SeeItLit } from "@/components/home/see-it-lit";
import { publicReviewsForHome } from "@/server/reviews";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const reviews = await publicReviewsForHome();
  return (
    <>
      <Hero />
      <MarqueeStrip />
      <Clothesline />
      <FeaturedGrid />
      <ShopByRoom />
      <SeeItLit />
      <Process />
      <Lookbook />
      <Reviews reviews={reviews} />
      <StoreFaq />
    </>
  );
}
