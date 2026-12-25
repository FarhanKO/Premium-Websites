"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUp, Check } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { messageOf, post } from "@/lib/api";
import { categories } from "@/lib/products";
import { promoCodes, site } from "@/lib/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Newsletter() {
  const offer = promoCodes.find((p) => p.announce);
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
    <div>
      <h2 className="font-display text-lg">Letters from the studio</h2>
      <p className="mt-3 text-[15px] leading-relaxed">
        {offer ? `Enter your email for ${offer.label}, and` : "Enter your email for"} first access to new pieces, offers and stories.
      </p>
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.p key="done" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex items-start gap-3 rounded-lg bg-paper p-4 text-[15px]">
            <Check size={18} className="mt-0.5 shrink-0 text-wine" />
            <span>
              You&apos;re on the list. {offer && <>Use <strong className="whitespace-nowrap">{offer.code}</strong> at checkout for {offer.label}.</>}
            </span>
          </motion.p>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -8 }} className="mt-4">
            <label htmlFor="newsletter-email" className="sr-only">Your email address</label>
            <div className="flex h-12 items-center border-b border-ink/60 focus-within:border-wine">
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state === "error") setState("idle");
                }}
                placeholder="Your email"
                aria-invalid={state === "error"}
                aria-describedby="newsletter-help"
                className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-2"
              />
              <button type="submit" disabled={state === "sending"} className="inline-flex h-full items-center gap-2 pl-4 text-[15px] font-bold hover:text-wine">
                Subscribe <ArrowRight size={16} />
              </button>
            </div>
            <p id="newsletter-help" role={state === "error" ? "alert" : undefined} className={state === "error" ? "mt-2.5 text-sm font-bold text-wine" : "mt-2.5 text-sm"}>
              {state === "error" ? problem : "Unsubscribe whenever you like."}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Footer() {
  const social = [
    { href: site.instagram, label: "Instagram" },
    { href: site.facebook, label: "Facebook" },
  ].filter((s) => s.href);
  return (
    <footer className="bg-clay-2 text-ink">
      <div className="mx-auto max-w-[1400px] px-5 pb-8 pt-16 sm:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_0.7fr_1.6fr]">
          <div>
            <Logo className="h-28 text-wine" />
            <p className="mt-6 max-w-[26ch] leading-relaxed">Where timeless elegance meets modern sophistication.</p>
          </div>
          <FooterCol title="Shop" links={[{ href: "/shop/", label: "All pieces" }, { href: "/shop/?sort=newest", label: "New arrivals" }, ...categories.map((c) => ({ href: `/shop/?category=${c.id}`, label: c.plural }))]} />
          <FooterCol
            title="About"
            links={[
              { href: "/our-story/", label: "Our story" },
              { href: "/services/", label: "Services" },
              { href: "/contact/", label: "Support" },
              { href: "/shipping/", label: "Shipping" },
              { href: "/refunds/", label: "Returns" },
              { href: "/faq/", label: "FAQ" },
            ]}
          />
          <Newsletter />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ink/20 pt-6 text-sm lg:flex-row lg:items-center lg:justify-between">
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <Link href="/privacy/" className="underline-offset-4 hover:underline">Privacy</Link>
            <Link href="/terms/" className="underline-offset-4 hover:underline">Terms</Link>
            {social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">{s.label}</a>
            ))}
            <span>Test mode: no real payments are taken.</span>
          </p>
          <p>
            Designed &amp; built by{" "}
            <a href={site.authorUrl} className="underline underline-offset-4 hover:text-wine" target="_blank" rel="noreferrer">
              {site.author}
            </a>
          </p>
          <a href="#main" className="inline-flex items-center gap-2 underline-offset-4 hover:underline">
            Back to the top <ArrowUp size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 font-display text-lg">{title}</h2>
      <ul className="space-y-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block py-1 text-[15px] underline-offset-4 hover:text-wine hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
