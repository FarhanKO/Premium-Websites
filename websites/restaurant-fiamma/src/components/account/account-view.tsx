"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CalendarPlus, RotateCcw } from "lucide-react";

import { addToCalendar } from "@/components/booking/booking-view";
import { CancelButton } from "@/components/booking/parts";
import { GiftCardArt } from "@/components/gift/gift-card-art";
import { useClientValue, useNow } from "@/components/site/providers";
import { buttonClasses } from "@/components/ui/button-classes";
import { Field, Input } from "@/components/ui/primitives";
import { messageOf, post } from "@/lib/api";
import { orderStages, stageOf, type AnyView, type GiftView, type OrderView, type TableView, type TicketView } from "@/lib/bookings";
import { getDish } from "@/lib/menu";
import { useBag, useRefs, useUI } from "@/lib/store";
import { cn, formatDate, formatPrice, formatTime, parseISODate, pluralize, toISODate } from "@/lib/utils";

const tabs = [
  { id: "bookings", label: "Tables", kind: "table" },
  { id: "orders", label: "Orders", kind: "order" },
  { id: "tickets", label: "Events", kind: "ticket" },
  { id: "gifts", label: "Gift cards", kind: "gift" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function AccountView() {
  const hydrated = useUI((s) => s.hydrated);
  const now = useNow();
  const hash = useClientValue(() => window.location.hash.slice(1));
  const [picked, setTab] = React.useState<TabId | null>(null);
  const tab: TabId = picked ?? (tabs.some((t) => t.id === hash) ? (hash as TabId) : "bookings");
  const [records, setRecords] = React.useState<AnyView[] | null>(null);
  const [problem, setProblem] = React.useState("");

  React.useEffect(() => {
    if (!hydrated) return;
    const { refs } = useRefs.getState();
    (refs.length ? post<{ records: AnyView[] }>("orders", { refs }) : Promise.resolve({ records: [] as AnyView[] }))
      .then((r) => setRecords(r.records))
      .catch((e) => {
        setProblem(messageOf(e));
        setRecords([]);
      });
  }, [hydrated]);

  const replace = (r: AnyView) => setRecords((list) => (list ?? []).map((x) => (x.code === r.code ? r : x)));
  const found = (r: AnyView) => {
    useRefs.getState().remember({ code: r.code, key: r.key });
    setRecords((list) => [r, ...(list ?? []).filter((x) => x.code !== r.code)]);
    setTab(tabs.find((t) => t.kind === r.kind)!.id);
  };

  const list = records ?? [];
  const today = now ? toISODate(now) : "";

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 sm:px-8 lg:px-12">
      <div role="tablist" aria-label="My things" className="flex gap-2 overflow-x-auto border-b border-line pb-4 no-scrollbar">
        {tabs.map((t) => {
          const n = list.filter((r) => r.kind === t.kind).length;
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls="account-panel"
              onClick={() => {
                setTab(t.id);
                history.replaceState(null, "", `#${t.id}`);
              }}
              className={cn("relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors", tab === t.id ? "text-paper" : "text-ink-2 hover:bg-ink/5")}
            >
              {tab === t.id && <motion.span layoutId="account-tab" className="absolute inset-0 -z-10 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              {t.label}
              {n > 0 && <span className={cn("ml-2 text-xs", tab === t.id ? "text-paper/70" : "text-ink-3")}>{n}</span>}
            </button>
          );
        })}
      </div>

      {problem && (
        <p role="alert" className="mt-6 rounded-2xl bg-tomato-3/60 px-5 py-4">
          {problem}
        </p>
      )}

      <div id="account-panel" className="mt-10" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {!records || !now ? (
          <div className="h-60 animate-pulse rounded-[26px] bg-paper-2/70" aria-busy="true" />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
              {tab === "bookings" && <Tables list={list.filter((r) => r.kind === "table")} today={today} onChange={replace} />}
              {tab === "orders" && <Orders list={list.filter((r) => r.kind === "order")} />}
              {tab === "tickets" && <Tickets list={list.filter((r) => r.kind === "ticket")} />}
              {tab === "gifts" && <Gifts list={list.filter((r) => r.kind === "gift")} />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <FindBooking onFound={found} />
    </div>
  );
}

function FindBooking({ onFound }: { onFound: (r: AnyView) => void }) {
  const [code, setCode] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [problem, setProblem] = React.useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProblem("");
    try {
      onFound((await post<{ record: AnyView }>("lookup", { code, email })).record);
      setCode("");
    } catch (err) {
      setProblem(messageOf(err));
    }
  };
  return (
    <section className="mt-16 max-w-3xl rounded-[26px] bg-paper-2/60 p-6 sm:p-8">
      <h2 className="text-lg font-semibold">Booked on another device?</h2>
      <p className="mt-1 text-ink-2">This page shows what you booked in this browser. Find anything else with its reference and your email.</p>
      <form onSubmit={submit} noValidate className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Field label="Reference" htmlFor="find-code">
          <Input id="find-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="RSV-7KQ2MX" />
        </Field>
        <Field label="Email" htmlFor="find-email">
          <Input id="find-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <button type="submit" className={buttonClasses({ variant: "outline", className: "h-12" })}>
          Find it
        </button>
        {problem && (
          <p role="alert" className="text-sm text-tomato sm:col-span-3">
            {problem}
          </p>
        )}
      </form>
    </section>
  );
}

const stateLabel = (r: AnyView) => (r.canPay ? (r.paymentStatus === "failed" ? "Payment failed" : "Not paid yet") : r.status[0].toUpperCase() + r.status.slice(1));
const isOff = (r: AnyView) => r.canPay || ["cancelled", "expired", "needs review"].includes(r.status);

function Badge({ record: r, label }: { record: AnyView; label?: string }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", isOff(r) ? "bg-paper-2 text-ink-2" : "bg-basil-3 text-basil")}>{(!isOff(r) && label) || stateLabel(r)}</span>;
}

function Empty({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className="rounded-[28px] border border-dashed border-line px-6 py-16 text-center">
      <p className="font-serif text-3xl italic">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-ink-3">{body}</p>
      <Link href={href} className={buttonClasses({ className: "mt-6" })}>
        {cta}
      </Link>
    </div>
  );
}

function Tables({ list, today, onChange }: { list: TableView[]; today: string; onChange: (r: AnyView) => void }) {
  const toast = useUI((s) => s.toast);
  if (!list.length) return <Empty title="No tables booked yet" body="Book for brunch, lunch or dinner up to 60 days ahead." href="/reserve/" cta="Book a table" />;
  const when = (r: TableView) => `${r.data.date} ${r.data.time}`;
  const upcoming = list.filter((r) => r.status === "confirmed" && r.data.date >= today).sort((a, b) => when(a).localeCompare(when(b)));
  const past = list.filter((r) => !upcoming.includes(r));

  return (
    <div className="space-y-12">
      <div>
        <h2 className="mb-4 font-condensed text-4xl font-extrabold uppercase text-tomato">Coming up</h2>
        {upcoming.length === 0 ? (
          <p className="text-ink-2">
            Nothing coming up.{" "}
            <Link href="/reserve/" className="text-tomato underline underline-offset-4">
              Book a table
            </Link>
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((r) => (
              <article key={r.code} className="overflow-hidden rounded-[24px] border border-line bg-card">
                <div className="flex items-end justify-between gap-4 bg-tomato px-6 py-5 text-card">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em]">{r.code}</p>
                    <p className="mt-1 font-condensed text-4xl font-extrabold uppercase leading-none">{formatDate(parseISODate(r.data.date))}</p>
                  </div>
                  <p className="font-serif text-3xl italic">{formatTime(r.data.time)}</p>
                </div>
                <div className="p-6">
                  <p className="text-ink-2">
                    {pluralize(r.data.party, "guest")} · {r.data.areaName}
                    {r.data.occasion && ` · ${r.data.occasion}`}
                  </p>
                  {r.data.dietary.length > 0 && <p className="mt-1 text-sm text-ink-2">Kitchen note: {r.data.dietary.join(", ")}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => addToCalendar(r)} className={buttonClasses({ variant: "outline", size: "sm" })}>
                      <CalendarPlus size={14} /> Calendar
                    </button>
                    {r.canCancel && (
                      <CancelButton
                        record={r}
                        label="Cancel booking"
                        onDone={(x) => {
                          onChange(x);
                          toast({ title: "Booking cancelled", description: "Thanks for letting us know." });
                        }}
                      />
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold">Past and cancelled</h2>
          <ul className="divide-y divide-line rounded-[22px] border border-line bg-card">
            {past.map((r) => (
              <li key={r.code} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <Link href={r.url} className="underline-offset-4 hover:underline">
                  <span className="font-medium">{formatDate(parseISODate(r.data.date))}</span> · {formatTime(r.data.time)} · {pluralize(r.data.party, "guest")}
                </Link>
                <Badge record={r} label={r.status === "confirmed" ? "Past" : undefined} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Orders({ list }: { list: OrderView[] }) {
  const add = useBag((s) => s.add);
  const setBagOpen = useUI((s) => s.setBagOpen);
  const toast = useUI((s) => s.toast);
  if (!list.length) return <Empty title="No orders yet" body="Pizza, pasta and tiramisù for pickup or delivery." href="/order/" cta="Start an order" />;

  const reorder = (o: OrderView) => {
    // Leave out anything that's no longer sold, and choices that no longer exist.
    const still = o.data.lines.filter((l) => getDish(l.dishId)?.takeaway);
    for (const l of still) {
      const known = new Set(getDish(l.dishId)!.options?.flatMap((g) => g.options.map((x) => x.id)));
      add(l.dishId, l.optionIds.filter((id) => known.has(id)), l.qty, l.note);
    }
    if (still.length < o.data.lines.length) toast({ title: "Some dishes have gone", description: "We added the ones still on the menu." });
    setBagOpen(true);
  };

  return (
    <ul className="space-y-3">
      {list.map((o) => {
        const stages = orderStages[o.data.fulfilment];
        const stage = stageOf(o);
        const live = o.canPay || (stage >= 0 && stage < stages.length - 1);
        return (
          <li key={o.code} className="flex flex-col gap-4 rounded-[22px] border border-line bg-card p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-sm tracking-[0.1em]">{o.code}</p>
                <Badge record={o} label={stages[stage]} />
                <span className="text-xs text-ink-2">{o.data.fulfilment === "delivery" ? "Delivery" : "Pickup"}</span>
              </div>
              <p className="mt-1 truncate text-ink-2">{o.data.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}</p>
              <p className="mt-0.5 text-sm text-ink-3">{new Date(o.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
            <p className="font-serif text-2xl italic">{formatPrice(o.total, { cents: true })}</p>
            <div className="flex gap-2">
              <Link href={o.url} className={buttonClasses({ variant: live ? "tomato" : "outline", size: "sm" })}>
                {o.canPay ? "Pay" : live ? "Track" : "Receipt"}
              </Link>
              <button type="button" onClick={() => reorder(o)} className={buttonClasses({ variant: "ghost", size: "sm" })}>
                <RotateCcw size={14} /> Reorder
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Tickets({ list }: { list: TicketView[] }) {
  if (!list.length) return <Empty title="No event bookings" body="Pasta classes, wine suppers and the Sunday long table." href="/events/" cta="See what's on" />;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {list.map((t) => (
        <Link key={t.code} href={t.url} className="flex overflow-hidden rounded-[22px] border border-line bg-card transition-colors hover:border-ink/30">
          <div className="flex w-28 shrink-0 flex-col items-center justify-center border-r border-dashed border-line bg-paper-2/60 p-4 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-2">{formatDate(parseISODate(t.data.date), { month: "short" })}</p>
            <p className="font-condensed text-5xl font-extrabold leading-none text-tomato">{parseISODate(t.data.date).getDate()}</p>
            <p className="text-xs text-ink-2">{formatTime(t.data.start)}</p>
          </div>
          <div className="p-5">
            <p className="font-semibold">{t.data.eventName}</p>
            <p className="mb-3 text-sm text-ink-2">
              {pluralize(t.data.qty, "seat")} · {formatPrice(t.total)} · {t.code}
            </p>
            <Badge record={t} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function Gifts({ list }: { list: GiftView[] }) {
  if (!list.length) return <Empty title="No gift cards sent" body="Send an amount or an experience, by email, now or on the day." href="/gift-cards/" cta="Send a gift card" />;
  return (
    <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((g) => (
        <Link key={g.code} href={g.url} className="block">
          <GiftCardArt design={g.data.design} amount={g.data.value} label={g.data.label.startsWith("$") ? undefined : g.data.label} to={g.data.to} from={g.data.from} code={g.data.giftCode} />
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-2">
            For {g.data.to}, {formatDate(parseISODate(g.data.deliverOn))} <Badge record={g} />
          </p>
        </Link>
      ))}
    </div>
  );
}
