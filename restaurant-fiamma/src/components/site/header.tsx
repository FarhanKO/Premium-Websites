"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, ShoppingBag, X } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";
import { FlameMark } from "@/components/ui/primitives";
import { AnimateDigits } from "@/components/unlumen-ui/animate-digits";
import { fullAddress, nav, phoneHref, site } from "@/lib/site";
import { useBag, useUI } from "@/lib/store";
import { cn } from "@/lib/utils";

import { OpenStatus } from "./open-status";
import { useScrollLock } from "./providers";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-1.5 text-tomato", className)} aria-label={`${site.name} home`}>
      <FlameMark className="h-7 w-5 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
      <span className="font-condensed text-[34px] font-extrabold uppercase leading-none tracking-[0.01em]">{site.name}</span>
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  const clean = href.replace(/\/$/, "");
  return pathname === clean || pathname === href || pathname.startsWith(`${clean}/`);
}

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const navOpen = useUI((s) => s.navOpen);
  const setNavOpen = useUI((s) => s.setNavOpen);
  const setBagOpen = useUI((s) => s.setBagOpen);
  const hydrated = useUI((s) => s.hydrated);
  const count = useBag((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  useScrollLock(navOpen);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 420 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  return (
    <>
      <motion.header
        animate={{ y: hidden && !navOpen ? "-110%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
      >
        <div
          className={cn(
            "mx-auto flex h-16 max-w-[1440px] items-center gap-4 rounded-full pl-5 pr-2 transition-[background-color,box-shadow,border-color] duration-500",
            scrolled || navOpen
              ? "border border-line/80 bg-paper/85 shadow-[0_8px_30px_-18px_rgba(30,26,22,0.35)] backdrop-blur-xl"
              : "border border-transparent bg-transparent",
          )}
        >
          <Logo />

          <nav aria-label="Main" className="ml-6 hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors",
                    active ? "text-ink" : "text-ink-2 hover:text-ink",
                  )}
                >
                  {active && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-ink/[0.06]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <OpenStatus className="hidden xl:inline-flex" />
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative flex h-11 items-center gap-2 rounded-full px-3.5 text-ink transition-colors hover:bg-ink/5"
              aria-label={`Open your order, ${hydrated ? count : 0} items`}
            >
              <ShoppingBag size={20} strokeWidth={1.8} />
              <span className="hidden text-sm font-medium sm:inline">Order</span>
              <AnimatePresence>
                {hydrated && count > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="grid h-6 min-w-6 place-items-center rounded-full bg-tomato px-1.5 text-xs font-semibold text-card"
                  >
                    <AnimateDigits value={String(count)} enterBlur={8} enterY={10} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <Link href="/reserve/" className={buttonClasses({ size: "md", className: "hidden sm:inline-flex" })}>
              Book a table
            </Link>
            <button
              type="button"
              onClick={() => setNavOpen(!navOpen)}
              className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5 lg:hidden"
              aria-label={navOpen ? "Close menu" : "Open menu"}
              aria-expanded={navOpen}
            >
              {navOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {navOpen && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-paper px-6 pb-8 pt-28 lg:hidden"
            data-lenis-prevent
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {[{ href: "/", label: "Home" }, ...nav, { href: "/reserve/", label: "Book a table" }, { href: "/account/", label: "My bookings" }].map((item, i) => (
                <motion.div
                  key={item.href + item.label}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setNavOpen(false)}
                    className="block border-b border-line py-3 font-condensed text-5xl font-extrabold uppercase leading-none text-tomato"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="mt-auto space-y-3 pt-10 text-ink-2">
              <OpenStatus />
              <p>{fullAddress()}</p>
              <a href={phoneHref()} className="block font-medium text-ink">
                {site.phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
