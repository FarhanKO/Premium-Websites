import type { Metadata } from "next";
import Link from "next/link";

import { MenuView } from "@/components/menu/menu-view";
import { PageHero } from "@/components/site/page-hero";
import { buttonClasses } from "@/components/ui/button-classes";

export const metadata: Metadata = {
  title: "Menu",
  description: "Wood-fired pizza, hand-rolled pasta, mains from the embers, desserts and a natural wine list. Filter by vegetarian, vegan and gluten-free.",
};

export default function MenuPage() {
  return (
    <>
      <PageHero
        eyebrow="Menu · changes with the seasons"
        title="The"
        accent="menu"
        intro="Everything is made here, from the dough to the gelato. Tap any dish for allergens and wine pairings. The ones marked + can be ordered for pickup."
      >
        <div className="no-print flex flex-wrap gap-3">
          <Link href="/reserve/" className={buttonClasses({ size: "lg" })}>
            Book a table
          </Link>
          <Link href="/order/" className={buttonClasses({ size: "lg", variant: "outline" })}>
            Order for pickup
          </Link>
        </div>
      </PageHero>
      <MenuView />
    </>
  );
}
