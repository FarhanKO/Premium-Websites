"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Wine } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";
import { CloseButton, Sheet, Stepper } from "@/components/ui/primitives";
import { Tag } from "@/components/unlumen-ui/tag";
import { allergenLabels, categories, defaultOptions, getDish, unitPrice, type Dish } from "@/lib/menu";
import { useBag, useUI } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

export function DishSheet() {
  const dishId = useUI((s) => s.dishId);
  const openDish = useUI((s) => s.openDish);
  const dish = dishId ? getDish(dishId) : undefined;
  return (
    <Sheet open={!!dish} onClose={() => openDish(null)} label={dish?.name ?? "Dish"}>
      {dish && <DishDetail key={dish.id} dish={dish} onDone={() => openDish(null)} />}
    </Sheet>
  );
}

function DishDetail({ dish, onDone }: { dish: Dish; onDone: () => void }) {
  const add = useBag((s) => s.add);
  const toast = useUI((s) => s.toast);
  const [selected, setSelected] = React.useState<string[]>(() => defaultOptions(dish));
  const [qty, setQty] = React.useState(1);
  const [note, setNote] = React.useState("");
  const category = categories.find((c) => c.id === dish.category);
  const unit = unitPrice(dish, selected);

  const toggle = (groupId: string, optionId: string) => {
    const group = dish.options?.find((g) => g.id === groupId);
    if (!group) return;
    setSelected((prev) => {
      if (group.type === "single") {
        const others = prev.filter((id) => !group.options.some((o) => o.id === id));
        return [...others, optionId];
      }
      return prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId];
    });
  };

  const addToOrder = () => {
    add(dish.id, selected, qty, note);
    toast({ title: `${qty} × ${dish.name} added`, description: "Ready when you are. Open your order to check out.", image: dish.image });
    onDone();
  };

  return (
    <div className="grid min-h-0 flex-1 overflow-y-auto sm:grid-cols-[1.05fr_1fr] sm:overflow-hidden">
      <div className="relative aspect-[4/3] bg-paper-2 sm:aspect-auto sm:min-h-[560px]">
        {dish.image ? (
          <Image src={dish.image} alt={dish.name} fill sizes="(min-width: 640px) 460px, 100vw" className="object-cover" priority />
        ) : (
          <div className="linen absolute inset-0 grid place-items-center">
            <span className="font-serif text-6xl italic text-tomato/70">{category?.italian}</span>
          </div>
        )}
        <CloseButton onClick={onDone} className="absolute right-4 top-4 sm:hidden" />
      </div>

      <div className="flex min-h-0 flex-col sm:overflow-y-auto">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">
              {category?.italian} · {category?.name}
            </p>
            <h2 className="mt-2 font-condensed text-5xl font-extrabold uppercase leading-[0.9] text-tomato">{dish.name}</h2>
            {dish.italian && <p className="mt-1 font-serif text-2xl italic text-ink-2">{dish.italian}</p>}
          </div>
          <CloseButton onClick={onDone} className="hidden shrink-0 sm:grid" />
        </div>

        <div className="space-y-6 px-6 py-6 sm:px-8">
          {dish.tags.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pl-1">
              {dish.tags.map((t) => (
                <Tag key={t} variant={t} size="xs" animated={false} />
              ))}
            </div>
          )}
          <p className="text-lg leading-relaxed text-ink-2">{dish.description}</p>

          {dish.note && (
            <blockquote className="rounded-2xl bg-saffron-3/60 px-5 py-4 font-serif text-xl italic leading-snug text-ink">
              “{dish.note}”
              <footer className="mt-1 font-sans text-xs not-italic text-ink-3">From the kitchen</footer>
            </blockquote>
          )}

          <dl className="grid grid-cols-2 gap-4 text-sm">
            {dish.pairing && (
              <div>
                <dt className="flex items-center gap-1.5 text-ink-3">
                  <Wine size={14} /> Pairs with
                </dt>
                <dd className="mt-1 font-medium">{dish.pairing}</dd>
              </div>
            )}
            <div className={cn(!dish.pairing && "col-span-2")}>
              <dt className="text-ink-3">Allergens</dt>
              <dd className="mt-1 font-medium">{dish.allergens.length ? dish.allergens.map((a) => allergenLabels[a]).join(", ") : "None of the major 14"}</dd>
            </div>
          </dl>

          {dish.takeaway &&
            dish.options?.map((group) => (
              <fieldset key={group.id}>
                <legend className="mb-2.5 flex items-center gap-2 text-sm font-semibold">
                  {group.label}
                  {group.required && <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-3">Required</span>}
                </legend>
                <div className="space-y-2">
                  {group.options.map((opt) => {
                    const on = selected.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role={group.type === "single" ? "radio" : "checkbox"}
                        aria-checked={on}
                        onClick={() => toggle(group.id, opt.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left transition-colors",
                          on ? "border-ink bg-card" : "border-line hover:border-ink/30",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-5 shrink-0 place-items-center border-[1.5px] transition-colors",
                            group.type === "single" ? "rounded-full" : "rounded-md",
                            on ? "border-tomato bg-tomato text-card" : "border-ink/25",
                          )}
                        >
                          {on && <Check size={12} strokeWidth={3} />}
                        </span>
                        <span className="flex-1 text-[15px]">{opt.label}</span>
                        {opt.price > 0 && <span className="text-sm text-ink-3">+{formatPrice(opt.price, { cents: true })}</span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

          {dish.takeaway && (
            <div>
              <label htmlFor="dish-note" className="mb-2 block text-sm font-semibold">
                Anything we should know?
              </label>
              <input
                id="dish-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={120}
                placeholder="e.g. no basil, cut in 8 slices"
                className="h-12 w-full rounded-2xl border-[1.5px] border-line bg-card px-4 text-[15px] outline-none focus:border-tomato"
              />
            </div>
          )}
        </div>

        <div className="sticky bottom-0 mt-auto border-t border-line bg-paper/95 px-6 py-4 backdrop-blur sm:px-8">
          {dish.takeaway ? (
            <div className="flex items-center gap-3">
              <Stepper value={qty} onChange={setQty} min={1} max={20} label="quantity" />
              <button type="button" onClick={addToOrder} className={buttonClasses({ size: "lg", className: "flex-1 px-5" })}>
                Add to order · {formatPrice(unit * qty, { cents: unit % 1 !== 0 })}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-2">
                <span className="font-semibold text-ink">{formatPrice(dish.price, { cents: dish.price % 1 !== 0 })}</span>
                {dish.bottle && <> · bottle {formatPrice(dish.bottle)}</>} · Dine-in only
              </p>
              <Link href="/reserve/" onClick={onDone} className={buttonClasses({ size: "md" })}>
                Book a table
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
