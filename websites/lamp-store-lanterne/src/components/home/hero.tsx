"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Move3d, Plus } from "lucide-react";

import { LampViewer } from "@/components/three/lamp-viewer";
import { AppleSwitch } from "@/components/unlumen-ui/apple-switch";
import { buttonClasses, FinishPicker, SplitHeading } from "@/components/ui/primitives";
import { getProduct, products, type Product } from "@/lib/products";
import { useCart, useUI } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export function Hero() {
  const product = getProduct("dusk-dome-pendant") ?? products[0];
  return product ? <HeroView product={product} /> : null;
}

function HeroView({ product }: { product: Product }) {
  const [finishId, setFinishId] = React.useState("brass");
  const [on, setOn] = React.useState(true);
  const finish = product.finishes.find((f) => f.id === finishId) ?? product.finishes[0];
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  // Hold the entrance until the landing intro hands over.
  const ready = useUI((s) => s.introDone);

  return (
    <section id="hero" className="grain relative overflow-hidden bg-night text-paper">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[20%] top-[10%] h-[80vh] w-[80vh] rounded-full blur-[120px] transition-opacity duration-[1500ms]"
        style={{ background: "radial-gradient(circle, rgba(224,137,58,0.28), transparent 65%)", opacity: on ? 1 : 0.2 }}
      />

      <div className="relative mx-auto grid max-w-[1600px] gap-6 px-4 pb-12 pt-8 sm:px-8 lg:min-h-[calc(100svh-6.25rem)] lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-14">
        <div className="relative z-10 lg:col-span-6">
          {/* Entrances run in CSS (intro-wait holds them until the intro hands over). */}
          <p className="intro-wait mb-6 flex animate-fade-up items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-ember-2">
            <span className="h-px w-8 bg-ember-2/60" /> Autumn / Winter 2026 collection
          </p>

          <SplitHeading
            as="h1"
            play
            delay={0.1}
            stagger={0.07}
            text={"Light, made\nto linger."}
            className="intro-wait font-display text-[clamp(3.6rem,9.2vw,9.6rem)] leading-[0.86] tracking-[-0.045em]"
          />

          <p className="intro-wait mt-7 max-w-md animate-fade-up text-[17px] leading-relaxed text-paper/65" style={{ animationDuration: "0.9s", animationDelay: "0.55s" }}>
            Hand-spun pendants, lamps and sconces, finished in small batches and wired for warm, dimmable light.
            <span className="hidden lg:inline"> Drag the lamp to turn it, then try a finish.</span>
          </p>

          <div className="intro-wait mt-9 flex animate-fade-up flex-wrap items-center gap-3" style={{ animationDuration: "0.9s", animationDelay: "0.7s" }}>
            <Link href="/shop/" className={buttonClasses({ variant: "ember", size: "lg" })}>
              Shop the collection <ArrowRight size={18} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Link>
            <Link href="/shop/?category=pendant" className={buttonClasses({ variant: "light", size: "lg" })}>
              Explore pendants
            </Link>
          </div>

          <dl className="intro-wait mt-14 hidden max-w-lg animate-fade-in grid-cols-3 gap-6 border-t border-paper/10 pt-6 sm:grid" style={{ animationDelay: "0.9s" }}>
            {[
              ["4.8/5", "from 2,400+ reviews"],
              ["5 yrs", "warranty on every piece"],
              ["30 days", "free returns"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-display text-3xl tracking-tight">{k}</dt>
                <dd className="mt-1 text-xs text-paper/55">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="intro-wait relative animate-scale-in lg:col-span-6" style={{ animationDuration: "1.4s", animationDelay: "0.2s" }}>
          <LampViewer
            className="h-[min(58vh,560px)] min-h-[360px] lg:h-[min(76vh,780px)]"
            profile="dome"
            color={finish.hex}
            metal={finish.metal}
            on={on && ready}
            paused={!ready}
            hold={!ready}
            fallback={
              <Image src={product.images[0]} alt={product.name} fill sizes="50vw" className="rounded-3xl object-cover opacity-80" />
            }
          />

          <p className="pointer-events-none absolute right-2 top-2 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/55 md:flex">
            <Move3d size={14} /> Drag to rotate
          </p>

          <div className="relative z-10 mx-auto -mt-16 w-full max-w-md rounded-3xl border border-paper/10 bg-night-2/70 p-5 backdrop-blur-xl lg:absolute lg:bottom-6 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember-2">Configure</p>
                <Link href={`/shop/${product.slug}/`} className="mt-1 block font-display text-2xl tracking-tight hover:underline hover:underline-offset-4">
                  {product.name}
                </Link>
                <p className="text-sm text-paper/55">{finish.name}</p>
              </div>
              <p className="font-display text-2xl tabular-nums">{formatPrice(product.price)}</p>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <FinishPicker finishes={product.finishes} value={finishId} onChange={setFinishId} dark />
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-paper/55">{on ? "On" : "Off"}</span>
                <AppleSwitch checked={on} onCheckedChange={setOn} tone="ember" size="sm" aria-label="Toggle the lamp light" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                add(product.slug, finish.id);
                openCart(true);
              }}
              className={buttonClasses({ variant: "ember", className: "mt-5 w-full" })}
            >
              <Plus size={17} /> Add to bag — {finish.name}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
