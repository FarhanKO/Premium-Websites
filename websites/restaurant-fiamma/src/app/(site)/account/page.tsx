import type { Metadata } from "next";

import { AccountView } from "@/components/account/account-view";
import { Eyebrow } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "My bookings",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <div className="pt-28 lg:pt-32">
      <div className="mx-auto mb-10 max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Eyebrow>Saved in this browser</Eyebrow>
        <h1 className="mt-3 font-condensed text-[clamp(3.4rem,9vw,7.5rem)] font-extrabold uppercase leading-[0.84] text-tomato">
          My bookings <span className="font-serif text-[0.5em] font-normal normal-case italic text-ink">& orders</span>
        </h1>
      </div>
      <AccountView />
    </div>
  );
}
