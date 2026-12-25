import type { Metadata } from "next";

import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { Eyebrow } from "@/components/ui/primitives";
import { paymentMethods } from "@/server/payments";
import { getSettings } from "@/server/settings";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage() {
  return (
    <div className="pt-28 lg:pt-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Eyebrow>Almost there</Eyebrow>
        <h1 className="mt-3 font-condensed text-[clamp(3.4rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.85] text-tomato">Checkout</h1>
      </div>
      <CheckoutFlow methods={paymentMethods()} bdtRate={Number((await getSettings()).bdt_rate)} />
    </div>
  );
}
