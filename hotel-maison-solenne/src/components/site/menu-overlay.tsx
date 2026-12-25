"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

import { img } from "@/lib/media";
import { nav, phoneHref, site } from "@/lib/site";
import { useUI } from "@/lib/store";

import { useScrollLock } from "./providers";

const pictures: Record<string, string> = {
  "/rooms": img.fourPoster,
  "/dining": img.plateFish,
  "/spa": img.waterFeature,
  "/experiences": img.riva,
  "/the-house": img.facade,
  "/contact": img.balustrade,
};

const ease = [0.76, 0, 0.24, 1] as const;

export function MenuOverlay() {
  const open = useUI((s) => s.menuOpen);
  const setOpen = useUI((s) => s.setMenuOpen);
  const [active, setActive] = React.useState(nav[0].href);
  useScrollLock(open);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease }}
          className="fixed inset-0 z-40 overflow-y-auto bg-ivory"
          data-lenis-prevent
        >
          <div className="mx-auto grid min-h-full max-w-[1680px] grid-cols-1 gap-10 px-5 pb-10 pt-[calc(var(--header-h)+3rem)] sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:px-12">
            <nav aria-label="Site" className="flex flex-col justify-center">
              <ol className="space-y-1 sm:space-y-2">
                {nav.map((item, i) => (
                  <li key={item.href} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "110%", transition: { duration: 0.45, ease } }}
                      transition={{ duration: 0.9, ease, delay: 0.25 + i * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onMouseEnter={() => setActive(item.href)}
                        onFocus={() => setActive(item.href)}
                        onClick={() => setOpen(false)}
                        className="group flex items-baseline gap-5 py-1"
                      >
                        <span className="font-display w-8 text-sm italic text-ink-3 tabular">0{i + 1}</span>
                        <span className="font-display text-[clamp(2.4rem,6.4vw,5.6rem)] leading-[1.02] transition-[color,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3 group-hover:italic">
                          {item.label}
                        </span>
                        <span className="eyebrow hidden text-ink-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:inline">
                          {item.note}
                        </span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ol>
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="relative hidden min-h-[60vh] overflow-hidden lg:block"
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  initial={{ clipPath: "inset(0 0 0 100%)" }}
                  animate={{ clipPath: "inset(0 0 0 0%)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease }}
                  className="absolute inset-0"
                >
                  <Image src={pictures[active]} alt="" fill sizes="45vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="grid gap-6 border-t border-line pt-6 text-[14px] text-ink-2 sm:grid-cols-3 lg:col-span-2"
            >
              <div>
                <p className="eyebrow mb-2 text-ink-3">The house</p>
                {site.address.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <div>
                <p className="eyebrow mb-2 text-ink-3">Reservations</p>
                <a className="link-line block w-fit" href={phoneHref()}>
                  {site.phone}
                </a>
                <a className="link-line block w-fit" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </div>
              <div className="flex flex-wrap items-end gap-x-6 gap-y-2 sm:justify-end">
                <Link href="/reservation" onClick={() => setOpen(false)} className="eyebrow link-line pb-1">
                  Manage a reservation
                </Link>
                <Link href="/experiences#offers" onClick={() => setOpen(false)} className="eyebrow link-line pb-1">
                  Offers
                </Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
