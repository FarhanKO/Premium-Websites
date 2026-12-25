"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Lock, ShoppingBag, Trash2 } from "lucide-react";

import { OrderSummary } from "@/components/cart/order-summary";
import { ProductCard } from "@/components/product/product-card";
import { buttonClasses, QuantityStepper, WishlistButton } from "@/components/ui/primitives";
import { products } from "@/lib/products";
import { cartTotals, useCart, useUI } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const hydrated = useUI((s) => s.hydrated);
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const t = cartTotals(lines, null);

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;

  if (t.count === 0)
    return (
      <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-16 sm:px-10 lg:px-[5vw]">
        <div className="mx-auto max-w-lg py-16 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-paper-2">
            <ShoppingBag size={28} className="text-ink-3" />
          </div>
          <h1 className="mt-6 font-display text-5xl tracking-tight">Your bag is empty</h1>
          <p className="mt-3 text-ink-2">When you add something, it will show up here.</p>
          <Link href="/shop/" className={buttonClasses({ size: "lg", className: "mt-8" })}>
            Start shopping <ArrowRight size={18} />
          </Link>
        </div>
        <h2 className="mt-10 font-display text-4xl tracking-tight">Bestsellers</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {products.filter((p) => p.badge === "Bestseller").slice(0, 4).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-12 sm:px-10 lg:px-[5vw] sm:pt-16">
      <h1 className="font-display text-[clamp(3rem,6vw,5.5rem)] leading-[0.9] tracking-[-0.04em]">
        Your bag <span className="text-ink-3">({t.count})</span>
      </h1>

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            <AnimatePresence initial={false}>
              {t.items.map((l) => (
                <motion.li key={l.key} layout exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="flex gap-5 py-6">
                    <Link href={`/shop/${l.slug}/`} className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-2xl bg-paper-2 sm:w-36">
                      <Image src={l.product.images[0]} alt={l.product.name} fill sizes="144px" className="object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <Link href={`/shop/${l.slug}/`} className="font-display text-2xl tracking-tight hover:underline">
                            {l.product.name}
                          </Link>
                          <p className="mt-1 text-sm text-ink-2">{l.scent.name}</p>
                          <p className="mt-1 text-sm text-ink-3">{formatPrice(l.product.price)} each</p>
                        </div>
                        <p className="font-display text-xl tabular-nums">{formatPrice(l.lineTotal)}</p>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-4 pt-4">
                        <QuantityStepper size="sm" value={l.qty} max={Math.min(10, l.product.stock)} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${l.product.name}`} />
                        <WishlistButton slug={l.slug} size={16} className="size-8 border border-ink/15" />
                        <button type="button" onClick={() => remove(l.key)} className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-danger">
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <Link href="/shop/" className="mt-6 inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline">
            ← Continue shopping
          </Link>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-24">
            <OrderSummary showItems={false} />
            <Link href="/checkout/" className={buttonClasses({ size: "lg", className: "mt-4 w-full" })}>
              <Lock size={16} /> Checkout securely
            </Link>
            <p className="mt-3 text-center text-xs text-ink-3">Test mode: payments use a sandbox, so no real money is taken.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
