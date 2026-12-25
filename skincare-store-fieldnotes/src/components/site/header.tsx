"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Heart, Menu, Search, X } from "lucide-react";

import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { Wordmark } from "@/components/site/wordmark";
import { categories } from "@/lib/products";
import { promoCodes, site } from "@/lib/site";
import { useCart, useUI, useWishlist } from "@/lib/store";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn, formatPrice } from "@/lib/utils";

const nav = [
  { href: "/shop/", label: "Shop all" },
  { href: "/rituals/", label: "Our rituals" },
  { href: "/about/", label: "Our story" },
  { href: "/contact/", label: "Contact" },
];

export function Header() {
  const offer = promoCodes.find((p) => p.announce);
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  useFocusTrap(menuRef, mobileOpen, () => setMobileOpen(false));

  const hydrated = useUI((s) => s.hydrated);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const setSearchOpen = useUI((s) => s.setSearchOpen);
  const inBag = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const count = hydrated ? inBag : 0;
  const wishCount = useWishlist((s) => s.slugs.length);

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
  React.useEffect(() => scrollY.on("change", (y) => setScrolled(y > 40)), [scrollY]);

  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  const current = (href: string) => (pathname.startsWith(href.replace(/\/$/, "")) ? "page" : undefined);

  return (
    <>
      <motion.div aria-hidden className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-clay" style={{ scaleX: progress }} />
      <p className="bg-forest px-4 py-2.5 text-center text-xs tracking-[0.04em] text-paper">
        A little more care, delivered free over {formatPrice(site.freeShippingThreshold)}
        {offer && (
          <span className="hidden sm:inline">
            <span aria-hidden className="mx-3 text-clay-2">✳</span>
            Use <strong className="font-semibold text-clay-2">{offer.code}</strong> for {offer.label}
          </span>
        )}
      </p>

      {/* The margin fills what the bar gives up. Without it the page gets shorter, scrolls itself back and flickers. */}
      <header className={cn("sticky top-0 z-40 border-b bg-paper/95 backdrop-blur-lg transition-[border-color,margin] duration-300", scrolled ? "mb-2 border-ink/12 lg:mb-5" : "border-transparent")}>
        <div className={cn("mx-auto grid max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 transition-[height] duration-300 sm:px-10 lg:px-[5vw]", scrolled ? "h-16" : "h-[72px] lg:h-[84px]")}>
          <button type="button" className="-ml-2 grid size-11 place-items-center lg:hidden" aria-label="Open menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>
            <Menu size={21} strokeWidth={1.5} />
          </button>
          <Link href="/" className="justify-self-center lg:justify-self-start">
            <Wordmark />
            <span className="sr-only"> home</span>
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-[clamp(1.5rem,3vw,3rem)] lg:flex">
            {nav.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={current(l.href)}
                className="relative py-2 text-sm after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="-mr-2 flex items-center justify-end sm:gap-1">
            <button type="button" onClick={() => setSearchOpen(true)} className="grid size-11 place-items-center transition-colors hover:text-bark" aria-label="Search products">
              <Search size={19} strokeWidth={1.5} />
            </button>
            <Link href="/wishlist/" className="relative hidden size-11 place-items-center transition-colors hover:text-bark sm:grid" aria-label={`Wishlist, ${hydrated ? wishCount : 0} items`}>
              <Heart size={19} strokeWidth={1.5} />
              {hydrated && wishCount > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-clay" aria-hidden />}
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} className="inline-flex h-11 items-center gap-2 px-2 text-sm">
              {/* Name comes from the content ("Bag 2 items"), so it always matches what is shown. */}
              <span className="sr-only sm:not-sr-only">Bag</span>
              <span aria-hidden className={cn("grid size-7 place-items-center rounded-full border text-xs transition-colors", count ? "border-forest bg-forest text-paper" : "border-ink/25")}>
                <AnimateDigits value={String(count)} className="min-w-[1ch]" enterBlur={6} enterY={10} />
              </span>
              <span className="sr-only">
                {" "}
                {count} {count === 1 ? "item" : "items"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={menuRef}
            className="fixed inset-0 z-[60] flex flex-col bg-paper lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
          >
            <div className="flex h-[72px] items-center justify-between px-4 sm:px-10">
              <Wordmark />
              <button type="button" autoFocus onClick={() => setMobileOpen(false)} className="-mr-2 grid size-11 place-items-center" aria-label="Close menu">
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>
            <nav aria-label="Menu" className="flex-1 overflow-y-auto px-4 pb-10 pt-4 sm:px-10">
              <ul>
                {nav.map((item, i) => (
                  <motion.li key={item.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05, ease: [0.16, 1, 0.3, 1], duration: 0.7 }}>
                    <Link href={item.href} className="flex items-center justify-between border-b border-ink/12 py-4 font-display text-[2.6rem] leading-tight tracking-[-0.045em]">
                      {item.label} <ArrowUpRight size={22} strokeWidth={1.5} className="text-clay" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-1">
                {[...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural })), { href: "/wishlist/", label: "Wishlist" }, { href: "/account/", label: "Orders" }].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block py-2.5 text-ink-2">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
