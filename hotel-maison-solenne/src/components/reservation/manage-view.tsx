"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { buttonClasses } from "@/components/ui/button-classes";
import { Arrow, TextField } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import type { AnyView } from "@/lib/bookings";
import { useRefs, useUI } from "@/lib/store";
import { formatDate, parseISODate } from "@/lib/utils";

/** Finds a booking by reference and email, and lists the ones made in this browser. */
export function ManageView({ notFound }: { notFound: boolean }) {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState(notFound ? "We couldn't open that booking. You can find it with its reference and your email address." : "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !email.trim()) return setProblem("Enter the reference and the email address on the booking.");
    setBusy(true);
    setProblem("");
    try {
      const { record } = await post<{ record: AnyView }>("lookup", { code, email });
      router.push(record.url);
    } catch (err) {
      setProblem(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-28 pt-[calc(var(--header-h)+3rem)] sm:px-8 lg:px-12">
      <p className="eyebrow text-ink-3">My stay</p>
      <h1 className="font-display mt-4 text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.98]">Manage a reservation</h1>
      <div className="mt-12 grid gap-14 lg:grid-cols-2">
        <form onSubmit={submit} noValidate className="max-w-lg">
          <p className="text-[15px] leading-relaxed text-ink-2">The reference is on your confirmation. It starts with MS for a stay, TB for a table and SP for a treatment.</p>
          <div className="mt-8 grid gap-8">
            <TextField id="m-code" label="Reference" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <TextField id="m-email" type="email" label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {problem && (
            <p role="alert" className="mt-5 text-[14px] text-danger">
              {problem}
            </p>
          )}
          <button type="submit" disabled={busy} className={buttonClasses({ size: "lg", className: "mt-8" })}>
            {busy ? "Looking…" : "Find my booking"} <Arrow />
          </button>
        </form>
        <InThisBrowser />
      </div>
    </div>
  );
}

function lines(r: AnyView): [string, string] {
  if (r.kind === "stay") return [r.data.roomName, `${formatDate(parseISODate(r.data.checkIn))} – ${formatDate(parseISODate(r.data.checkOut))}`];
  if (r.kind === "table") return [r.data.venueName, `table for ${r.data.party} · ${formatDate(parseISODate(r.data.date))} at ${r.data.time}`];
  return [r.data.treatmentName, `${formatDate(parseISODate(r.data.date))} at ${r.data.time}`];
}

function InThisBrowser() {
  const hydrated = useUI((s) => s.hydrated);
  const [records, setRecords] = React.useState<AnyView[] | null>(null);
  const [problem, setProblem] = React.useState("");

  React.useEffect(() => {
    if (!hydrated) return;
    const { refs } = useRefs.getState();
    (refs.length ? post<{ records: AnyView[] }>("orders", { refs }) : Promise.resolve({ records: [] as AnyView[] }))
      .then((r) => setRecords(r.records))
      .catch((e) => setProblem(messageOf(e)));
  }, [hydrated]);

  return (
    <div className="border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
      <h2 className="eyebrow text-ink-3">Booked in this browser</h2>
      {problem ? (
        <p role="alert" className="mt-4 text-[14.5px] text-danger">
          {problem}
        </p>
      ) : !records ? (
        <p className="mt-4 text-[14.5px] text-ink-3">Loading…</p>
      ) : !records.length ? (
        <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-ink-2">
          Nothing yet. Stays, tables and treatments you book here appear in this list.{" "}
          <Link href="/book" className="link-line text-ink">
            Reserve a room
          </Link>
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {records.map((r) => {
            const [title, when] = lines(r);
            return (
              <li key={r.code}>
                <Link href={r.url} className="group flex items-center justify-between gap-4 py-4">
                  <span>
                    <span className="font-display block text-xl">{title}</span>
                    <span className="text-[13px] text-ink-3">
                      {r.code} · {when}
                      {r.status !== "confirmed" && ` · ${r.status}`}
                    </span>
                  </span>
                  <Arrow className="text-ink-3" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
