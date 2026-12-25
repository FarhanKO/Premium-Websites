"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";

import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { categories, getProduct, products, rooms } from "@/lib/products";
import { promoCodes, site } from "@/lib/site";
import { useCart, useUI, useWishlist } from "@/lib/store";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn, formatPrice } from "@/lib/utils";
import { Price } from "@/components/ui/primitives";

export function Header() {
  const featured = getProduct("dusk-dome-pendant") ?? products[0];
  const offer = promoCodes.find((p) => p.announce);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [overHero, setOverHero] = React.useState(isHome);
  const [megaOpen, setMegaOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  useFocusTrap(menuRef, mobileOpen);

  const hydrated = useUI((s) => s.hydrated);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const setSearchOpen = useUI((s) => s.setSearchOpen);
  const cartCount = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const wishCount = useWishlist((s) => s.slugs.length);

  React.useEffect(() => {
    if (!isHome) return;
    const hero = document.getElementById("hero");
    const onScroll = () => {
      const limit = (hero?.offsetHeight ?? window.innerHeight) - 72;
      setOverHero(window.scrollY < limit);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMegaOpen(false);
    setMobileOpen(false);
  }

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const dark = isHome && overHero && !megaOpen;

  return (
    <>
      <div className="relative z-50 bg-night text-paper/80">
        <p className="intro-gate mx-auto max-w-[1600px] px-4 py-2 text-center text-[12px] tracking-wide sm:px-8">
          Free shipping over {formatPrice(site.freeShippingThreshold)}
          {offer && (
            <>
              {" "}
              <span className="mx-2 text-ember">✦</span> Use <span className="font-mono text-ember-2">{offer.code}</span> for {offer.label}
            </>
          )}
        </p>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,color,border-color] duration-500",
          dark ? "border-b border-transparent bg-night text-paper" : "border-b border-ink/10 bg-paper/85 text-ink backdrop-blur-xl",
        )}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="intro-gate mx-auto grid h-16 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8">
          <nav className="flex items-center gap-1" aria-label="Primary">
            <button
              type="button"
              className="-ml-2 grid size-10 place-items-center rounded-full lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="hidden items-center gap-1 lg:flex">
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-controls="mega-menu"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((o) => !o)}
                className="rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:bg-current/10"
              >
                Shop
              </button>
              {[
                { href: "/rooms/", label: "Rooms", wide: false },
                ...categories.slice(0, 2).map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural, wide: true })),
                { href: "/about/", label: "About", wide: false },
                { href: "/contact/", label: "Contact", wide: false },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onMouseEnter={() => setMegaOpen(false)}
                  aria-current={pathname === l.href.replace(/\/$/, "") || pathname === l.href ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition-colors hover:bg-current/10 aria-[current=page]:bg-current/10",
                    l.wide && "hidden xl:inline-flex",
                  )}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </nav>

          <Link href="/" className="font-display text-[26px] leading-none tracking-[-0.04em]" aria-label="Lanterne home">
            Lanterne<span className="text-ember">.</span>
          </Link>

          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm transition-colors hover:bg-current/10 md:inline-flex"
            >
              {/* Accessible name is the visible word "Search" (WCAG 2.5.3); the shortcut hint is decorative. */}
              <Search size={17} aria-hidden />
              <span className="opacity-75">Search</span>
              <span className="sr-only"> products</span>
              <kbd aria-hidden className="rounded border border-current/25 px-1.5 font-mono text-[10px] opacity-80">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-full md:hidden"
              aria-label="Search products"
            >
              <Search size={19} />
            </button>
            <Link href="/wishlist/" className="relative hidden size-10 place-items-center rounded-full transition-colors hover:bg-current/10 sm:grid" aria-label={`Wishlist, ${wishCount} items`}>
              <Heart size={19} />
              {hydrated && wishCount > 0 && (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-ember" aria-hidden />
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className={cn(
                "relative ml-1 inline-flex h-10 items-center gap-1.5 rounded-full pl-3 pr-3 text-sm font-medium transition-colors sm:gap-2 sm:pr-3.5",
                dark ? "bg-paper text-night hover:bg-ember-3" : "bg-ink text-paper hover:bg-night-3",
              )}
            >
              {/* Name comes from the content ("Bag 2 items"), so it always matches what is shown. */}
              <ShoppingBag size={17} aria-hidden />
              <span className="sr-only sm:not-sr-only">Bag</span>
              <span aria-hidden>
                <AnimateDigits value={String(hydrated ? cartCount : 0)} className="min-w-[1ch]" enterBlur={8} enterY={14} />
              </span>
              <span className="sr-only">
                {" "}
                {hydrated ? cartCount : 0} {(hydrated ? cartCount : 0) === 1 ? "item" : "items"}
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {megaOpen && (
            <motion.div
              id="mega-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 top-full hidden border-b border-ink/10 bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(26,23,20,0.35)] lg:block"
            >
              <div className="mx-auto grid max-w-[1600px] grid-cols-12 gap-10 px-8 py-10">
                <div className="col-span-4">
                  <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">By type</p>
                  <ul className="space-y-1">
                    {categories.map((c, i) => (
                      <motion.li key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                        <Link href={`/shop/?category=${c.id}`} className="group flex items-baseline justify-between border-b border-ink/10 py-2.5">
                          <span className="font-display text-2xl tracking-tight transition-transform duration-300 group-hover:translate-x-1.5">{c.plural}</span>
                          <span className="font-mono text-xs text-ink-3">{products.filter((p) => p.category === c.id).length}</span>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                  <Link href="/shop/" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
                    Shop all lighting <ArrowUpRight size={15} />
                  </Link>
                </div>
                <div className="col-span-4">
                  <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">By room</p>
                  <div className="grid grid-cols-2 gap-3">
                    {rooms.map((r) => (
                      <Link key={r.id} href={`/rooms/${r.id}/`} className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-paper-2">
                        <Image src={r.image} alt="" fill sizes="200px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        <span className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent" />
                        <span className="absolute bottom-2 left-3 text-sm font-medium text-paper">{r.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <Link href={`/shop/${featured.slug}/`} className="group col-span-4 flex flex-col overflow-hidden rounded-2xl bg-night text-paper">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={featured.images[1] ?? featured.images[0]} alt={featured.name} fill sizes="400px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="flex items-end justify-between p-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ember-2">Signature piece</p>
                      <p className="mt-1 font-display text-2xl">{featured.name}</p>
                    </div>
                    <Price price={featured.price} />
                  </div>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={menuRef}
            className="fixed inset-0 z-[60] flex flex-col bg-night text-paper lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
          >
            <div className="flex h-16 items-center justify-between px-4">
              <span className="font-display text-[26px] tracking-[-0.04em]">
                Lanterne<span className="text-ember">.</span>
              </span>
              <button type="button" autoFocus onClick={() => setMobileOpen(false)} className="grid size-10 place-items-center rounded-full" aria-label="Close menu">
                <X size={22} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 pb-10 pt-6">
              <ul>
                {[{ href: "/shop/", label: "Shop all" }, { href: "/rooms/", label: "Rooms" }, ...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural })), { href: "/about/", label: "About us" }, { href: "/contact/", label: "Contact" }, { href: "/wishlist/", label: "Wishlist" }, { href: "/account/", label: "Orders" }].map(
                  (item, i) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 + i * 0.05, ease: [0.16, 1, 0.3, 1], duration: 0.7 }}
                    >
                      <Link href={item.href} className="flex items-center justify-between border-b border-paper/10 py-4 font-display text-4xl tracking-tight">
                        {item.label}
                        <ArrowUpRight size={22} className="text-ember-2" />
                      </Link>
                    </motion.li>
                  ),
                )}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
