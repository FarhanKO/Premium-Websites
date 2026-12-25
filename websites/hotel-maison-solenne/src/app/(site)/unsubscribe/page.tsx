import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonClasses } from "@/components/ui/button-classes";
import { unsubscribe } from "@/server/subscribers";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

async function leave(form: FormData) {
  "use server";
  await unsubscribe(String(form.get("t") ?? ""));
  redirect("/unsubscribe/?done=1");
}

// A button, not the link itself: mail scanners open links on their own.
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t, done } = await searchParams;
  return (
    <div className="mx-auto max-w-lg px-5 pb-40 pt-[calc(var(--header-h)+7rem)] text-center">
      <h1 className="font-display text-5xl">{done ? "You're off the list" : "Unsubscribe"}</h1>
      <p className="mt-3 text-ink-2">{done ? "You won't get any more newsletters from us." : t ? "Stop getting our newsletter?" : "Use the link at the bottom of one of our emails."}</p>
      {done || !t ? (
        <Link href="/" className={buttonClasses({ size: "lg", className: "mt-8" })}>Back to the hotel</Link>
      ) : (
        <form action={leave} className="mt-8">
          <input type="hidden" name="t" value={t} />
          <button className={buttonClasses({ size: "lg" })}>Unsubscribe</button>
        </form>
      )}
    </div>
  );
}
