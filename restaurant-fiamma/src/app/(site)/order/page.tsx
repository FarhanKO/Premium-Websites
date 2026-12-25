import type { Metadata } from "next";

import { OrderView } from "@/components/order/order-view";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Order online",
  description: "Order wood-fired pizza, fresh pasta and tiramisù for pickup or delivery.",
};

export default function OrderPage() {
  return (
    <>
      <PageHero
        eyebrow="Pickup & delivery"
        title="Dinner"
        accent="at home"
        intro="Pizzas are boxed straight out of the oven and pasta is packed so it doesn't go soggy. Order now for as soon as possible, or pick a time later this week."
      />
      <OrderView />
    </>
  );
}
