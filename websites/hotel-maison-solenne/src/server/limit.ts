import "server-only";

import { headers } from "next/headers";

import { all, run } from "./db";
import { UserError } from "./types";

/** Allows `max` hits per window. Buckets include the visitor's address where the host provides one. */
export async function limit(name: string, max: number, windowMs: number, extra = "") {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
  await limitKey(`${name}:${ip}:${extra}`, max, windowMs);
}

export async function limitKey(bucket: string, max: number, windowMs: number) {
  const now = Date.now();
  await run("delete from attempts where at < ?", [now - 24 * 3600_000]);
  const [{ n }] = await all<{ n: number }>("select count(*) as n from attempts where bucket = ? and at > ?", [bucket, now - windowMs]);
  if (n >= max) throw new UserError("Too many attempts. Please wait a few minutes and try again.");
  await run("insert into attempts (bucket, at) values (?, ?)", [bucket, now]);
}
