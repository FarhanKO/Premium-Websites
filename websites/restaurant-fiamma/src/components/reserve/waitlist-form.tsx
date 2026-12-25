"use client";

import * as React from "react";

import { buttonClasses } from "@/components/ui/button-classes";
import { Input } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { formatLongDate, pluralize } from "@/lib/utils";

/** A message to the restaurant: they get in touch by hand if a table comes free. */
export function WaitlistForm({ date, party }: { date: Date; party: number }) {
  const [form, setForm] = React.useState({ name: "", email: "" });
  const [state, setState] = React.useState<"idle" | "busy" | "sent">("idle");
  const [problem, setProblem] = React.useState("");
  const when = formatLongDate(date);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    setProblem("");
    try {
      await post("messages", { ...form, topic: "Waitlist", message: `Please let me know if a table for ${party} comes free on ${when}.`, details: { Date: when, Guests: party } });
      setState("sent");
    } catch (err) {
      setProblem(messageOf(err));
      setState("idle");
    }
  };

  return (
    <div className="mb-4 rounded-2xl bg-paper-2/70 p-5">
      <p className="text-ink-2">We&apos;re fully booked here on {when} for {pluralize(party, "guest")}. Try another area, or leave your email and we&apos;ll write if a table comes free.</p>
      {state === "sent" ? (
        <p className="mt-3 font-semibold text-basil" role="status">You&apos;re on the list.</p>
      ) : (
        <form onSubmit={join} noValidate className="mt-4 flex flex-wrap gap-2">
          <Input aria-label="Name" placeholder="Name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 w-full sm:w-44" />
          <Input aria-label="Email" placeholder="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11 w-full sm:w-56" />
          <button type="submit" disabled={state === "busy"} className={buttonClasses({ variant: "ink", className: "h-11" })}>
            Join waitlist
          </button>
          {problem && <p role="alert" className="w-full text-sm text-tomato">{problem}</p>}
        </form>
      )}
    </div>
  );
}
