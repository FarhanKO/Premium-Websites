"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, ArrowUpRight, Lightbulb, Moon, Plus, Sun, Thermometer } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { AppleSwitch } from "@/components/unlumen-ui/apple-switch";
import { SplitHeading } from "@/components/ui/primitives";
import { getProduct, products, type Room } from "@/lib/products";
import { getRoomVibe, nextRoom, roomName, themeVars, type Hotspot, type RoomVibe } from "@/lib/room-vibes";
import { useCart, useUI } from "@/lib/store";
import { useTapMode } from "@/lib/use-tap-mode";
import { cn, formatPrice } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

export function RoomView({ id }: { id: Room }) {
  const vibe = getRoomVibe(id)!;
  const name = roomName(id);
  const roomProducts = products.filter((p) => p.rooms.includes(id));
  const [lit, setLit] = React.useState(false);
  const tapMode = useTapMode();

  // Arrive at dusk, then the lamps come on. On phones and low-end devices the
  // room waits at dusk until the visitor taps to switch the lights on.
  React.useEffect(() => {
    if (tapMode) return;
    const t = setTimeout(() => setLit(true), 650);
    return () => clearTimeout(t);
  }, [tapMode]);

  return (
    <div style={themeVars(vibe.theme)} className="bg-[var(--room-bg)] text-[var(--room-fg)]">
      <section id="hero" className={cn("relative overflow-hidden", vibe.dark && "grain")}>
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[10%] top-[5%] h-[70vh] w-[70vh] rounded-full blur-[120px] transition-opacity duration-[1800ms]"
          style={{ background: `radial-gradient(circle, rgba(${vibe.glowColor},${vibe.dark ? 0.3 : 0.45}), transparent 65%)`, opacity: lit ? 1 : 0 }}
        />
        {/* Phone order: title, photo, details. Desktop: text left, photo right. */}
        <div className="relative mx-auto grid max-w-[1600px] gap-8 px-4 pb-16 pt-8 sm:px-8 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-0 lg:pb-20 lg:pt-12">
          <div className="lg:col-span-5 lg:row-start-1 lg:self-end">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[var(--room-muted)]">
              <Link href="/rooms/" className="hover:text-[var(--room-fg)]">
                Rooms
              </Link>
              <span className="mx-1.5">/</span>
              <span className="text-[var(--room-fg)]">{name}</span>
            </nav>
            <p className="animate-fade-up mb-5 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-[var(--room-accent)]" style={{ animationDuration: "0.7s" }}>
              {vibe.dark ? <Moon size={14} /> : <Sun size={14} />} {vibe.time} · {vibe.vibe}
            </p>
            <SplitHeading as="h1" play text={name} className="font-display text-[clamp(3.4rem,8vw,7.5rem)] leading-[0.88] tracking-[-0.045em]" />
            <p className="animate-fade-up mt-4 font-display text-[clamp(1.6rem,2.6vw,2.4rem)] italic leading-tight tracking-tight text-[var(--room-accent)]" style={{ animationDelay: "0.25s", animationDuration: "0.8s" }}>
              {vibe.headline}
            </p>
          </div>

          <div className="animate-scale-in lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center" style={{ animationDuration: "1.1s" }}>
            <RoomPhoto vibe={vibe} lit={lit} name={name} onTapToLight={tapMode && !lit ? () => setLit(true) : undefined} />
            <p className="mt-4 flex items-center justify-center gap-4 text-xs text-[var(--room-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-[var(--room-accent)]" /> In this photo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full border border-dashed border-[var(--room-fg)]" /> Where we&apos;d add light
              </span>
            </p>
          </div>

          <div className="lg:col-span-5 lg:row-start-2 lg:self-start">
            <p className="animate-fade-up max-w-md text-[17px] leading-relaxed text-[var(--room-muted)] lg:mt-6" style={{ animationDelay: "0.4s", animationDuration: "0.8s" }}>
              {vibe.intro}
            </p>

            <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.55s", animationDuration: "0.8s" }}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--room-line)] px-3.5 py-1.5 text-sm">
                <Thermometer size={14} className="text-[var(--room-accent)]" /> {vibe.kelvin.toLocaleString("en-US")} K
              </span>
              <span className="rounded-full border border-[var(--room-line)] px-3.5 py-1.5 text-sm">{roomProducts.length} pieces for this room</span>
              <span className="inline-flex items-center gap-2.5 rounded-full border border-[var(--room-line)] py-1 pl-3.5 pr-1.5 text-sm">
                Lights {lit ? "on" : "off"}
                <AppleSwitch tone="room" size="sm" checked={lit} onCheckedChange={setLit} aria-label={`Turn the ${name.toLowerCase()} lights ${lit ? "off" : "on"}`} />
              </span>
            </div>

            <div className="animate-fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.7s", animationDuration: "0.8s" }}>
              <a
                href="#recipe"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--room-accent)] px-6 font-medium text-[var(--room-on-accent)] transition-transform active:scale-[0.98]"
              >
                See the lighting recipe <ArrowDown size={17} className="transition-transform group-hover:translate-y-0.5" />
              </a>
              <Link
                href={`/shop/?room=${id}`}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--room-line)] px-6 font-medium transition-colors hover:border-[var(--room-fg)]"
              >
                Shop all {roomProducts.length}
              </Link>
            </div>
          </div>

        </div>
      </section>

      <section id="recipe" className="scroll-mt-20 border-t border-[var(--room-line)] py-20 sm:py-28">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[var(--room-accent)]">The lighting recipe</p>
          <SplitHeading text={`Three layers for\nthe ${name.toLowerCase()}.`} className="font-display text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.95] tracking-[-0.03em]" />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {vibe.recipe.filter((r) => getProduct(r.slug)).map((r, i) => (
              <RecipeCard key={r.slug} index={i} layer={r.layer} slug={r.slug} note={r.note} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--room-line)] py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-4 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[var(--room-accent)]">From the studio</p>
            <p className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95] tracking-[-0.03em]">
              Getting the
              <br />
              {name.toLowerCase()} right.
            </p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            {vibe.tips.map((t, i) => (
              <motion.li
                key={t.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ delay: i * 0.08, duration: 0.8, ease }}
                className="border-t border-[var(--room-line)] pt-5"
              >
                <p className="font-display text-5xl tracking-tight text-[var(--room-accent)]">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-3 font-medium">{t.title}</p>
                <p className="mt-1.5 leading-relaxed text-[var(--room-muted)]">{t.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper py-20 text-ink sm:py-28">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[0.95] tracking-[-0.03em]">
              Everything for
              <br />
              the {name.toLowerCase()}.
            </h2>
            <Link href={`/shop/?room=${id}`} className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
              Filter these in the shop <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {roomProducts.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      <NextRoomBand current={id} />
    </div>
  );
}

function RoomPhoto({ vibe, lit, name, onTapToLight }: { vibe: RoomVibe; lit: boolean; name: string; onTapToLight?: () => void }) {
  const { ratio } = vibe.image;
  return (
    <div className="relative mx-auto w-full" style={{ aspectRatio: ratio, maxWidth: `calc(74vh * ${ratio})` }}>
      <div className="absolute inset-0 overflow-hidden rounded-[28px] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
        <Image
          src={vibe.image.src}
          alt={vibe.image.alt}
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover transition-[filter] duration-[1800ms] ease-out"
          style={{ filter: lit ? vibe.filters.on : vibe.filters.off }}
        />
        {vibe.glows.map((g, i) => (
          <span
            key={`${i}-${lit}`}
            aria-hidden
            className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500"
            style={{
              left: `${g.x}%`,
              top: `${g.y}%`,
              width: `${g.size}%`,
              background: `radial-gradient(circle, rgba(${vibe.glowColor},0.6), rgba(${vibe.glowColor},0.2) 38%, transparent 70%)`,
              animation: lit ? `lightup 1.5s ${0.2 + i * 0.18}s ease-out both` : undefined,
              opacity: lit ? undefined : 0,
            }}
          />
        ))}
        <div aria-hidden className={cn("pointer-events-none absolute inset-0", vibe.dark ? "bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(0,0,0,0.45))]" : "bg-[radial-gradient(120%_90%_at_50%_45%,transparent_65%,rgba(0,0,0,0.12))]")} />
        <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur">
          {name} · {vibe.time}
        </span>

        {/* Phones and low-end devices: the room waits at dusk for a tap. */}
        <AnimatePresence>
          {onTapToLight && (
            <motion.button
              type="button"
              onClick={onTapToLight}
              aria-label={`Switch on the ${name.toLowerCase()} lights`}
              className="absolute inset-0 z-20 grid cursor-pointer place-items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <span className="relative inline-flex items-center gap-2.5 rounded-full bg-black/50 py-3 pl-3 pr-5 text-sm font-medium text-white shadow-2xl backdrop-blur-md">
                <span className="relative grid size-8 place-items-center rounded-full bg-[var(--room-accent)] text-[var(--room-on-accent)]">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[var(--room-accent)] opacity-40" />
                  <Lightbulb size={16} className="relative" />
                </span>
                Tap to switch on the lights
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {lit &&
          vibe.hotspots.filter((h) => getProduct(h.slug)).map((h, i) => (
            <motion.div
              key={h.slug + h.x}
              className="absolute z-10"
              style={{ left: `${h.x}%`, top: `${h.y}%` }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1, transition: { delay: 1.4 + i * 0.12, type: "spring", stiffness: 420, damping: 22 } }}
              exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.15 } }}
            >
              <HotspotButton spot={h} />
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}

function HotspotButton({ spot }: { spot: Hotspot }) {
  const [open, setOpen] = React.useState(false);
  const product = getProduct(spot.slug)!;
  const ref = React.useRef<HTMLDivElement>(null);
  const below = spot.y < 38;
  const alignRight = spot.x > 62;
  const alignLeft = spot.x < 25;

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div ref={ref} className="relative -translate-x-1/2 -translate-y-1/2" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${spot.label}: ${product.name}`}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={(e) => !ref.current?.contains(e.relatedTarget as Node) && setOpen(false)}
        className="relative grid size-9 place-items-center"
      >
        {spot.kind === "look" ? (
          <>
            <span className="absolute inset-0 animate-ping rounded-full bg-[var(--room-accent)] opacity-40" />
            <span className="relative size-4 rounded-full border-[3px] border-white bg-[var(--room-accent)] shadow-lg" />
          </>
        ) : (
          <span className="relative grid size-8 place-items-center rounded-full border-2 border-dashed border-white bg-black/30 text-white backdrop-blur-sm transition-transform hover:scale-110">
            <Plus size={15} strokeWidth={2.5} />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: below ? -6 : 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: below ? -6 : 6, scale: 0.96, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className={cn(
              "absolute z-20 w-64 rounded-2xl bg-[var(--room-surface)] p-3 text-[var(--room-fg)] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.55)] ring-1 ring-[var(--room-line)]",
              below ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]",
              alignRight ? "right-0" : alignLeft ? "left-0" : "left-1/2 -translate-x-1/2",
            )}
          >
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--room-accent)]">
              {spot.kind === "look" ? "Get the look" : "Add light"} · {spot.label}
            </p>
            <Link href={`/shop/${product.slug}/`} className="group flex items-center gap-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                <Image src={product.images[0]} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium group-hover:underline">{product.name}</span>
                <span className="block text-sm text-[var(--room-muted)]">{formatPrice(product.price)}</span>
              </span>
              <ArrowRight size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecipeCard({ index, layer, slug, note }: { index: number; layer: string; slug: string; note: string }) {
  const product = getProduct(slug)!;
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  const soldOut = product.stock === 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ delay: index * 0.08, duration: 0.8, ease }}
      className="group flex flex-col rounded-[28px] bg-[var(--room-surface)] p-4 ring-1 ring-[var(--room-line)]"
    >
      <div className="flex items-center justify-between px-1 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--room-accent)]">
          {String(index + 1).padStart(2, "0")} · {layer}
        </span>
        <span className="text-sm tabular-nums text-[var(--room-muted)]">{formatPrice(product.price)}</span>
      </div>
      <Link href={`/shop/${product.slug}/`} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        <Image src={product.images[0]} alt={product.name} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <Link href={`/shop/${product.slug}/`} className="font-display text-2xl tracking-tight hover:underline hover:underline-offset-4">
          {product.name}
        </Link>
        <p className="mt-2 flex-1 leading-relaxed text-[var(--room-muted)]">{note}</p>
        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            disabled={soldOut}
            onClick={() => {
              add(product.slug, product.finishes[0].id);
              openCart(true);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--room-accent)] px-4 text-sm font-medium text-[var(--room-on-accent)] transition-transform active:scale-[0.98] disabled:opacity-40"
          >
            <Plus size={15} /> {soldOut ? "Sold out" : "Add to bag"}
          </button>
          <Link href={`/shop/${product.slug}/`} className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium ring-1 ring-[var(--room-line)] transition hover:ring-[var(--room-fg)]">
            Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function NextRoomBand({ current }: { current: Room }) {
  const next = nextRoom(current);
  const name = roomName(next.id);
  return (
    <Link href={`/rooms/${next.id}/`} style={themeVars(next.theme)} className={cn("group relative block overflow-hidden bg-[var(--room-bg)] text-[var(--room-fg)]", next.dark && "grain")}>
      <div className="relative mx-auto grid max-w-[1600px] items-center gap-8 px-4 py-16 sm:px-8 md:grid-cols-12 md:py-20">
        <div className="md:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--room-accent)]">
            Next room · {next.time} · {next.vibe}
          </p>
          <p className="mt-3 flex items-center gap-4 font-display text-[clamp(3rem,8vw,7rem)] leading-none tracking-[-0.045em]">
            {name}
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[var(--room-accent)] text-[var(--room-on-accent)] transition-transform duration-500 group-hover:translate-x-2 sm:size-20">
              <ArrowRight size={26} />
            </span>
          </p>
          <p className="mt-3 font-display text-2xl italic text-[var(--room-muted)]">{next.headline}</p>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] md:col-span-5">
          <Image
            src={next.image.src}
            alt=""
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover transition-[filter,transform] duration-[1200ms] ease-out group-hover:scale-105"
            style={{ filter: next.filters.off }}
          />
          <Image
            src={next.image.src}
            alt=""
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover opacity-0 transition-[opacity,transform] duration-[1200ms] ease-out group-hover:scale-105 group-hover:opacity-100"
            style={{ filter: next.filters.on }}
          />
          <span className="absolute bottom-3 right-3 rounded-full bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur [@media(hover:none)]:hidden">
            Hover to turn the lights on
          </span>
        </div>
      </div>
    </Link>
  );
}
