import type { Metadata } from "next";

import { ShopViewFromUrl } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "Shop all lighting",
  alternates: { canonical: "shop/" },
  description: "Pendants, table lamps, floor lamps, wall lights and desk lamps, filtered by room, finish and price.",
};

export default function ShopPage() {
  return <ShopViewFromUrl />;
}
