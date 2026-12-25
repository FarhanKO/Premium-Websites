"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, Container } from "@/components/ui/primitives";
import { rooms, type Room } from "@/lib/rooms";
import { cn, formatPrice } from "@/lib/utils";

const kinds = ["All", "Room", "Suite", "Pavilion"] as const;
const views = ["Any view", "Sea", "Garden", "Cliff"] as const;
const parties = [1, 2, 3, 4] as const;

export function RoomsView() {
  const [kind, setKind] = React.useState<(typeof kinds)[number]>("All");
  const [view, setView] = React.useState<(typeof views)[number]>("Any view");
  const [guests, setGuests] = React.useState<number>(2);

  const list = rooms.filter((r) => (kind === "All" || r.kind === kind) && (view === "Any view" || r.view === view) && r.sleeps >= guests);

  return (
    <Container className="py-20 lg:py-28">
      <div className="flex flex-col gap-6 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between">
        <Filter label="Type" options={kinds.map((k) => ({ value: k, label: k === "All" ? "All" : `${k}s` }))} value={kind} onChange={(v) => setKind(v as typeof kind)} />
        <Filter label="View" options={views.map((v) => ({ value: v, label: v }))} value={view} onChange={(v) => setView(v as typeof view)} />
        <Filter label="Guests" options={parties.map((p) => ({ value: String(p), label: p === 4 ? "4+" : String(p) }))} value={String(guests)} onChange={(v) => setGuests(Number(v))} />
        <p className="eyebrow text-ink-3" aria-live="polite">
          {list.length} of {rooms.length} categories
        </p>
      </div>

      <motion.ul layout className="mt-14 grid gap-x-8 gap-y-20 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((r, i) => (
            <motion.li
              key={r.slug}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={cn(i % 2 === 1 && "md:mt-28")}
            >
              <RoomCard room={r} index={rooms.indexOf(r)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {list.length === 0 && (
        <div className="py-20 text-center">
          <p className="font-display text-3xl">Nothing matches quite so precisely.</p>
          <p className="mt-3 text-ink-2">Our reservations team can join neighbouring rooms for larger families.</p>
          <button type="button" onClick={() => {
              setKind("All");
              setView("Any view");
              setGuests(2);
            }} className={buttonClasses({ variant: "outline", className: "mt-6" })}>
            Clear filters
          </button>
        </div>
      )}
    </Container>
  );
}

function Filter({ label, options, value, onChange }: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2" role="radiogroup" aria-label={label}>
      <span className="eyebrow text-[10px] text-ink-3">{label}</span>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("relative pb-1 text-[14px] transition-colors", value === o.value ? "text-ink" : "text-ink-3 hover:text-ink")}
        >
          {o.label}
          {value === o.value && <motion.span layoutId={`filter-${label}`} className="absolute inset-x-0 bottom-0 h-px bg-ink" />}
        </button>
      ))}
    </div>
  );
}

export function RoomCard({ room, index }: { room: Room; index: number }) {
  return (
    <article className="group">
      <Link href={`/rooms/${room.slug}`} className="block" aria-hidden tabIndex={-1}>
        <div className="relative aspect-[4/5] overflow-hidden bg-stone">
          <Image src={room.images[0].src} alt={room.images[0].alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" />
          {room.images[1] && <Image src={room.images[1].src} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
          <span className="font-display absolute left-5 top-4 text-[15px] italic text-white text-shadow-soft">0{index + 1}</span>
        </div>
      </Link>
      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-ink-3">{room.french}</p>
          <h2 className="font-display mt-2 text-[clamp(1.9rem,3vw,2.7rem)] leading-[1.02]">
            <Link href={`/rooms/${room.slug}`} className="link-line">
              {room.name}
            </Link>
          </h2>
        </div>
        <p className="shrink-0 pt-1 text-right">
          <span className="eyebrow block text-[9.5px] text-ink-3">From</span>
          <span className="font-display text-2xl tabular">{formatPrice(room.rate)}</span>
        </p>
      </div>
      <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-2">{room.summary}</p>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-4 text-[13px] text-ink-3">
        <span>{room.size} m²</span>
        <span>{room.view} view</span>
        <span>Sleeps {room.sleeps}</span>
        <span>{room.beds}</span>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/rooms/${room.slug}`} className={buttonClasses({ variant: "outline", size: "sm" })}>
          Discover
        </Link>
        <Link href={`/book?room=${room.slug}`} className={buttonClasses({ size: "sm" })}>
          Check dates <Arrow className="w-5" />
        </Link>
      </div>
    </article>
  );
}
