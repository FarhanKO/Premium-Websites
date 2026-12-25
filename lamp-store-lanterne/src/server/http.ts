import "server-only";

import { NextResponse } from "next/server";

import { UserError, type Item } from "./types";

/** The public address of the site, used in payment return links and emails. */
export function siteOrigin(request?: Request) {
  const fixed = process.env.SITE_URL?.replace(/\/+$/, "");
  if (fixed) return fixed;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_HOST_ORIGIN !== "true") {
    throw new Error("Set SITE_URL to the site's public address.");
  }
  return request ? new URL(request.url).origin : "http://localhost:3000";
}

/** Wraps a JSON endpoint: same-site only, size-limited, and friendly errors. */
export function jsonRoute(handler: (body: Item, request: Request) => Promise<unknown>) {
  return async (request: Request) => {
    try {
      const origin = request.headers.get("origin");
      const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
      if (origin && new URL(origin).host !== host) return NextResponse.json({ error: "Request blocked." }, { status: 403 });
      if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "Send JSON." }, { status: 415 });
      const text = await request.text();
      if (text.length > 60_000) return NextResponse.json({ error: "That's too much to send at once." }, { status: 413 });
      let body: unknown;
      try {
        body = JSON.parse(text);
      } catch {
        return NextResponse.json({ error: "That request couldn't be read." }, { status: 400 });
      }
      if (typeof body !== "object" || body === null || Array.isArray(body)) return NextResponse.json({ error: "That request couldn't be read." }, { status: 400 });
      return NextResponse.json(await handler(body as Item, request));
    } catch (e) {
      if (e instanceof UserError) return NextResponse.json({ error: e.message, field: e.field }, { status: 422 });
      console.error(e);
      return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Reads one text value from untrusted input. */
export function text(input: Item, key: string, opts: { label?: string; min?: number; max?: number } = {}) {
  const v = typeof input[key] === "string" ? (input[key] as string).trim() : "";
  if (v.length < (opts.min ?? 0)) throw new UserError(opts.min === 1 || !v ? `${opts.label ?? key} is required.` : `${opts.label ?? key} is too short.`, key);
  if (v.length > (opts.max ?? 200)) throw new UserError(`${opts.label ?? key} is too long.`, key);
  return v;
}

export function email(input: Item, key = "email") {
  const v = text(input, key, { label: "Email", min: 1, max: 200 }).toLowerCase();
  if (!EMAIL_RE.test(v)) throw new UserError("Enter a valid email address.", key);
  return v;
}

export function int(input: Item, key: string, min: number, max: number, label = key) {
  const n = Number(input[key]);
  if (!Number.isInteger(n) || n < min || n > max) throw new UserError(`${label} must be between ${min} and ${max}.`, key);
  return n;
}
