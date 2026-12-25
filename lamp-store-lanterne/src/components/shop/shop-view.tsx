"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Search, SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { PriceRange } from "@/components/shop/price-range";
import { AppleSwitch } from "@/components/unlumen-ui/apple-switch";
import { buttonClasses, Swatch } from "@/components/ui/primitives";
import { SelectMenu } from "@/components/ui/select-menu";
import { searchProducts } from "@/components/site/search-palette";
import { allFinishes, categories, getCategory, getRoom, products, rooms, type Category, type Product, type Room } from "@/lib/products";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn, formatPrice } from "@/lib/utils";

// Read when needed, because prices can change in the admin.
const priceMin = () => Math.floor(Math.min(...products.map((p) => p.price), 100000) / 50) * 50;
const priceMax = () => Math.max(priceMin() + 50, Math.ceil(Math.max(...products.map((p) => p.price), 50) / 50) * 50);

const sorts = [
  { value: "featured", label: "Featured", hint: "Bestsellers and new pieces first" },
  { value: "newest", label: "Newest", hint: "Latest drops from the studio" },
  { value: "price-asc", label: "Price: low to high", hint: "Start with the essentials" },
  { value: "price-desc", label: "Price: high to low", hint: "Statement pieces first" },
  { value: "rating", label: "Top rated", hint: "Highest reviewed by customers" },
] as const;

type PriceFilter = [number, number];

type Filters = {
  category: Category | null;
  rooms: Room[];
  finishes: string[];
  price: PriceFilter | null;
  inStock: boolean;
  onSale: boolean;
  q: string;
  sort: (typeof sorts)[number]["value"];
};

function readPrice(raw: string | null): PriceFilter | null {
  const m = raw?.match(/^(\d+)-(\d+)$/);
  if (!m) return null;
  const lo = Math.max(priceMin(), Math.min(Number(m[1]), priceMax()));
  const hi = Math.max(priceMin(), Math.min(Number(m[2]), priceMax()));
  return lo < hi && !(lo === priceMin() && hi === priceMax()) ? [lo, hi] : null;
}

const samePrice = (a: PriceFilter | null, b: PriceFilter | null) => a?.[0] === b?.[0] && a?.[1] === b?.[1];

function readFilters(params: URLSearchParams): Filters {
  const list = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  const category = params.get("category") as Category | null;
  const sort = params.get("sort") as Filters["sort"] | null;
  return {
    category: categories.some((c) => c.id === category) ? category : null,
    rooms: list("room").filter((r): r is Room => rooms.some((x) => x.id === r)),
    finishes: list("finish"),
    price: readPrice(params.get("price")),
    inStock: params.get("stock") === "1",
    onSale: params.get("sale") === "1",
    q: params.get("q") ?? "",
    sort: sorts.some((s) => s.value === sort) ? sort! : "featured",
  };
}

function writeFilters(f: Filters) {
  const p = new URLSearchParams();
  if (f.category) p.set("category", f.category);
  if (f.rooms.length) p.set("room", f.rooms.join(","));
  if (f.finishes.length) p.set("finish", f.finishes.join(","));
  if (f.price) p.set("price", `${f.price[0]}-${f.price[1]}`);
  if (f.inStock) p.set("stock", "1");
  if (f.onSale) p.set("sale", "1");
  if (f.q) p.set("q", f.q);
  if (f.sort !== "featured") p.set("sort", f.sort);
  return p.toString();
}

function applyFilters(f: Filters, ignore?: keyof Filters): Product[] {
  const base = f.q.trim() && ignore !== "q" ? searchProducts(f.q) : products;
  return base.filter(
    (p) =>
      (ignore === "category" || !f.category || p.category === f.category) &&
      (ignore === "rooms" || !f.rooms.length || f.rooms.some((r) => p.rooms.includes(r))) &&
      (ignore === "finishes" || !f.finishes.length || p.finishes.some((x) => f.finishes.includes(x.id))) &&
      (ignore === "price" || !f.price || (p.price >= f.price[0] && p.price <= f.price[1])) &&
      (!f.inStock || p.stock > 0) &&
      (!f.onSale || Boolean(p.compareAt)),
  );
}

