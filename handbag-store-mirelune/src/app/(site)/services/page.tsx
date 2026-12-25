import type { Metadata } from "next";
import Link from "next/link";

import { PageIntro } from "@/components/site/page-intro";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { loadLive } from "@/server/live";

export const metadata: Metadata = {
  title: "Our services",
  alternates: { canonical: "services/" },
  description: "Personal styling, delivery, returns and support from Mirelune.",
};

export default async function ServicesPage() {
  await loadLive();
  const services = [
    { title: "Personal styling", text: "Tell us about an occasion or a piece you already own, and we’ll suggest what to wear with it. It’s free, and we reply by email.", href: "/contact/?about=styling", link: "Ask for styling help" },
    { title: "Free shipping", text: `Standard and international shipping are free on all orders over ${formatPrice(site.freeShippingThreshold)}. Every parcel is tracked.`, href: "/shipping/", link: "See delivery times" },
    { title: "Easy returns", text: "Orders in Bangladesh can come back within 6 days. If something is faulty, we’ll put it right wherever you are.", href: "/refunds/", link: "Read how returns work" },
    { title: "Personal support", text: "A person reads every message and writes back. You can also follow or cancel an order yourself, without an account.", href: "/account/", link: "Find your order" },
  ];
  return (
    <>
      <PageIntro title="Our services" image="https://images.unsplash.com/photo-1753162660552-57cfdc75dff0" alt="Garments being made in a bright atelier">
        A little extra care, before and after you buy.
      </PageIntro>
      <div className="mx-auto grid max-w-[1200px] gap-x-16 gap-y-12 px-5 py-20 sm:px-10 sm:py-28 md:grid-cols-2">
        {services.map((s) => (
          <section key={s.title} className="border-t border-clay pt-6">
            <h2 className="font-display text-h2">{s.title}</h2>
            <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-ink-2">{s.text}</p>
            <Link href={s.href} className="mt-5 inline-block border-b border-current pb-0.5 font-bold hover:text-wine">{s.link}</Link>
          </section>
        ))}
      </div>
    </>
  );
}
