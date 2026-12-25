"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";

import { buttonClasses } from "@/components/ui/button-classes";
import { useUI } from "@/lib/store";
import { phoneHref, site } from "@/lib/site";
import { cn } from "@/lib/utils";

import { Wordmark } from "./crest";
import { MenuOverlay } from "./menu-overlay";

/** Routes that open on a full-bleed photograph or film, so the header starts in white. */
const MEDIA_HEROES = ["/", "/rooms", "/dining", "/spa", "/experiences", "/the-house", "/contact"];

export function Header() {
  const pathname = usePathname();
  const menuOpen = useUI((s) => s.menuOpen);
  const setMenuOpen = useUI((s) => s.setMenuOpen);
  const { scrollY } = useScroll();
  const [solid, setSolid] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    // a pinned film hero keeps the header clear and white for as long as it fills the screen
    const film = document.querySelector<HTMLElement>("[data-film-hero]");
    const inFilm = !!film && y < film.offsetTop + film.offsetHeight - window.innerHeight * 1.05;
    setSolid(y > 40 && !inFilm);
    setHidden(y > 480 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  const overMedia = MEDIA_HEROES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const light = overMedia && !solid && !menuOpen;
  const inBooking = pathname.startsWith("/book");

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden && !menuOpen ? "-100%" : "0%" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,color,border-color,backdrop-filter] duration-500",
          light ? "border-b border-white/0 text-white" : "text-ink",
          solid && !menuOpen && "border-b border-line bg-ivory/85 backdrop-blur-md",
          menuOpen && "bg-transparent",
        )}
      >
        <div className="mx-auto grid h-[var(--header-h)] max-w-[1680px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="group flex items-center gap-3"
            >
              <span aria-hidden className="relative block h-3 w-7">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    menuOpen ? "translate-y-1.5 rotate-[20deg]" : "group-hover:scale-x-75",
                  )}
                  style={{ transformOrigin: menuOpen ? "center" : "left" }}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ease-[var(--ease-out-expo)]",
                    menuOpen ? "-translate-y-1.5 -rotate-[20deg]" : "",
                  )}
                />
              </span>
              <span className="eyebrow max-[359px]:sr-only">{menuOpen ? "Close" : "Menu"}</span>
            </button>
            <nav aria-label="Primary" className="hidden items-center gap-7 xl:flex">
              {[
                { href: "/rooms", label: "Rooms" },
                { href: "/dining", label: "Dining" },
                { href: "/spa", label: "Spa" },
              ].map((l) => (
                <Link key={l.href} href={l.href} className={cn("eyebrow link-line pb-1", pathname.startsWith(l.href) && "bg-[length:100%_1px]")}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link href="/" className="justify-self-center">
            <Wordmark />
            <span className="sr-only">, home</span>
          </Link>

          <div className="flex items-center justify-end gap-6">
            <a href={phoneHref()} className="eyebrow link-line hidden pb-1 lg:inline">
              {site.phone}
            </a>
            <Link href="/reservation" className="eyebrow link-line hidden pb-1 md:inline">
              My stay
            </Link>
            {!inBooking && (
              <Link
                href="/book"
                className={buttonClasses({
                  variant: light ? "light" : "ink",
                  size: "sm",
                  className: "px-4 sm:px-5",
                })}
              >
                Reserve
              </Link>
            )}
          </div>
        </div>
      </motion.header>
      <MenuOverlay />
    </>
  );
}
