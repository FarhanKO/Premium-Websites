import "server-only";

import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { app } from "./app";
import { one, run } from "./db";
import { newToken, sha256 } from "./ids";
import { limit, limitKey } from "./limit";
import { UserError } from "./types";

const derive = promisify(scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;
const COOKIE = `${app.key}_admin`;
const SESSION_HOURS = 12;

async function matches(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash ?? "", "hex");
  const actual = await derive(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function signIn(email: string, password: string) {
  const address = email.trim().toLowerCase();
  await limit("login", 10, 15 * 60_000);
  await limitKey(`login-account:${address}`, 20, 15 * 60_000);
  const admin = await one<{ id: string; password: string }>("select id, password from admins where email = ?", [address]);
  // Same work either way, so timing doesn't reveal which addresses exist.
  const ok = await matches(password, admin?.password ?? `none:${"0".repeat(128)}`);
  if (!admin || !ok) throw new UserError("That email and password don't match.");
  const token = newToken();
  await run("delete from sessions where expires_at < ?", [Date.now()]);
  await run("insert into sessions (token_hash, admin_id, expires_at) values (?, ?, ?)", [sha256(token), admin.id, Date.now() + SESSION_HOURS * 3600_000]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.SITE_URL?.startsWith("https://") ?? false,
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("delete from sessions where token_hash = ?", [sha256(token)]);
  jar.delete(COOKIE);
}

export const currentAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return one<{ id: string; email: string }>("select a.id, a.email from sessions s join admins a on a.id = s.admin_id where s.token_hash = ? and s.expires_at > ?", [sha256(token), Date.now()]);
});

/** Call at the top of every admin page and every admin action. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login/");
  return admin;
}
