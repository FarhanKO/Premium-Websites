"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { GiftCardArt } from "@/components/gift/gift-card-art";
import { useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { SectionTitle } from "@/components/ui/primitives";
import { Tilt } from "@/components/unlumen-ui/primitives/tilt";
import { events, seatsLeft, upcomingDates } from "@/lib/events";
import { formatDate, formatTime, pluralize } from "@/lib/utils";

export function Gather() {
  const now = useNow();
  const upcoming = now
    ? events
        .flatMap((e) => upcomingDates(e, now, 1).map((date) => ({ event: e, date })))
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .slice(0, 3)
    : [];

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <div className="grid gap-16 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle eyebrow="Coming up" title="Classes &" accent="suppers" />
            <Link href="/events/" className={buttonClasses({ variant: "outline", className: "self-start" })}>
              All events <ArrowRight size={16} />
            </Link>
          </div>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {(upcoming.length ? upcoming : events.slice(0, 3).map((e) => ({ event: e, date: null }))).map(({ event, date }) => {
              const left = date ? seatsLeft(event, date) : null;
              return (
                <li key={event.id}>
                  <Link href={`/events/#${event.id}`} className="group grid grid-cols-[72px_1fr_auto] items-center gap-5 py-5">
                    <div className="relative size-[72px] overflow-hidden rounded-2xl bg-paper-2">
                      <Image src={event.image} alt="" fill sizes="72px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">
                        {date ? `${formatDate(date)} · ${formatTime(event.start)}` : event.kicker}
                      </p>
                      <p className="mt-1 text-xl font-semibold leading-tight group-hover:text-tomato">{event.name}</p>
                      {left !== null && (
                        <p className={left <= 3 ? "mt-1 text-sm font-medium text-tomato" : "mt-1 text-sm text-ink-3"}>
                          {left === 0 ? "Sold out" : left <= 3 ? `Only ${pluralize(left, "seat")} left` : `${left} seats left`}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="hidden font-serif text-2xl italic sm:inline">${event.price}</span>
                      <span className="grid size-10 place-items-center rounded-full border border-line transition-colors group-hover:border-tomato group-hover:bg-tomato group-hover:text-card">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-[28px] bg-tomato-3/60 p-7 sm:p-10">
          <div>
            <SectionTitle eyebrow="Gift cards" title="Give a" accent="good dinner" />
            <p className="mt-5 max-w-sm text-lg text-ink-2">Any amount, or an experience like the chef&apos;s counter. Sent by email in seconds, valid for three years.</p>
          </div>
          <Tilt rotationFactor={10} className="mx-auto my-10 w-full max-w-sm [perspective:1000px]">
            <GiftCardArt design="pomodoro" amount={100} to="Giulia" from="Sam" />
          </Tilt>
          <Link href="/gift-cards/" className={buttonClasses({ className: "self-start" })}>
            Send a gift card <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
