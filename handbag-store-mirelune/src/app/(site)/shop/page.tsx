import type { Metadata } from "next";

import { ShopViewFromUrl } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "All pieces",
  alternates: { canonical: "shop/" },
  description: "Leather handbags, clothes, jewellery and accessories, by colour, size, occasion and price.",
};

export default function ShopPage() {
  return <ShopViewFromUrl />;
}
