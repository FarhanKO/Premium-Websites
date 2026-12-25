"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUp, Check } from "lucide-react";

import { categories, steps } from "@/lib/products";
import { Wordmark } from "@/components/site/wordmark";
import { Eyebrow, SplitHeading } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { site } from "@/lib/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "error" | "done">("idle");
  const [problem, setProblem] = React.useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fail = (message: string) => {
      setProblem(message);
      setState("error");
    };
    if (!EMAIL_RE.test(email)) return fail("Please enter a valid email address.");
    setState("sending");
    try {
      await post("subscribe", { email });
      setState("done");
    } catch (err) {
      fail(messageOf(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-lg">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.p key="done" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 border-b border-moss py-4 font-display text-2xl italic">
            <Check size={19} className="text-moss" /> You&apos;re on the list. Thank you.
          </motion.p>
        ) : (
          <motion.div key="form" exit={{ opacity: 0, y: -8 }}>
            <label htmlFor="newsletter-email" className="text-sm text-ink-2">
              Your email address
            </label>
            <div className="mt-1 flex h-14 items-center border-b border-ink/50 transition-colors focus-within:border-ink">
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state === "error") setState("idle");
                }}
                placeholder="you@example.com"
                aria-invalid={state === "error"}
                aria-describedby="newsletter-help"
                className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-ink-2"
              />
              <button type="submit" disabled={state === "sending"} className="inline-flex h-full items-center gap-3 pl-5 text-sm font-medium hover:text-forest-3">
                Join us <ArrowRight size={16} />
              </button>
            </div>
            <p id="newsletter-help" role={state === "error" ? "alert" : undefined} className={state === "error" ? "mt-3 text-sm text-danger" : "mt-3 text-sm text-ink-2"}>
              {state === "error" ? problem : "The occasional note, never more. Unsubscribe whenever."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

export function Footer() {
  return (
    <footer>
      <section aria-labelledby="newsletter-title" className="relative overflow-hidden bg-sage">
        <span aria-hidden className="pointer-events-none absolute -top-32 left-1/2 animate-turn select-none text-[20rem] leading-none text-forest/[0.06]">✳</span>
        <div className="relative mx-auto grid max-w-[1600px] items-center gap-10 px-5 py-16 sm:px-10 md:grid-cols-2 md:gap-[8vw] md:py-24 lg:px-[5vw]">
          <div>
            <Eyebrow className="text-ink-2">Letters from the garden</Eyebrow>
            <div id="newsletter-title">
              <SplitHeading text={"A little note.\n*A little goodness.*"} className="mt-5 font-display text-[clamp(2.6rem,4.8vw,4.6rem)] leading-[1] tracking-[-0.055em]" />
            </div>
            <p className="mt-6 max-w-md leading-[1.8] text-ink-2">Slow reads, skin notes, and first dibs on the good stuff. Only when we have something worth sharing.</p>
          </div>
          <Newsletter />
        </div>
      </section>

      <div className="mx-auto max-w-[1600px] px-5 pt-16 sm:px-10 lg:px-[5vw]">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Wordmark className="text-[40px]" />
            <p className="mt-8 font-display text-2xl italic leading-snug text-ink-2">
              Leave a little room
              <br />
              for the good things.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-7">
            <FooterCol title="Shop" links={[{ href: "/shop/", label: "All essentials" }, ...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural }))]} />
            <FooterCol title="Rituals" links={[{ href: "/rituals/", label: "Build yours" }, ...steps.map((s) => ({ href: `/rituals/#${s.id}`, label: s.name }))]} />
            <FooterCol
              title="Studio"
              links={[
                { href: "/about/", label: "Our story" },
                { href: "/about/#beliefs", label: "What we hold to" },
                { href: "/contact/", label: "Get in touch" },
                { href: "/contact/#studio", label: "Visit us" },
              ]}
            />
            <FooterCol
              title="Help"
              links={[
                { href: "/account/", label: "Order history" },
                { href: "/wishlist/", label: "Wishlist" },
                { href: "/contact/#faq", label: "Questions" },
                { href: "/refunds/", label: "Returns & refunds" },
              ]}
            />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-ink/12 py-6 text-xs text-ink-3 lg:flex-row lg:items-center lg:justify-between">
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <Link href="/privacy/" className="underline-offset-4 hover:text-ink hover:underline">Privacy</Link>
            <Link href="/terms/" className="underline-offset-4 hover:text-ink hover:underline">Terms</Link>
            {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-ink hover:underline">Instagram</a>}
            {site.facebook && <a href={site.facebook} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-ink hover:underline">Facebook</a>}
            <span>Test mode: no real payments are taken.</span>
          </p>
          <p>
            Designed &amp; built by{" "}
            <a href={site.authorUrl} className="underline underline-offset-4 hover:text-ink" target="_blank" rel="noreferrer">
              {site.author}
            </a>{" "}
            · Photography via Unsplash
          </p>
          <a href="#main" className="inline-flex items-center gap-2 hover:text-ink">
            Back to the top <ArrowUp size={13} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-3">{title}</p>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm underline-offset-4 hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
