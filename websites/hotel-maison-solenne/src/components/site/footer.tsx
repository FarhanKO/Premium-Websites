"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useTransform } from "motion/react";

import { Arrow } from "@/components/ui/primitives";
import { buttonClasses } from "@/components/ui/button-classes";
import { img } from "@/lib/media";
import { messageOf, post } from "@/lib/api";
import { nav, phoneHref, site, socials } from "@/lib/site";
import { useUI } from "@/lib/store";
import { words } from "@/lib/story";
import { EMAIL_RE } from "@/lib/utils";

import { useNow } from "./providers";
import { Crest } from "./crest";

const policies = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms of stay" },
  { href: "/refunds", label: "Cancellations" },
];

export function Footer() {
  const pathname = usePathname();
  return pathname.startsWith("/book") ? <CompactFooter /> : <FullFooter />;
}

function FullFooter() {
  const w = words("footer");
  const year = useNow()?.getFullYear();
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-18%", "0%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  const toast = useUI((s) => s.toast);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const [busy, setBusy] = React.useState(false);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await post("subscribe", { email });
      setEmail("");
      toast({ title: "You are on the list", description: "You can leave at any time, from any letter." });
    } catch (err) {
      setError(messageOf(err));
    }
    setBusy(false);
  };

  return (
    <footer ref={ref} className="relative isolate overflow-hidden bg-night text-white">
      <motion.div style={{ y, scale }} className="absolute inset-0 -z-10">
        <Image src={img.palmsDusk} alt="" fill sizes="100vw" className="object-cover" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(10,9,8,0.35),rgba(10,9,8,0.25)_40%,rgba(10,9,8,0.78))]" />

      <div className="mx-auto flex min-h-[100svh] max-w-[1680px] flex-col px-5 pb-8 pt-28 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow text-white/70">{w.eyebrow}</p>
            <p className="font-display mt-6 max-w-3xl text-[clamp(2.2rem,5vw,4.6rem)] leading-[1.04] text-shadow-soft">
              {w.title} {w.accent && <em>{w.accent}</em>}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/book" className={buttonClasses({ variant: "light-solid", size: "lg" })}>
                Check availability <Arrow />
              </Link>
              <Link href="/contact" className={buttonClasses({ variant: "light", size: "lg" })}>
                Speak to the concierge
              </Link>
            </div>
          </div>

          <form onSubmit={subscribe} noValidate className="self-end lg:max-w-md lg:justify-self-end">
            <label htmlFor="newsletter" className="eyebrow text-white/70">
              Letters from the house
            </label>
            <p className="mt-3 text-[15px] leading-relaxed text-white/80">{w.body}</p>
            <div className="mt-5 flex border-b border-white/50 focus-within:border-white">
              <input
                id="newsletter"
                type="email"
                autoComplete="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? "newsletter-error" : undefined}
                className="w-full bg-transparent py-3 text-[15px] text-white outline-none placeholder:text-white/75"
              />
              <button type="submit" disabled={busy} className="eyebrow group flex items-center gap-3 pl-4 text-white">
                Subscribe <Arrow />
              </button>
            </div>
            {error && (
              <p id="newsletter-error" role="alert" className="mt-2 text-[13px] text-[#f3c4b8]">
                {error}
              </p>
            )}
          </form>
        </div>

        <div className="mt-auto pt-24">
          <div className="grid gap-10 border-t border-white/25 pt-10 text-[14px] text-white/80 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr]">
            <Crest className="size-24 text-white/90" />
            <div>
              <p className="eyebrow mb-3 text-white/75">Visit</p>
              {site.address.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div>
              <p className="eyebrow mb-3 text-white/75">Contact</p>
              <a href={phoneHref()} className="link-line block w-fit">
                {site.phone}
              </a>
              <a href={`mailto:${site.email}`} className="link-line block w-fit">
                {site.email}
              </a>
              <Link href="/reservation" className="link-line mt-3 block w-fit">
                Manage a reservation
              </Link>
            </div>
            <nav aria-label="Footer">
              <p className="eyebrow mb-3 text-white/75">Explore</p>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                {nav.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-line">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/experiences#offers" className="link-line">
                    Offers
                  </Link>
                </li>
                <li>
                  <Link href="/book" className="link-line">
                    Reserve
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <p aria-hidden className="font-display mt-14 select-none whitespace-nowrap text-center text-[15.6vw] uppercase leading-[0.8] tracking-[-0.02em] text-white/95 lg:text-[14.2vw]">
            {site.short}
          </p>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/25 pt-5 text-[12.5px] text-white/75 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {site.name}. Test mode: no real payments are taken. Designed & built by{" "}
              <a href="https://github.com/FarhanKO" target="_blank" rel="noreferrer" className="link-line">
                MD Farhan
              </a>
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {policies.map((p) => (
                <Link key={p.href} href={p.href} className="link-line">
                  {p.label}
                </Link>
              ))}
              {socials().map((s) => (
                <a key={s.label} href={s.href} className="link-line" target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function CompactFooter() {
  return (
    <footer className="border-t border-line bg-ivory">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-5 py-6 text-[12.5px] text-ink-3 sm:flex-row sm:justify-between sm:px-8 lg:px-12">
        <p>
          Need a hand? <a className="link-line text-ink" href={phoneHref()}>{site.phone}</a> · {site.phoneHours}
        </p>
        <p className="flex flex-wrap gap-x-5 gap-y-1">
          <span>Test mode: no real payments are taken</span>
          {policies.map((p) => (
            <Link key={p.href} href={p.href} className="link-line">
              {p.label}
            </Link>
          ))}
        </p>
      </div>
    </footer>
  );
}
