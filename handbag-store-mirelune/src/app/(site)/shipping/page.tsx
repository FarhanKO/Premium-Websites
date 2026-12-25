import type { Metadata } from "next";
import Link from "next/link";

import { HelpSection } from "@/components/site/help-section";
import { PageIntro } from "@/components/site/page-intro";
import { days, shippingFaqs } from "@/lib/help";
import { HOME_COUNTRY, shippingMethods, site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { loadLive } from "@/server/live";

export const metadata: Metadata = {
  title: "Shipping",
  alternates: { canonical: "shipping/" },
  description: "Delivery times and prices for Mirelune orders in Bangladesh and abroad.",
};

export default async function ShippingPage() {
  await loadLive();
  const zones = [
    { id: "home" as const, title: HOME_COUNTRY, note: "Orders are processed within a business day. You’ll get an email with a tracking number once yours is on its way." },
    { id: "abroad" as const, title: "Other countries", note: "Please allow 24 to 48 hours for processing, excluding weekends. Import duties and taxes aren’t included in the total." },
  ];
  return (
    <>
      <PageIntro title="Shipping">
        Every piece is packed with care, so it arrives quickly, safely and in perfect condition. Standard and international shipping are free on orders over {formatPrice(site.freeShippingThreshold)}.
      </PageIntro>
      <div className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-10 sm:pb-28">
        <div className="grid gap-6 md:grid-cols-2">
          {zones.map((z) => (
            <section key={z.id} className="rounded-lg bg-paper-2 p-7 sm:p-9">
              <h2 className="font-display text-h2">{z.title}</h2>
              <dl className="mt-6 divide-y divide-ink/12 border-y border-ink/12">
                {shippingMethods.filter((m) => m.zone === z.id).map((m) => (
                  <div key={m.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
                    <dt className="font-bold">{m.name}</dt>
                    <dd className="text-ink-2">{days(m)}, {formatPrice(m.price)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 leading-relaxed text-ink-2">{z.note}</p>
            </section>
          ))}
        </div>
        <div className="mt-20 sm:mt-28">
          <HelpSection title="Other questions" items={shippingFaqs()} image="https://images.unsplash.com/photo-1573376670774-4427757f7963" alt="A wrapped box ready to send" />
        </div>
        <p className="mt-16 text-center text-lg text-ink-2">
          Changed your mind? Read about <Link href="/refunds/" className="underline underline-offset-4 hover:text-wine">returns and refunds</Link>.
        </p>
      </div>
    </>
  );
}
