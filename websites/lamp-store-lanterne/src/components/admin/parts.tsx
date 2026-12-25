import type { PaymentStatus } from "@/server/types";

const TONE: Record<string, string> = {
  paid: "good", confirmed: "good", delivered: "good", completed: "good", published: "good", sent: "good", connected: "good",
  "awaiting payment": "wait", pending: "wait", new: "wait", requested: "wait", stored: "wait", simulator: "wait",
  "needs review": "bad", failed: "bad", cancelled: "bad", expired: "bad", rejected: "bad", refunded: "bad",
};

export function Tag({ children }: { children: string }) {
  return <span className="adm-tag" data-tone={TONE[children]}>{children}</span>;
}

export const paymentText = (s: PaymentStatus) => (s === "none" ? "no payment" : s);

export function Head({ title, note, children }: { title: string; note?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="adm-head">
      <div>
        <h1>{title}</h1>
        {note && <p>{note}</p>}
      </div>
      {children}
    </div>
  );
}

export const when = (ms: number) => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="adm-card soft">{children}</div>;
}
