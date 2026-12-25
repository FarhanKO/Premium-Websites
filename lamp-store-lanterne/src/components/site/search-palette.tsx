"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CornerDownLeft, Search } from "lucide-react";

import { categories, getCategory, products, rooms, type Product } from "@/lib/products";
import { useUI } from "@/lib/store";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn, formatPrice } from "@/lib/utils";

function searchText(p: Product) {
  return [p.name, p.tagline, p.designer, getCategory(p.category).plural, ...p.finishes.map((f) => f.name), ...p.rooms]
    .join(" ")
    .toLowerCase();
}

export function searchProducts(query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return products.filter((p) => {
    const text = searchText(p);
    return terms.every((t) => text.includes(t));
  });
}

export function SearchPalette() {
  const open = useUI((s) => s.searchOpen);
  const setOpen = useUI((s) => s.setSearchOpen);
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  const results = React.useMemo(
    () => (query.trim() ? searchProducts(query) : products.filter((p) => p.badge === "Bestseller")).slice(0, 7),
    [query],
  );

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea, select");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const [wasOpen, setWasOpen] = React.useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
    }
  }

  React.useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    }
    if (e.key === "Enter") {
      const hit = results[active];
      if (hit) go(`/shop/${hit.slug}/`);
      else if (query.trim()) go(`/shop/?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-night/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-paper shadow-[0_40px_120px_-20px_rgba(0,0,0,0.5)]"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
          >
            <div className="flex items-center gap-3 border-b border-ink/10 px-5">
              <Search size={19} className="text-ink-3" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search pendants, brass, bedroom…"
                className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-ink-3"
                aria-label="Search"
                role="combobox"
                aria-expanded="true"
                aria-controls="search-results"
                aria-activedescendant={results[active] ? `sr-${results[active].slug}` : undefined}
              />
              <kbd className="rounded-md border border-ink/15 px-2 py-1 font-mono text-[11px] text-ink-3">Esc</kbd>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3" data-lenis-prevent>
              <p className="px-3 pb-2 pt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">
                {query.trim() ? `${results.length ? "Products" : "No matches"}` : "Popular right now"}
              </p>
              <ul id="search-results" role="listbox">
                {results.map((p, i) => (
                  <li
                      key={p.slug}
                      id={`sr-${p.slug}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(`/shop/${p.slug}/`)}
                      className={cn("flex w-full cursor-pointer items-center gap-4 rounded-2xl p-2.5 text-left transition-colors", i === active && "bg-paper-2")}
                    >
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-paper-2">
                        <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="truncate text-sm text-ink-3">
                          {getCategory(p.category).name} · {p.finishes.map((f) => f.name).join(", ")}
                        </p>
                      </div>
                      <span className="text-sm tabular-nums">{formatPrice(p.price)}</span>
                      {i === active && <CornerDownLeft size={15} className="text-ink-3" />}
                  </li>
                ))}
              </ul>
              {query.trim() && results.length === 0 && (
                <p className="px-3 pb-4 text-sm text-ink-2">Try a finish like “brass”, a room like “bedroom”, or a type like “pendant”.</p>
              )}
              {!query.trim() && (
                <div className="mt-3 border-t border-ink/10 px-3 pt-4">
                  <p className="pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">Jump to</p>
                  <div className="flex flex-wrap gap-2">
                    {[...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural })), { href: "/rooms/", label: "All rooms" }, ...rooms.slice(0, 3).map((r) => ({ href: `/rooms/${r.id}/`, label: r.name }))].map((l) => (
                      <button key={l.href} type="button" onClick={() => go(l.href)} className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3.5 py-1.5 text-sm hover:border-ink">
                        {l.label} <ArrowRight size={13} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
