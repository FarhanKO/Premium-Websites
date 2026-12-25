"use client";

import * as React from "react";
import { Plus, Printer, Search, X } from "lucide-react";

import { getLenis, useClientValue, useNow } from "@/components/site/providers";
import { Highlight, HighlightItem } from "@/components/unlumen-ui/highlight";
import { Tag } from "@/components/unlumen-ui/tag";
import { categories, dietFilters, dishes, matchesDiet, type Diet, type Dish } from "@/lib/menu";
import { getOpenState, serviceHours, type ServiceId } from "@/lib/site";
import { useBag, useUI } from "@/lib/store";
import { cn, menuPrice } from "@/lib/utils";

import { PiecePhoto } from "./piece-photo";

const services: { id: ServiceId; label: string }[] = [
  { id: "dinner", label: "Dinner" },
  { id: "lunch", label: "Lunch" },
  { id: "brunch", label: "Weekend brunch" },
];

/** What's on now, or what's next. */
function serviceFor(now: Date): ServiceId {
  const state = getOpenState(now);
  return state.open ? state.session.service : (state.next?.session.service ?? "dinner");
}

export function MenuView() {
  const now = useNow();
  const hash = useClientValue(() => window.location.hash.slice(1));
  const [picked, setService] = React.useState<ServiceId | null>(null);
  // Open on whichever service is on right now, unless a link asked for brunch.
  const service: ServiceId = picked ?? (hash === "brunch" ? "brunch" : now ? serviceFor(now) : "dinner");
  const [diets, setDiets] = React.useState<Diet[]>([]);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const visible = dishes.filter(
    (d) =>
      d.services.includes(service) &&
      diets.every((diet) => matchesDiet(d, diet)) &&
      (!q || [d.name, d.italian, d.description, d.region].some((t) => t?.toLowerCase().includes(q))),
  );
  const groups = categories
    .map((c) => ({ category: c, items: visible.filter((d) => d.category === c.id) }))
    .filter((g) => g.items.length > 0);

  // Scroll index: highlight the section nearest the top of the viewport.
  const groupIds = groups.map((g) => g.category.id).join(",");
  React.useEffect(() => {
    const ids = groupIds.split(",").filter(Boolean);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groupIds]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -110 });
    else el.scrollIntoView({ behavior: "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  const toggleDiet = (d: Diet) => setDiets((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 sm:px-8 lg:px-12">
      {/* controls */}
      <div className="no-print z-30 -mx-5 md:sticky md:top-[88px] border-b border-line bg-paper/90 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
            <Highlight
              controlledItems
              value={service}
              onValueChange={(v) => v && setService(v as ServiceId)}
              className="rounded-full bg-ink"
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            >
              <div role="tablist" aria-label="Service" className="flex shrink-0 rounded-full border border-line bg-card p-1">
                {services.map((s) => (
                  <HighlightItem key={s.id} value={s.id} activeClassName="text-paper">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={service === s.id}
                      onClick={() => setService(s.id)}
                      className={cn(
                        "relative z-10 h-10 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors",
                        service === s.id ? "text-paper" : "text-ink-2 hover:text-ink",
                      )}
                    >
                      {s.label}
                    </button>
                  </HighlightItem>
                ))}
              </div>
            </Highlight>
            <p className="hidden shrink-0 text-sm text-ink-3 sm:block">{serviceHours(service)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-2.5 pl-1" role="group" aria-label="Dietary filters">
              {dietFilters.map((f) => {
                const on = diets.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleDiet(f.id)}
                    className={cn("rounded-full transition-opacity", !on && diets.length > 0 && "opacity-50 hover:opacity-100")}
                  >
                    <Tag variant={f.id} label={f.label} size="xs" animated={on} className={cn(!on && "!shadow-none border-dashed")} />
                  </button>
                );
              })}
            </div>
            <label className="relative ml-auto flex items-center">
              <span className="sr-only">Search the menu</span>
              <Search size={16} className="pointer-events-none absolute left-3.5 text-ink-3" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes"
                className="h-10 w-48 rounded-full border-[1.5px] border-line bg-card pl-9 pr-8 text-sm outline-none focus:border-tomato sm:w-56"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="absolute right-2.5 text-ink-3 hover:text-ink" aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </label>
            <button type="button" onClick={() => window.print()} className="hidden h-10 items-center gap-2 rounded-full border-[1.5px] border-line bg-card px-4 text-sm font-medium hover:border-ink/30 md:inline-flex">
              <Printer size={15} /> Print
            </button>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-16">
        {/* scroll index */}
        <nav aria-label="Menu sections" className="no-print hidden lg:block">
          <ol className="sticky top-[200px] space-y-1">
            {groups.map((g, i) => {
              const on = active === g.category.id;
              return (
                <li key={g.category.id}>
                  <a
                    href={`#${g.category.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      jump(g.category.id);
                    }}
                    className={cn("group flex items-baseline gap-3 rounded-xl px-3 py-2 transition-colors", on ? "bg-card" : "hover:bg-card/60")}
                    aria-current={on ? "true" : undefined}
                  >
                    <span className={cn("font-mono text-[11px] tabular-nums transition-colors", on ? "text-tomato" : "text-ink-3")}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className={cn("block font-semibold transition-colors", on ? "text-ink" : "text-ink-2")}>{g.category.name}</span>
                      <span className="block font-serif text-[15px] italic text-ink-3">{g.category.italian}</span>
                    </span>
                    <span className="text-xs text-ink-3">{g.items.length}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="min-w-0">
          {/* mobile section chips */}
          <div className="no-print -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 no-scrollbar lg:hidden">
            {groups.map((g) => (
              <button
                key={g.category.id}
                type="button"
                onClick={() => jump(g.category.id)}
                className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium", active === g.category.id ? "border-ink bg-ink text-paper" : "border-line bg-card")}
              >
                {g.category.name}
              </button>
            ))}
          </div>

          {groups.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-line px-6 py-20 text-center">
              <p className="font-serif text-3xl italic">Nothing matches that, sorry.</p>
              <p className="mt-2 text-ink-3">Try removing a filter, or ask your server. The kitchen can often adapt a dish.</p>
              <button
                type="button"
                onClick={() => {
                  setDiets([]);
                  setQuery("");
                }}
                className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-20">
              {groups.map((g) => (
                <section key={g.category.id} id={g.category.id} className="scroll-mt-48">
                  <header className="flex flex-col gap-2 border-b-2 border-ink pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="font-serif text-2xl italic text-ink-2">{g.category.italian}</p>
                      <h2 className="font-condensed text-6xl font-extrabold uppercase leading-[0.85] text-tomato">{g.category.name}</h2>
                    </div>
                    <p className="max-w-xs text-sm text-ink-3 sm:text-right">{g.category.blurb}</p>
                  </header>
                  <ul className="mt-2 grid gap-x-12 md:grid-cols-2">
                    {g.items.map((dish) => (
                      <MenuRow key={dish.id} dish={dish} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          <p className="mt-20 max-w-2xl text-sm leading-relaxed text-ink-3">
            Please tell us about any allergies when you order. Our kitchen handles gluten, dairy, nuts and shellfish, so we can&apos;t promise any dish is completely
            free of traces. A discretionary 18% service charge is added for tables of eight or more. Prices include sales tax for dine-in.
          </p>
        </div>
      </div>
    </div>
  );
}

function MenuRow({ dish }: { dish: Dish }) {
  const openDish = useUI((s) => s.openDish);
  const add = useBag((s) => s.add);
  const toast = useUI((s) => s.toast);
  const quickAdd = dish.takeaway && !dish.options?.some((g) => g.required);

  return (
    <li className="print-break group relative border-b border-line">
      <button
        type="button"
        onClick={() => openDish(dish.id)}
        className="grid w-full grid-cols-[84px_1fr] items-start gap-4 py-5 pr-12 text-left sm:grid-cols-[104px_1fr] sm:gap-5 print:grid-cols-1"
      >
        {dish.image && <PiecePhoto src={dish.image} seed={dish.id} className="w-[84px] sm:w-[104px] print:hidden" />}
        <span className="min-w-0">
          <span className="flex items-baseline">
            <span className="text-lg font-semibold leading-tight transition-colors group-hover:text-tomato">{dish.name}</span>
            <span className="leader" aria-hidden />
            <span className="shrink-0 font-serif text-xl tabular-nums">
              {dish.category === "vino" && dish.bottle ? (
                <>
                  {menuPrice(dish.price)} <span className="text-ink-3">/</span> {menuPrice(dish.bottle)}
                </>
              ) : (
                menuPrice(dish.price)
              )}
            </span>
          </span>
          {(dish.italian || dish.region) && <span className="mt-0.5 block font-serif text-[17px] italic text-ink-3">{dish.italian ?? dish.region}</span>}
          <span className="mt-1.5 block text-[15px] leading-relaxed text-ink-2">{dish.description}</span>
          {dish.tags.length > 0 && (
            <span className="mt-3 flex flex-wrap gap-2 pl-0.5">
              {dish.tags.map((t) => (
                <Tag key={t} variant={t} size="xs" animated={false} className="!shadow-none" />
              ))}
            </span>
          )}
        </span>
      </button>
      {quickAdd && (
        <button
          type="button"
          onClick={() => {
            add(dish.id);
            toast({ title: `${dish.name} added to your order`, image: dish.image });
          }}
          className="no-print absolute right-0 top-5 grid size-9 place-items-center rounded-full border border-line bg-card text-ink opacity-100 transition hover:border-tomato hover:bg-tomato hover:text-card lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
          aria-label={`Add ${dish.name} to a pickup order`}
        >
          <Plus size={16} />
        </button>
      )}
    </li>
  );
}
