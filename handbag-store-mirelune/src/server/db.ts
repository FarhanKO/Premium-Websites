import "server-only";

import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createClient, type Client, type InValue, type Transaction } from "@libsql/client";

/**
 * SQLite through libSQL. By default the data lives in ./data/app.db; set
 * DATABASE_URL (and DATABASE_AUTH_TOKEN) to use a hosted libSQL database. The
 * TURSO_ names are the ones Vercel fills in when a Turso database is connected.
 */
const SCHEMA = [
  `create table if not exists settings (key text primary key, value text not null)`,
  `create table if not exists catalog (
    kind text not null, id text not null, position integer not null default 0,
    active integer not null default 1, data text not null, updated_at integer not null,
    primary key (kind, id))`,
  `create table if not exists records (
    id text primary key, code text not null unique, kind text not null, status text not null,
    payment_status text not null, name text not null, email text not null, phone text not null default '',
    total integer not null default 0, due integer not null default 0, currency text not null,
    data text not null, token text not null, released integer not null default 0,
    created_at integer not null, updated_at integer not null, expires_at integer)`,
  `create index if not exists records_kind on records (kind, created_at desc)`,
  `create index if not exists records_expiry on records (expires_at) where expires_at is not null`,
  `create table if not exists holds (
    id integer primary key autoincrement, record_id text not null references records(id) on delete cascade,
    resource text not null, units integer not null)`,
  `create index if not exists holds_resource on holds (resource)`,
  `create index if not exists holds_record on holds (record_id)`,
  `create table if not exists payments (
    id text primary key, record_id text not null references records(id) on delete cascade,
    provider text not null, mode text not null, status text not null, amount integer not null, currency text not null,
    charge_amount integer not null, charge_currency text not null, provider_ref text, receipt text, error text,
    created_at integer not null, updated_at integer not null)`,
  `create index if not exists payments_record on payments (record_id)`,
  `create table if not exists messages (
    id text primary key, topic text not null, name text not null, email text not null, body text not null,
    data text not null default '{}', status text not null default 'new', created_at integer not null)`,
  `create table if not exists subscribers (
    email text not null, list text not null, status text not null default 'subscribed',
    token text not null, created_at integer not null, primary key (email, list))`,
  `create table if not exists reviews (
    id text primary key, item_id text not null, author text not null, rating integer not null, title text not null,
    body text not null, data text not null default '{}', verified integer not null default 0,
    status text not null default 'pending', created_at integer not null)`,
  `create index if not exists reviews_item on reviews (item_id, status)`,
  `create table if not exists emails (
    id text primary key, recipient text not null, subject text not null, html text not null, text text not null,
    status text not null, error text, created_at integer not null)`,
  `create table if not exists admins (
    id text primary key, email text not null unique, password text not null, created_at integer not null)`,
  `create table if not exists sessions (
    token_hash text primary key, admin_id text not null references admins(id) on delete cascade, expires_at integer not null)`,
  `create table if not exists uploads (name text primary key, bytes blob not null, created_at integer not null)`,
  `create table if not exists attempts (bucket text not null, at integer not null)`,
  `create index if not exists attempts_bucket on attempts (bucket, at)`,
];

type Store = { client: Client; ready: Promise<void> };
const globalStore = globalThis as unknown as { __appDb?: Store };

function open(): Store {
  const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || `file:${resolve(process.cwd(), "data", "app.db").replace(/\\/g, "/")}`;
  if (url.startsWith("file:")) mkdirSync(dirname(url.slice(5)), { recursive: true });
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined, timeout: 8000 });
  const ready = (async () => {
    if (url.startsWith("file:")) await client.execute("pragma journal_mode = wal");
    await client.batch(SCHEMA, "write");
  })();
  return { client, ready };
}

async function db() {
  const store = (globalStore.__appDb ??= open());
  try {
    await store.ready;
  } catch (e) {
    // A failed start must not poison every later request.
    globalStore.__appDb = undefined;
    throw e;
  }
  return store.client;
}

export type Row = Record<string, InValue>;

export async function all<T = Row>(sql: string, args: InValue[] = []) {
  const r = await (await db()).execute({ sql, args });
  return r.rows.map((row) => ({ ...row })) as unknown as T[];
}

export async function one<T = Row>(sql: string, args: InValue[] = []) {
  return (await all<T>(sql, args))[0] ?? null;
}

/** Runs a write and returns how many rows changed. */
export async function run(sql: string, args: InValue[] = []) {
  return (await (await db()).execute({ sql, args })).rowsAffected;
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * One write transaction at a time in this process: SQLite has a single writer,
 * and queuing here is what keeps two buyers from taking the last item.
 */
export function transaction<T>(fn: (tx: Transaction) => Promise<T>): Promise<T> {
  const next = queue.then(async () => {
    const tx = await (await db()).transaction("write");
    try {
      const out = await fn(tx);
      await tx.commit();
      return out;
    } catch (e) {
      if (!tx.closed) await tx.rollback();
      throw e;
    } finally {
      tx.close();
    }
  });
  queue = next.catch(() => {});
  return next;
}
