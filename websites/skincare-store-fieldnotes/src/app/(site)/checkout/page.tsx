import type { Metadata } from "next";

import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { COUNTRIES } from "@/server/app";
import { paymentMethods } from "@/server/payments";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const { bdt_rate } = await getSettings();
  return <CheckoutFlow methods={paymentMethods()} bdtRate={Number(bdt_rate)} countries={COUNTRIES} />;
}
