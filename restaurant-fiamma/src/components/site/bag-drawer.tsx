"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Plus, ShoppingBag, Trash2 } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";
import { CloseButton, Sheet, Stepper } from "@/components/ui/primitives";
import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { getDish } from "@/lib/menu";
import { bagTotals } from "@/lib/pricing";
import { useBag, useUI } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

const upsellIds = ["focaccia", "tiramisu", "garden-soda", "cannoli"];

export function BagDrawer() {
  const open = useUI((s) => s.bagOpen);
  const setOpen = useUI((s) => s.setBagOpen);
  const openDish = useUI((s) => s.openDish);
  const lines = useBag((s) => s.lines);
  const setQty = useBag((s) => s.setQty);
  const remove = useBag((s) => s.remove);
  const add = useBag((s) => s.add);
  const { resolved, subtotal, count } = bagTotals(lines, null);
  const upsells = upsellIds.filter((id) => !lines.some((l) => l.dishId === id)).flatMap((id) => getDish(id) ?? []).filter((d) => d.takeaway).slice(0, 2);

  return (
    <Sheet open={open} onClose={() => setOpen(false)} label="Your order" side="right">
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <div>
          <h2 className="font-condensed text-4xl font-extrabold uppercase leading-none text-tomato">Your order</h2>
          <p className="mt-1 text-sm text-ink-3">Pickup or delivery · choose at checkout</p>
        </div>
        <CloseButton onClick={() => setOpen(false)} />
      </div>

      {resolved.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="grid size-20 place-items-center rounded-full bg-paper-2 text-tomato">
            <ShoppingBag size={30} strokeWidth={1.6} />
          </div>
          <p className="mt-5 font-serif text-3xl italic">Nothing here yet.</p>
          <p className="mt-2 max-w-xs text-ink-3">Pizza, pasta and tiramisù travel well. Order for pickup or delivery.</p>
          <Link href="/order/" onClick={() => setOpen(false)} className={buttonClasses({ className: "mt-6" })}>
            Start an order
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 space-y-1 overflow-y-auto px-4 py-3" data-lenis-prevent>
            <AnimatePresence initial={false}>
              {resolved.map((line) => (
                <motion.li
                  key={line.key}
                  layout
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30, height: 0 }}
                  className="flex gap-3 rounded-2xl p-2 hover:bg-card"
                >
                  <button
                    type="button"
                    onClick={() => openDish(line.dishId)}
                    className="relative size-[72px] shrink-0 overflow-hidden rounded-xl bg-paper-2"
                    aria-label={`View ${line.dish.name}`}
                  >
                    {line.dish.image ? (
                      <Image src={line.dish.image} alt="" fill sizes="72px" className="object-cover" />
                    ) : (
                      <span className="linen grid size-full place-items-center font-serif text-xl italic text-tomato">{line.dish.name[0]}</span>
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold leading-tight">{line.dish.name}</p>
                      <p className="shrink-0 font-medium tabular-nums">{formatPrice(line.lineTotal, { cents: true })}</p>
                    </div>
                    {(line.optionText.length > 0 || line.note) && (
                      <p className="mt-0.5 truncate text-xs text-ink-3">{[...line.optionText, line.note && `“${line.note}”`].filter(Boolean).join(" · ")}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <Stepper size="sm" value={line.qty} onChange={(v) => setQty(line.key, v)} min={1} label={`${line.dish.name} quantity`} />
                      <button type="button" onClick={() => remove(line.key)} className="grid size-8 place-items-center rounded-full text-ink-3 hover:bg-tomato-3 hover:text-tomato" aria-label={`Remove ${line.dish.name}`}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>

            {upsells.length > 0 && (
              <li className="px-2 pb-2 pt-5">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">Goes nicely with</p>
                <div className="grid grid-cols-2 gap-2">
                  {upsells.map((dish) => (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => add(dish.id)}
                      className="group flex items-center gap-2 rounded-2xl border border-line bg-card p-2 text-left transition-colors hover:border-ink/25"
                    >
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-paper-2">
                        {dish.image && <Image src={dish.image} alt="" fill sizes="40px" className="object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{dish.name}</span>
                        <span className="text-xs text-ink-3">{formatPrice(dish.price)}</span>
                      </span>
                      <Plus size={16} className="shrink-0 text-tomato transition-transform group-hover:rotate-90" />
                    </button>
                  ))}
                </div>
              </li>
            )}
          </ul>

          <div className="border-t border-line bg-card/60 px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-ink-2">
                Subtotal · {count} {count === 1 ? "item" : "items"}
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                <AnimateDigits value={formatPrice(subtotal, { cents: true })} enterBlur={10} enterY={14} />
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-3">Tax, tip and delivery are added at checkout.</p>
            <Link href="/checkout/" onClick={() => setOpen(false)} className={buttonClasses({ size: "lg", className: "mt-4 w-full" })}>
              Checkout
            </Link>
          </div>
        </>
      )}
    </Sheet>
  );
}
