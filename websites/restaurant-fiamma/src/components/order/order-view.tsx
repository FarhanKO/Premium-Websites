"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { openLabel } from "@/components/site/open-status";
import { getLenis, useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Stepper } from "@/components/ui/primitives";
import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { Tag } from "@/components/unlumen-ui/tag";
import { categories, dishes, type Dish } from "@/lib/menu";
import { bagTotals } from "@/lib/pricing";
import { deliveryZones, ordering, site } from "@/lib/site";
import { useBag, useUI } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

const orderGroups = () =>
  categories
    .map((c) => ({ category: c, items: dishes.filter((d) => d.takeaway && d.category === c.id) }))
    .filter((g) => g.items.length > 0)
    // brunch dishes are listed last; they're only made at brunch
    .sort((a, b) => (a.category.id === "brunch" ? 1 : b.category.id === "brunch" ? -1 : 0));

export function OrderView() {
  const [groups] = React.useState(orderGroups);
  const now = useNow(60_000);
  const hydrated = useUI((s) => s.hydrated);
  const lines = useBag((s) => s.lines);
  const setBagOpen = useUI((s) => s.setBagOpen);
  const { count, subtotal } = bagTotals(lines, null);
  const [active, setActive] = React.useState<string>(groups[0]?.category.id ?? "");
  const status = now ? openLabel(now) : null;

  React.useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id.replace("order-", ""));
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    groups.forEach((g) => {
      const el = document.getElementById(`order-${g.category.id}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [groups]);

  const jump = (id: string) => {
    const el = document.getElementById(`order-${id}`);
    if (!el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -170 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-32 sm:px-8 lg:px-12">
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <InfoTile icon={<Clock size={18} />} title={status ? (status.open ? "Kitchen open" : "Order for later") : "Kitchen hours"} body={status ? status.text : "Checking…"} />
        <InfoTile icon={<ShoppingBag size={18} />} title="Pickup" body={`Ready in about ${ordering.leadTime} minutes at ${site.address.street}.`} />
        <InfoTile
          icon={<span className="font-condensed text-lg font-extrabold leading-none">→</span>}
          title="Delivery"
          body={deliveryZones.length ? `${deliveryZones.map((z) => z.name).join(", ")}. From ${formatPrice(Math.min(...deliveryZones.map((z) => z.fee)), { cents: true })}.` : "We don't deliver right now."}
        />
      </div>

      <div className="sticky top-[88px] z-30 -mx-5 mt-8 border-b border-line bg-paper/90 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {groups.map((g) => (
            <button
              key={g.category.id}
              type="button"
              onClick={() => jump(g.category.id)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                active === g.category.id ? "text-paper" : "text-ink-2 hover:bg-ink/5",
              )}
            >
              {active === g.category.id && <motion.span layoutId="order-tab" className="absolute inset-0 -z-10 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              {g.category.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-16">
          {groups.map((g) => (
            <section key={g.category.id} id={`order-${g.category.id}`}>
              <div className="mb-6 flex items-end justify-between gap-4">
                <h2 className="font-condensed text-5xl font-extrabold uppercase leading-[0.85] text-tomato">{g.category.name}</h2>
                <p className="text-sm text-ink-3">{g.category.id === "brunch" ? "Brunch times only" : g.category.italian}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {g.items.map((dish) => (
                  <DishCard key={dish.id} dish={dish} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-[170px]">
            <BagPanel />
          </div>
        </aside>
      </div>

      {/* mobile basket bar */}
      <AnimatePresence>
        {hydrated && count > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed inset-x-3 bottom-3 z-40 lg:hidden"
          >
            <button type="button" onClick={() => setBagOpen(true)} className={buttonClasses({ size: "lg", className: "w-full justify-between px-6" })}>
              <span>View order · {count}</span>
              <span className="tabular-nums">{formatPrice(subtotal, { cents: true })}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoTile({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-line bg-card p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tomato-3 text-tomato">{icon}</span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-ink-3">{body}</p>
      </div>
    </div>
  );
}

function DishCard({ dish }: { dish: Dish }) {
  const openDish = useUI((s) => s.openDish);
  const add = useBag((s) => s.add);
  const toast = useUI((s) => s.toast);
  const hydrated = useUI((s) => s.hydrated);
  const inBag = useBag((s) => s.lines.filter((l) => l.dishId === dish.id).reduce((n, l) => n + l.qty, 0));
  const needsChoice = dish.options?.some((g) => g.required);

  const quickAdd = () => {
    if (needsChoice) return openDish(dish.id);
    add(dish.id);
    toast({ title: `${dish.name} added`, image: dish.image });
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[22px] border border-line bg-card transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_50px_-30px_rgba(60,40,20,0.5)]">
      <button type="button" onClick={() => openDish(dish.id)} className="relative aspect-[4/3] overflow-hidden bg-paper-2 text-left" aria-label={`${dish.name} details${hydrated && inBag > 0 ? `, ${inBag} in order` : ""}`}>
        {dish.image ? (
          <Image src={dish.image} alt="" fill sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <span aria-hidden className="linen absolute inset-0 grid place-items-center">
            <span className="font-serif text-4xl italic text-tomato/70">{dish.italian ?? dish.name}</span>
          </span>
        )}
        {hydrated && inBag > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-tomato px-2.5 py-1 text-xs font-semibold text-card">{inBag} in order</span>
        )}
      </button>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-tight">{dish.name}</h3>
          <p className="shrink-0 font-serif text-xl">{formatPrice(dish.price, { cents: dish.price % 1 !== 0 })}</p>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink-3">{dish.description}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="flex flex-wrap gap-1.5 pl-0.5">
            {dish.tags.slice(0, 2).map((t) => (
              <Tag key={t} variant={t} size="xs" animated={false} className="!shadow-none" />
            ))}
          </div>
          <button
            type="button"
            onClick={quickAdd}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-tomato"
            aria-label={needsChoice ? `Choose options for ${dish.name}` : `Add ${dish.name}`}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

function BagPanel() {
  const hydrated = useUI((s) => s.hydrated);
  const lines = useBag((s) => s.lines);
  const setQty = useBag((s) => s.setQty);
  const remove = useBag((s) => s.remove);
  const { resolved, subtotal, count } = bagTotals(lines, null);

  return (
    <div className="rounded-[26px] border border-line bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-condensed text-3xl font-extrabold uppercase leading-none text-tomato">Your order</h2>
        {hydrated && count > 0 && <span className="text-sm text-ink-3">{count} items</span>}
      </div>
      {!hydrated || resolved.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-paper-2/60 px-4 py-8 text-center text-sm text-ink-3">Your order is empty. Tap + on anything that looks good.</p>
      ) : (
        <>
          <ul className="mt-4 max-h-[46vh] space-y-3 overflow-y-auto pr-1" data-lenis-prevent>
            {resolved.map((l) => (
              <li key={l.key} className="flex gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{l.dish.name}</p>
                  {l.optionText.length > 0 && <p className="truncate text-xs text-ink-3">{l.optionText.join(", ")}</p>}
                  <div className="mt-1.5 flex items-center gap-2">
                    <Stepper size="sm" value={l.qty} onChange={(v) => setQty(l.key, v)} label={`${l.dish.name} quantity`} />
                    <button type="button" onClick={() => remove(l.key)} className="grid size-8 place-items-center rounded-full text-ink-3 hover:text-tomato" aria-label={`Remove ${l.dish.name}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-sm font-medium tabular-nums">{formatPrice(l.lineTotal, { cents: true })}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-ink-2">Subtotal</span>
            <span className="text-xl font-semibold tabular-nums">
              <AnimateDigits value={formatPrice(subtotal, { cents: true })} enterBlur={10} enterY={12} />
            </span>
          </div>
          <Link href="/checkout/" className={buttonClasses({ size: "lg", className: "mt-4 w-full" })}>
            Checkout
          </Link>
        </>
      )}
    </div>
  );
}
