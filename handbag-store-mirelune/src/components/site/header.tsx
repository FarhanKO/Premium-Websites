"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { categories } from "@/lib/products";
import { useCart, useUI, useWishlist } from "@/lib/store";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/shop/", label: "Collections" },
  { href: "/lookbook/", label: "Lookbook" },
  { href: "/our-story/", label: "Our story" },
];
const more = [
  { href: "/insight/", label: "Insight" },
  { href: "/contact/", label: "Contact us" },
];

const icon = "relative grid size-11 place-items-center rounded-full transition-colors hover:bg-current/10";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [away, setAway] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const headerRef = React.useRef<HTMLElement>(null);
  useFocusTrap(menuRef, menuOpen, () => setMenuOpen(false));

  const hydrated = useUI((s) => s.hydrated);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const setSearchOpen = useUI((s) => s.setSearchOpen);
  const inBag = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const saved = useWishlist((s) => s.slugs.length);
  const count = hydrated ? inBag : 0;
  const wishes = hydrated ? saved : 0;

  // Steps aside while you read down the page and comes back as you scroll up.
  React.useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 50);
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 200 && !headerRef.current?.contains(document.activeElement));
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bars that stick below the header follow it.
  React.useEffect(() => {
    document.documentElement.style.setProperty("--header", away ? "0px" : "80px");
  }, [away]);

  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setAway(false);
  }

  const overPhoto = pathname === "/" && !scrolled;
  const current = (href: string) => (pathname.startsWith(href.replace(/\/$/, "")) ? "page" : undefined);

  return (
    <>
      <header
        ref={headerRef}
        onFocus={() => setAway(false)}
        className={cn(
          "group/header sticky top-0 z-40 transition-[transform,margin,background-color,color,box-shadow] duration-300",
          away && "-translate-y-full",
          overPhoto ? "bg-transparent text-white" : "bg-paper text-ink",
          // The margin fills what the bar gives up. Without it the page gets shorter, scrolls itself back and flickers.
          scrolled && "mb-4 sm:mb-8 shadow-[0_6px_24px_-12px_rgba(44,37,33,0.35)] hover:bg-wine hover:text-paper",
        )}
      >
        <div className={cn("grid grid-cols-[1fr_auto_1fr] items-center px-3 transition-[height] duration-300 sm:px-6", scrolled ? "h-20" : "h-24 sm:h-28")}>
          <div className="flex items-center">
            <button type="button" className={icon} aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <Menu size={23} strokeWidth={1.5} />
            </button>
            <nav aria-label="Primary" className="ml-4 hidden items-center gap-7 lg:flex">
              {nav.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={current(l.href)}
                  className="relative py-2 text-[15px] after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link href="/" className="justify-self-center">
            <Logo className={cn("block transition-[height,color] duration-300", scrolled ? "h-14 group-hover/header:text-clay-2" : "h-[4.25rem] sm:h-20", overPhoto && "text-clay-2")} />
            <span className="sr-only">Mirelune home</span>
          </Link>

          <div className="flex items-center justify-end">
            <button type="button" onClick={() => setSearchOpen(true)} className={icon} aria-label="Search products">
              <Search size={21} strokeWidth={1.5} />
            </button>
            <Link href="/account/" className={cn(icon, "hidden sm:grid")} aria-label="Your orders">
              <User size={21} strokeWidth={1.5} />
            </Link>
            <Link href="/wishlist/" className={cn(icon, "hidden sm:grid")} aria-label={`Wishlist, ${wishes} ${wishes === 1 ? "item" : "items"}`}>
              <Heart size={21} strokeWidth={1.5} />
              <Count n={wishes} />
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} className={icon} aria-label={`Bag ${count} ${count === 1 ? "item" : "items"}`}>
              <ShoppingBag size={21} strokeWidth={1.5} />
              <Count n={count} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[60]">
            <motion.div className="absolute inset-0 bg-wine-2/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} />
            <motion.div
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              data-lenis-prevent
              className="absolute inset-y-0 left-0 flex w-full max-w-sm flex-col overflow-y-auto bg-paper shadow-2xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 36 }}
            >
              <div className="relative flex justify-center border-b border-ink/10 px-6 py-7">
                <Logo className="h-20" />
                <button type="button" autoFocus onClick={() => setMenuOpen(false)} className="absolute right-3 top-3 grid size-11 place-items-center rounded-full hover:bg-ink/5" aria-label="Close menu">
                  <X size={22} strokeWidth={1.5} />
                </button>
              </div>
              <nav aria-label="Menu" className="flex-1 px-7 pb-8 pt-5">
                <ul>
                  {[...nav, ...more].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} aria-current={current(l.href)} className="flex items-center gap-3 py-3 font-display text-xl transition-colors hover:text-wine aria-[current=page]:text-wine">
                        {l.label}
                        {l.href === "/insight/" && <Heart size={16} className="fill-wine text-wine" aria-hidden />}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 grid grid-cols-2 gap-x-4 border-t border-ink/10 pt-5 text-ink-2">
                  {[...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural })), { href: "/wishlist/", label: "Wishlist" }, { href: "/account/", label: "Your orders" }, { href: "/faq/", label: "FAQ" }, { href: "/services/", label: "Services" }].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={() => setMenuOpen(false)} className="block py-2 hover:text-wine">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function Count({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span aria-hidden className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-wine px-1 text-[11px] leading-none text-paper ring-1 ring-paper/70">
      {n}
    </span>
  );
}
