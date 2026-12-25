"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { OpenStatus } from "@/components/site/open-status";
import { buttonClasses } from "@/components/ui/button-classes";
import { SectionTitle } from "@/components/ui/primitives";
import { HarbourMap } from "@/components/visit/harbour-map";
import { fullAddress, hoursTable, phoneHref, site } from "@/lib/site";
import { formatTime } from "@/lib/utils";

export function VisitStrip() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-28 sm:px-8 lg:px-12 lg:pb-36">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <SectionTitle eyebrow="Find us" title={`${site.address.street.replace(/^\d+\s*/, "")},`} accent="find us" />
          <div className="mt-6">
            <OpenStatus />
          </div>
          <p className="mt-6 text-lg">{fullAddress()}</p>
          <p className="mt-1 text-ink-2">
            <a href={phoneHref()} className="hover:text-tomato">
              {site.phone}
            </a>{" "}
            ·{" "}
            <a href={`mailto:${site.email}`} className="hover:text-tomato">
              {site.email}
            </a>
          </p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {hoursTable.map((row) => (
              <div key={row.day} className="flex justify-between gap-4 py-2.5 text-[15px]">
                <dt className="font-medium">{row.name}</dt>
                <dd className="text-right text-ink-2">
                  {row.sessions.length ? row.sessions.map((s) => `${formatTime(s.open)} – ${formatTime(s.close)}`).join("  ·  ") : "Closed"}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/reserve/" className={buttonClasses()}>
              Book a table
            </Link>
            <Link href="/visit/" className={buttonClasses({ variant: "outline" })}>
              Getting here <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <HarbourMap className="aspect-[600/420] self-start" />
      </div>
    </section>
  );
}
