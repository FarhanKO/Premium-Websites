"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { FlameMark } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { fullAddress, nav, phoneHref, site, socials } from "@/lib/site";
import { useUI } from "@/lib/store";
import { EMAIL_RE } from "@/lib/utils";

export function Footer() {
  const toast = useUI((s) => s.toast);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setError("That email doesn't look right.");
      return;
    }
    setError("");
    try {
      await post("subscribe", { email });
      setEmail("");
      toast({ title: "You're on the list", description: "One letter a month: new dishes, events and the odd recipe." });
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <footer className="relative overflow-hidden bg-tomato text-card">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-20 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="font-serif text-[clamp(3.4rem,9vw,8.5rem)] italic leading-[0.9] tracking-[-0.02em]">
              Grazie,
              <br />a presto.
            </p>
            <p className="mt-6 max-w-md text-lg text-card">
              Wood-fired cooking, hand-rolled pasta and wine from people we know. Since {site.established}.
            </p>
          </div>

          <form onSubmit={subscribe} className="self-end" noValidate>
            <label htmlFor="newsletter" className="font-mono text-[11px] uppercase tracking-[0.2em] text-card">
              The monthly letter
            </label>
            <div className="mt-3 flex items-center gap-2 border-b-2 border-card/40 pb-2 focus-within:border-card">
              <input
                id="newsletter"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                aria-invalid={!!error}
                className="h-12 min-w-0 flex-1 bg-transparent text-xl text-card placeholder:text-card/90 outline-none"
              />
              <button type="submit" className="grid size-12 shrink-0 place-items-center rounded-full bg-card text-tomato transition-transform hover:scale-105" aria-label="Subscribe">
                <ArrowRight size={20} />
              </button>
            </div>
            <p className="mt-2 min-h-5 text-sm text-card" role={error ? "alert" : undefined}>
              {error || "New dishes, events and the odd recipe. Unsubscribe any time."}
            </p>
          </form>
        </div>

        <div className="mt-16 grid gap-10 border-t border-card/25 pt-10 sm:grid-cols-3">
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-card">Find us</h3>
            <p className="mt-3 leading-relaxed">{fullAddress()}</p>
            <a href={phoneHref()} className="mt-2 block hover:underline">
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="block hover:underline">
              {site.email}
            </a>
          </div>
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-card">Explore</h3>
            <ul className="mt-3 space-y-1.5">
              {[...nav, { href: "/reserve/", label: "Book a table" }, { href: "/account/", label: "My bookings & orders" }].map((item) => (
                <li key={item.href + item.label}>
                  <Link href={item.href} className="hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-card">The small print</h3>
            <ul className="mt-3 space-y-1.5">
              {[
                { href: "/terms/", label: "Booking and order terms" },
                { href: "/refunds/", label: "Cancellations and refunds" },
                { href: "/privacy/", label: "Privacy policy" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
              {socials().map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="hover:underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-card/25 pt-6 text-sm text-card sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FlameMark className="h-5 w-4 text-card [--color-paper:var(--color-tomato)]" />
            <span>
              © {new Date().getFullYear()} {site.name}. Test mode: no real payments are taken.
            </span>
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <button
              type="button"
              onClick={() => {
                delete document.documentElement.dataset.intro;
                window.scrollTo(0, 0);
                useUI.getState().setIntro("playing");
              }}
              className="underline-offset-4 hover:text-card hover:underline"
            >
              Replay intro
            </button>
            <span>
              Designed & built by{" "}
            <a href="https://github.com/FarhanKO" target="_blank" rel="noreferrer" className="font-medium text-card underline-offset-4 hover:underline">
              MD Farhan
            </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
