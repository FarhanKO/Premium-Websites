import type { Metadata } from "next";

import { ShopViewFromUrl } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "Shop all",
  alternates: { canonical: "shop/" },
  description: "Plant-based cleansers, oils, creams, balms and ritual sets, filtered by step, scent and price.",
};

export default function ShopPage() {
  return <ShopViewFromUrl />;
}
