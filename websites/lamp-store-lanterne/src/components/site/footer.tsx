"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

import { categories, rooms } from "@/lib/products";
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
    <form onSubmit={submit} noValidate className="w-full max-w-md">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.p
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex h-14 items-center gap-3 rounded-full bg-paper/10 px-5 text-paper"
          >
            <Check size={18} className="text-ember-2" /> You&apos;re on the list. Thank you.
          </motion.p>
        ) : (
          <motion.div key="form" exit={{ opacity: 0, y: -8 }}>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <div className="flex h-14 items-center rounded-full border border-paper/20 pl-5 pr-1.5 transition-colors focus-within:border-ember-2">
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
                className="min-w-0 flex-1 bg-transparent text-paper outline-none placeholder:text-paper/50"
              />
              <button type="submit" disabled={state === "sending"} className="inline-flex h-11 items-center gap-2 rounded-full bg-ember px-5 text-sm font-medium text-night transition hover:bg-ember-2">
                Subscribe <ArrowRight size={15} />
              </button>
            </div>
            <p id="newsletter-help" className={state === "error" ? "mt-2 pl-5 text-sm text-ember-2" : "mt-2 pl-5 text-sm text-paper/55"}>
              {state === "error" ? problem : "New drops and lighting notes. Unsubscribe any time."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

export function Footer() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["18%", "0%"]);

  return (
    <footer ref={ref} className="grain relative overflow-hidden bg-night text-paper">
      <div className="mx-auto max-w-[1600px] px-4 pt-20 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.03em]">
              Notes on light,
              <br />
              <span className="italic text-ember-2">now and then.</span>
            </p>
            <div className="mt-8">
              <Newsletter />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-7 lg:col-start-6">
            <FooterCol title="Shop" links={[{ href: "/shop/", label: "All lighting" }, ...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural }))]} />
            <FooterCol title="Rooms" links={[{ href: "/rooms/", label: "All rooms" }, ...rooms.map((r) => ({ href: `/rooms/${r.id}/`, label: r.name }))]} />
            <FooterCol
              title="Company"
              links={[
                { href: "/about/", label: "About us" },
                { href: "/about/#makers", label: "Our makers" },
                { href: "/contact/", label: "Contact" },
                { href: "/contact/#studio", label: "Visit the studio" },
              ]}
            />
            <FooterCol
              title="Help"
              links={[
                { href: "/cart/", label: "Your bag" },
                { href: "/wishlist/", label: "Wishlist" },
                { href: "/account/", label: "Order history" },
                { href: "/contact/#faq", label: "FAQ" },
                { href: "/refunds/", label: "Returns & refunds" },
              ]}
            />
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-3 border-t border-paper/10 py-6 text-xs text-paper/55 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <Link href="/privacy/" className="underline-offset-4 hover:text-paper hover:underline">Privacy</Link>
            <Link href="/terms/" className="underline-offset-4 hover:text-paper hover:underline">Terms</Link>
            {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-paper hover:underline">Instagram</a>}
            {site.facebook && <a href={site.facebook} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-paper hover:underline">Facebook</a>}
            <span>Test mode: no real payments are taken.</span>
          </p>
          <p>
            Designed &amp; built by{" "}
            <a href={site.authorUrl} className="text-paper/80 underline underline-offset-4 hover:text-paper" target="_blank" rel="noreferrer">
              {site.author}
            </a>{" "}
            · Photography via Unsplash
          </p>
        </div>
      </div>

      {/* Full wordmark, descenders included, with room underneath. */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden pb-[3vw] pt-[1vw]">
        <motion.p
          style={{ y }}
          className="whitespace-nowrap text-center font-display text-[24vw] leading-[0.9] tracking-[-0.06em] text-paper/[0.07]"
        >
          Lanterne
        </motion.p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-paper/55">{title}</p>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-paper/75 transition-colors hover:text-ember-2">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
