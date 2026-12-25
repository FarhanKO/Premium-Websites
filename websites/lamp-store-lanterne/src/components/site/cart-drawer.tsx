"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";

import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { buttonClasses, Price, QuantityStepper } from "@/components/ui/primitives";
import { products } from "@/lib/products";
import { cartTotals, useCart, useUI } from "@/lib/store";
import { site } from "@/lib/site";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const open = useUI((s) => s.cartOpen);
  const setOpen = useUI((s) => s.setCartOpen);
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const add = useCart((s) => s.add);
  const pathname = usePathname();
  const panelRef = React.useRef<HTMLDivElement>(null);

  const totals = cartTotals(lines, null);
  const progress = Math.min(1, totals.subtotal / site.freeShippingThreshold);

  const suggestions = React.useMemo(() => {
    const inCart = new Set(lines.map((l) => l.slug));
    return products.filter((p) => p.badge === "Bestseller" && !inCart.has(p.slug) && p.stock > 0).slice(0, 2);
  }, [lines]);

  React.useEffect(() => setOpen(false), [pathname, setOpen]);

  useFocusTrap(panelRef, open, () => setOpen(false));

  React.useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-night/45 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-paper shadow-2xl outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="font-display text-2xl tracking-tight">
                Your bag <span className="font-sans text-base text-ink-3">({totals.count})</span>
              </h2>
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Close bag">
                <X size={20} />
              </button>
            </div>

            {totals.count > 0 && (
              <div className="border-b border-ink/10 px-6 py-4">
                <p className="flex items-center gap-2 text-sm">
                  <Truck size={16} className="text-ember" />
                  {totals.toFreeShipping > 0 ? (
                    <span>
                      You&apos;re <strong className="tabular-nums">{formatPrice(totals.toFreeShipping)}</strong> away from free shipping
                    </span>
                  ) : (
                    <span>You&apos;ve unlocked free standard shipping</span>
                  )}
                </p>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-ember to-ember-2"
                    initial={false}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6" data-lenis-prevent>
              {totals.count === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <div className="grid size-16 place-items-center rounded-full bg-paper-2">
                    <ShoppingBag size={24} className="text-ink-3" />
                  </div>
                  <p className="mt-5 font-display text-2xl">Your bag is empty</p>
                  <p className="mt-2 max-w-xs text-sm text-ink-2">Nothing here yet. Our bestsellers are a good place to start.</p>
                  <Link href="/shop/" className={buttonClasses({ className: "mt-6" })}>
                    Browse the shop <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-ink/10">
                  <AnimatePresence initial={false}>
                    {totals.items.map((l) => (
                      <motion.li
                        key={l.key}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0, transition: { duration: 0.25 } }}
                        className="overflow-hidden"
                      >
                        <div className="flex gap-4 py-5">
                          <Link href={`/shop/${l.slug}/`} className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-paper-2">
                            <Image src={l.product.images[0]} alt={l.product.name} fill sizes="88px" className="object-cover" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <Link href={`/shop/${l.slug}/`} className="block truncate font-medium hover:underline">
                                  {l.product.name}
                                </Link>
                                <p className="mt-0.5 text-sm text-ink-3">{l.finish.name}</p>
                              </div>
                              <span className="text-sm tabular-nums">{formatPrice(l.lineTotal)}</span>
                            </div>
                            <div className="mt-auto flex items-center justify-between">
                              <QuantityStepper size="sm" value={l.qty} max={Math.min(10, l.product.stock)} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${l.product.name}`} />
                              <button type="button" onClick={() => remove(l.key)} className="inline-flex items-center gap-1 text-xs text-ink-3 hover:text-danger" aria-label={`Remove ${l.product.name}`}>
                                <Trash2 size={13} /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              {totals.count > 0 && suggestions.length > 0 && (
                <div className="mb-6 mt-2 rounded-2xl bg-paper-2 p-4">
                  <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">Pairs well with</p>
                  <ul className="space-y-3">
                    {suggestions.map((p) => (
                      <li key={p.slug} className="flex items-center gap-3">
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                          <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link href={`/shop/${p.slug}/`} className="block truncate text-sm font-medium hover:underline">
                            {p.name}
                          </Link>
                          <Price price={p.price} compareAt={p.compareAt} className="text-sm text-ink-2" />
                        </div>
                        <button
                          type="button"
                          onClick={() => add(p.slug, p.finishes[0].id)}
                          className="grid size-9 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-paper"
                          aria-label={`Add ${p.name} to bag`}
                        >
                          <Plus size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {totals.count > 0 && (
              <div className="border-t border-ink/10 bg-paper px-6 pb-6 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-ink-2">Subtotal</span>
                  <AnimateDigits value={formatPrice(totals.subtotal, { cents: true })} className="font-display text-2xl" enterBlur={10} enterY={18} />
                </div>
                <p className="mt-1 text-xs text-ink-3">Shipping, taxes and discount codes are calculated at checkout.</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Link href="/cart/" className={buttonClasses({ variant: "outline" })}>
                    View bag
                  </Link>
                  <Link href="/checkout/" className={buttonClasses({ variant: "primary" })}>
                    Checkout <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
