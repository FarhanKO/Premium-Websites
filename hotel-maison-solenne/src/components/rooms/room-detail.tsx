"use client";

import Link from "next/link";

import { BookingBar } from "@/components/book/booking-bar";
import { PageHero } from "@/components/site/page-hero";
import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Container, SectionMark } from "@/components/ui/primitives";
import { Image as ZoomImage, ImageZoom } from "@/components/unlumen-ui/image-zoom";
import { TextReveal } from "@/components/unlumen-ui/text-reveal";
import { sized } from "@/lib/media";
import { rooms, type Room } from "@/lib/rooms";
import { formatPrice } from "@/lib/utils";

import { FloorPlan } from "./floor-plan";
import { RoomCard } from "./rooms-view";

export function RoomDetail({ room }: { room: Room }) {
  const others = rooms.filter((r) => r.slug !== room.slug).slice(0, 4);
  const pictures = room.images.slice(1, 4);
  return (
    <>
      <PageHero eyebrow={[room.french, room.kind].filter(Boolean).join(" · ")} title={room.name} intro={room.summary} image={room.images[0].src} imageAlt={room.images[0].alt}>
        <div className="flex flex-wrap items-end gap-8">
          <p>
            <span className="eyebrow block text-white/70">From</span>
            <span className="font-display text-3xl tabular">{formatPrice(room.rate)}</span>
            <span className="text-[13px] text-white/70"> / night, breakfast included</span>
          </p>
          <Link href={`/book?room=${room.slug}`} className={buttonClasses({ variant: "light-solid", size: "lg" })}>
            Reserve <Arrow />
          </Link>
        </div>
      </PageHero>

      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <SectionMark index="I" label="The room" />
          <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <TextReveal as="p" staggerDelay={0.012} className="font-display text-[clamp(1.6rem,2.8vw,2.6rem)] leading-[1.22]" text={room.story} />
            <dl className="grid grid-cols-2 gap-px self-start border border-line bg-line">
              {[
                ["Size", `${room.size} m²`],
                ["View", room.view],
                ["Sleeps", `${room.sleeps} guests`],
                ["Bed", room.beds],
                ["Where", room.floor],
                ["In the house", room.keys === 1 ? "One of a kind" : `${room.keys} like it`],
              ].map(([k, v]) => (
                <div key={k} className="bg-ivory p-5">
                  <dt className="eyebrow text-[9.5px] text-ink-3">{k}</dt>
                  <dd className="mt-2 text-[15px]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {pictures.length > 0 && <section className="bg-ivory pb-24 lg:pb-32">
        <Container wide>
          <div className={pictures.length === 3 ? "grid gap-4 md:grid-cols-[1.4fr_1fr] md:grid-rows-2" : "grid gap-4 md:grid-cols-2"}>
            {pictures.map((im, i) => (
              <figure key={im.src} className={i === 0 && pictures.length === 3 ? "md:row-span-2" : ""}>
                <div className={i === 0 && pictures.length === 3 ? "aspect-[4/5] md:aspect-auto md:h-full" : "aspect-[16/10]"}>
                  {/* Unlumen image zoom: hover to look closer, click to hold */}
                  <ImageZoom zoomScale={1.8} aria-label={im.alt}>
                    <ZoomImage src={sized(im.src, i === 0 ? 1400 : 1000)} alt={im.alt} />
                  </ImageZoom>
                </div>
                <figcaption className="eyebrow mt-3 text-[10px] text-ink-3">{im.alt}</figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>}

      <section className="bg-ivory-2 py-24 lg:py-32">
        <Container>
          <div className="grid gap-16 lg:grid-cols-2">
            <div>
              <SectionMark index="II" label="Particulars" />
              <ul className="mt-10 space-y-5">
                {room.highlights.map((h) => (
                  <li key={h} className="font-display flex gap-5 text-[clamp(1.4rem,2.2vw,1.9rem)] leading-snug">
                    <span aria-hidden className="mt-[0.7em] h-px w-8 shrink-0 bg-brass" />
                    {h}
                  </li>
                ))}
              </ul>
              <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-line pt-8 text-[14.5px] text-ink-2 sm:grid-cols-2">
                {room.amenities.map((a) => (
                  <li key={a} className="border-b border-line pb-3">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            {room.plan && (
              <div>
                <SectionMark index="III" label="The plan" />
                <div className="mt-10 border border-line bg-ivory p-6 sm:p-10">
                  <FloorPlan room={room} plan={room.plan} />
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-ivory py-24 lg:py-32">
        <Container>
          <p className="eyebrow text-ink-3">Availability</p>
          <p className="font-display mt-4 max-w-2xl text-[clamp(2rem,4vw,3.6rem)] leading-[1.04]">
            Choose your dates for the <em>{room.name}</em>
          </p>
          <BookingBar room={room.slug} className="mt-10" />
        </Container>
      </section>

      <section className="border-t border-line bg-ivory py-24 lg:py-32">
        <Container>
          <SectionMark label="Elsewhere in the house" />
          <div className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2 xl:grid-cols-4">
            {others.map((r) => (
              <RoomCard key={r.slug} room={r} index={rooms.indexOf(r)} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