function sortProducts(list: Product[], sort: Filters["sort"]) {
  const out = [...list];
  const featuredScore = (p: Product) => (p.badge === "Bestseller" ? 0 : p.badge === "New" ? 1 : 2) + (p.stock === 0 ? 10 : 0);
  if (sort === "featured") out.sort((a, b) => featuredScore(a) - featuredScore(b) || a.drop - b.drop);
  if (sort === "newest") out.sort((a, b) => a.drop - b.drop);
  if (sort === "price-asc") out.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") out.sort((a, b) => b.price - a.price);
  if (sort === "rating") out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  return out;
}

/** Reads the URL; suspends during prerender, so the page wraps it in Suspense. */
export function ShopViewFromUrl() {
  const params = useSearchParams();
  return <ShopView search={params.toString()} />;
}

/**
 * The shop for a given query string. The page also renders it with "" as the
 * Suspense fallback, so the default grid ships in the static HTML and nothing
 * jumps when the URL-aware version takes over.
 */
export function ShopView({ search }: { search: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const urlFilters = React.useMemo(() => readFilters(new URLSearchParams(search)), [search]);

  // While the price slider is being dragged, results follow a local draft and
  // the URL is only written when the user lets go.
  const [draftPrice, setDraftPrice] = React.useState<PriceFilter | null>(null);
  const [syncedPrice, setSyncedPrice] = React.useState(urlFilters.price);
  if (!samePrice(syncedPrice, urlFilters.price)) {
    setSyncedPrice(urlFilters.price);
    setDraftPrice(null);
  }
  const filters = React.useMemo(() => (draftPrice ? { ...urlFilters, price: readPrice(`${draftPrice[0]}-${draftPrice[1]}`) } : urlFilters), [urlFilters, draftPrice]);
  const [query, setQuery] = React.useState(filters.q);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  useFocusTrap(sheetRef, sheetOpen, () => setSheetOpen(false));
  // Keep the search box in sync when the URL changes (back button, chip removal).
  const [syncedQ, setSyncedQ] = React.useState(filters.q);
  if (syncedQ !== filters.q) {
    setSyncedQ(filters.q);
    setQuery(filters.q);
  }

  const update = React.useCallback(
    (patch: Partial<Filters>) => {
      const next = writeFilters({ ...urlFilters, ...patch });
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    },
    [urlFilters, pathname, router],
  );

  const priceControls = {
    value: draftPrice ?? filters.price ?? ([priceMin(), priceMax()] as PriceFilter),
    onChange: (v: PriceFilter) => setDraftPrice(v),
    onCommit: (v: PriceFilter) => {
      setDraftPrice(v);
      update({ price: readPrice(`${v[0]}-${v[1]}`) });
    },
  };

  // Debounce typing into the URL.
  React.useEffect(() => {
    if (query === urlFilters.q) return;
    const t = setTimeout(() => update({ q: query }), 250);
    return () => clearTimeout(t);
  }, [query, urlFilters.q, update]);

  const results = React.useMemo(() => sortProducts(applyFilters(filters), filters.sort), [filters]);

  const room = filters.rooms.length === 1 ? getRoom(filters.rooms[0]) : null;
  const title = filters.category ? getCategory(filters.category).plural : room ? `${room.name} lighting` : "All lighting";
  const blurb = filters.category ? getCategory(filters.category).blurb : room ? room.description + "." : "Pendants, lamps and sconces, finished by hand in small batches.";

  const chips: { label: string; clear: () => void }[] = [
    ...filters.rooms.map((r) => ({ label: getRoom(r).name, clear: () => update({ rooms: filters.rooms.filter((x) => x !== r) }) })),
    ...filters.finishes.map((id) => ({ label: allFinishes.find((f) => f.id === id)?.name ?? id, clear: () => update({ finishes: filters.finishes.filter((x) => x !== id) }) })),
    ...(filters.price ? [{ label: `${formatPrice(filters.price[0])} – ${formatPrice(filters.price[1])}`, clear: () => update({ price: null }) }] : []),
    ...(filters.inStock ? [{ label: "In stock", clear: () => update({ inStock: false }) }] : []),
    ...(filters.onSale ? [{ label: "On sale", clear: () => update({ onSale: false }) }] : []),
    ...(filters.q ? [{ label: `“${filters.q}”`, clear: () => update({ q: "" }) }] : []),
  ];
  const clearAll = () => router.replace(filters.category ? `${pathname}?category=${filters.category}` : pathname, { scroll: false });

  const panel = <FilterPanel filters={filters} update={update} price={priceControls} />;

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-28 sm:px-8">
      <div className="border-b border-ink/10 pb-10 pt-12 sm:pt-16">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-3">
          <Link href="/" className="hover:text-ink">Home</Link> <span className="mx-1.5">/</span>
          <Link href="/shop/" className="hover:text-ink">Shop</Link>
          {filters.category && (
            <>
              <span className="mx-1.5">/</span>
              <span className="text-ink">{getCategory(filters.category).plural}</span>
            </>
          )}
        </nav>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 key={title} className="animate-fade-up font-display text-[clamp(3rem,7vw,6.5rem)] leading-[0.9] tracking-[-0.04em]">
              {title}
            </h1>
            <p className="mt-4 max-w-md text-ink-2">{blurb}</p>
            {room && (
              <Link href={`/rooms/${room.id}/`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
                Step into the {room.name.toLowerCase()} for lighting ideas <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-3" aria-live="polite">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        <div className="no-scrollbar -mx-4 mt-10 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Category">
          {[{ id: null, label: "All", count: applyFilters(filters, "category").length }, ...categories.map((c) => ({ id: c.id, label: c.plural, count: applyFilters({ ...filters, category: c.id }).length }))].map((c) => {
            const active = filters.category === c.id;
            return (
              <button
                key={c.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => update({ category: c.id })}
                className={cn("relative shrink-0 rounded-full border px-4 py-2 text-sm transition-colors", active ? "border-ink text-paper" : "border-ink/15 hover:border-ink/40")}
              >
                {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">
                  {c.label} <span className={cn("ml-1 text-xs", active ? "text-paper/60" : "text-ink-3")}>{c.count}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-ink/10 bg-paper/90 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:flex-nowrap sm:px-8">
        <button type="button" onClick={() => setSheetOpen(true)} className={buttonClasses({ variant: "outline", size: "sm", className: "lg:hidden" })}>
          <SlidersHorizontal size={15} /> Filters {chips.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-ember text-[11px] text-night">{chips.length}</span>}
        </button>
        <label className="order-last flex h-9 w-full min-w-0 items-center gap-2 rounded-full bg-paper-2 px-3.5 sm:order-none sm:w-auto sm:max-w-xs sm:flex-1">
          <Search size={15} className="shrink-0 text-ink-3" />
          <span className="sr-only">Search the shop</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-3" />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>
        <SelectMenu label="Sort by" value={filters.sort} options={[...sorts]} onChange={(sort) => update({ sort })} className="ml-auto" />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="no-scrollbar sticky top-36 max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain pb-8 pl-3 pr-1 -ml-3" data-lenis-prevent>{panel}</div>
        </aside>

        <div>
          <AnimatePresence initial={false}>
            {chips.length > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mb-6 flex flex-wrap items-center gap-2">
                  {chips.map((c) => (
                    <button key={c.label} type="button" onClick={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1.5 text-sm hover:bg-paper-3" aria-label={`Remove filter ${c.label}`}>
                      {c.label} <X size={13} />
                    </button>
                  ))}
                  <button type="button" onClick={clearAll} className="ml-1 text-sm text-ink-3 underline underline-offset-4 hover:text-ink">
                    Clear all
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {results.length === 0 ? (
            <div className="rounded-3xl bg-paper-2 px-6 py-20 text-center">
              <p className="font-display text-3xl">Nothing matches those filters.</p>
              <p className="mt-2 text-ink-2">Try removing a filter or searching for something broader.</p>
              <button type="button" onClick={clearAll} className={buttonClasses({ className: "mt-6" })}>
                Clear filters
              </button>
            </div>
          ) : (
            <>
            <h2 className="sr-only">{results.length} products</h2>
            <motion.ul layout className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((p, i) => (
                  <motion.li
                    key={p.slug}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ProductCard product={p} priority={i < 3} sizes="(min-width: 1024px) 28vw, (min-width: 768px) 33vw, 50vw" />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div className="absolute inset-0 bg-night/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetOpen(false)} />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-[28px] bg-paper"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                <p className="font-display text-2xl">Filters</p>
                <button type="button" onClick={() => setSheetOpen(false)} className="grid size-10 place-items-center rounded-full" aria-label="Close filters">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6" data-lenis-prevent>
                {panel}
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-ink/10 p-5">
                <button type="button" onClick={clearAll} className={buttonClasses({ variant: "outline" })}>
                  Clear
                </button>
                <button type="button" onClick={() => setSheetOpen(false)} className={buttonClasses()}>
                  Show {results.length}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterPanel({
  filters,
  update,
  price,
}: {
  filters: Filters;
  update: (p: Partial<Filters>) => void;
  price: { value: PriceFilter; onChange: (v: PriceFilter) => void; onCommit: (v: PriceFilter) => void };
}) {
  const toggle = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const usedFinishes = allFinishes.filter((f) => products.some((p) => p.finishes.some((x) => x.id === f.id)));

  return (
    <div className="space-y-9">
      <FilterGroup title="Price">
        <PriceRange
          min={priceMin()}
          max={priceMax()}
          value={price.value}
          onChange={price.onChange}
          onCommit={price.onCommit}
          prices={applyFilters(filters, "price").map((p) => p.price)}
          count={applyFilters(filters).length}
        />
      </FilterGroup>

      <FilterGroup title="Room">
        <ul className="space-y-1">
          {rooms.map((r) => {
            const checked = filters.rooms.includes(r.id);
            const count = applyFilters({ ...filters, rooms: [r.id] }).length;
            return (
              <li key={r.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg py-1.5 text-sm">
                  <input type="checkbox" checked={checked} onChange={() => update({ rooms: toggle(filters.rooms, r.id) })} className="size-4 rounded accent-ink" />
                  <span className="flex-1">{r.name}</span>
                  <span className="text-xs text-ink-3">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </FilterGroup>

      <FilterGroup title="Finish">
        <div className="grid grid-cols-2 gap-2">
          {usedFinishes.map((f) => {
            const active = filters.finishes.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => update({ finishes: toggle(filters.finishes, f.id) })}
                className={cn("flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-left text-xs transition-colors", active ? "border-ink bg-ink text-paper" : "border-ink/12 hover:border-ink/40")}
              >
                <Swatch finish={f} size={14} />
                <span className="truncate">{f.name}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>


      <FilterGroup title="Availability">
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span>In stock only</span>
            <AppleSwitch size="sm" tone="accent" checked={filters.inStock} onCheckedChange={(v) => update({ inStock: v })} aria-label="In stock only" />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>On sale</span>
            <AppleSwitch size="sm" tone="accent" checked={filters.onSale} onCheckedChange={(v) => update({ onSale: v })} aria-label="On sale" />
          </div>
        </div>
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">{title}</legend>
      {children}
    </fieldset>
  );
}
