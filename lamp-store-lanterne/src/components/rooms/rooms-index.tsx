"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { motion } from "motion/react";
import { ArrowRight, Lightbulb, Moon, Sun } from "lucide-react";

import { SplitHeading } from "@/components/ui/primitives";
import { products } from "@/lib/products";
import { roomName, roomVibes, themeVars, type RoomVibe } from "@/lib/room-vibes";
import { useTapMode } from "@/lib/use-tap-mode";
import { cn } from "@/lib/utils";

export function RoomsIndex() {
  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-14 sm:px-8 sm:pt-20">
          <p className="animate-fade-up mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ink-3">
            <span className="h-px w-8 bg-ink/30" /> Rooms
          </p>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SplitHeading as="h1" play stagger={0.06} text={"Six rooms,\nsix kinds of light."} className="font-display text-[clamp(3rem,7.4vw,7rem)] leading-[0.9] tracking-[-0.045em]" />
            <p className="animate-fade-up max-w-sm text-lg leading-relaxed text-ink-2" style={{ animationDelay: "0.4s", animationDuration: "0.8s" }}>
              A kitchen at 7 am needs something very different from a bedroom at 11 pm. Step into a room to see how we&apos;d light it.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-paper pb-24 sm:pb-32">
        <ul className="mx-auto grid max-w-[1600px] gap-4 px-4 sm:px-8 md:grid-cols-2">
          {roomVibes.map((r, i) => {
            const count = products.filter((p) => p.rooms.includes(r.id)).length;
            return (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8% 0px" }}
                transition={{ delay: (i % 2) * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                <RoomCard room={r} count={count} />
              </motion.li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

/**
 * One room. On desktop, hovering lights it up and clicking anywhere steps
 * inside. On phones and low-end devices the photo is a light switch: tap it to
 * light the room, then tap the name or arrow to step inside.
 */
function RoomCard({ room: r, count }: { room: RoomVibe; count: number }) {
  const tapMode = useTapMode();
  const [lit, setLit] = React.useState(false);
  const name = roomName(r.id);
  return (
    <div data-lit={lit} style={themeVars(r.theme)} className={cn("group relative overflow-hidden rounded-[32px] bg-[var(--room-bg)] p-3 text-[var(--room-fg)]", r.dark && "grain")}>
      <Link href={`/rooms/${r.id}/`} aria-label={`${name}: ${r.vibe}`} className="absolute inset-0 z-0 rounded-[32px]" />
      <div className="pointer-events-none relative aspect-[16/10] overflow-hidden rounded-[24px]">
        {/* dusk version, then a lit copy that fades in on hover, keyboard focus or tap */}
        <Image src={r.image.src} alt="" fill sizes="(min-width: 768px) 48vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04] group-data-[lit=true]:scale-[1.04]" style={{ filter: r.filters.off }} />
        <Image
          src={r.image.src}
          alt={r.image.alt}
          fill
          sizes="(min-width: 768px) 48vw, 100vw"
          className="object-cover opacity-0 transition-[opacity,transform] duration-[1400ms] ease-out group-focus-within:opacity-100 group-hover:scale-[1.04] group-hover:opacity-100 group-data-[lit=true]:scale-[1.04] group-data-[lit=true]:opacity-100"
          style={{ filter: r.filters.on }}
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur">
          {r.dark ? <Moon size={12} /> : <Sun size={12} />} {r.time}
        </span>
        {tapMode ? (
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur">
            <Lightbulb size={12} /> {lit ? "Tap the name to step inside" : "Tap to light it"}
          </span>
        ) : (
          <span className="absolute bottom-4 right-4 hidden rounded-full bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur transition-opacity group-hover:opacity-0 [@media(hover:hover)]:inline">
            Hover to light it
          </span>
        )}
      </div>
      {tapMode && (
        <button
          type="button"
          onClick={() => setLit((v) => !v)}
          aria-pressed={lit}
          aria-label={`${lit ? "Dim" : "Light"} the ${name.toLowerCase()}`}
          className="absolute inset-x-3 top-3 z-10 aspect-[16/10] rounded-[24px]"
        />
      )}
      <div className="pointer-events-none relative flex items-end justify-between gap-4 px-3 pb-3 pt-6">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--room-accent)]">
            {r.vibe} · {r.kelvin.toLocaleString("en-US")} K · {count} pieces
          </p>
          <p className="mt-2 font-display text-[clamp(2.4rem,4vw,3.6rem)] leading-none tracking-[-0.04em]">{name}</p>
          <p className="mt-2 font-display text-xl italic text-[var(--room-muted)]">{r.headline}</p>
        </div>
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[var(--room-accent)] text-[var(--room-on-accent)] transition-transform duration-500 group-hover:-rotate-45 group-data-[lit=true]:-rotate-45">
          <ArrowRight size={22} />
        </span>
      </div>
    </div>
  );
}
