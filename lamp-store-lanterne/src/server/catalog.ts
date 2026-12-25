import "server-only";

import { app } from "./app";
import { all, one, run, transaction } from "./db";
import type { CatalogKind, Field, Item } from "./types";
import { UserError } from "./types";

export type CatalogRow = { kind: string; id: string; position: number; active: number; data: Item };

let seeded: Promise<void> | null = null;

/** Fills an empty catalogue once from the data the site shipped with. */
function seed() {
  return (seeded ??= transaction(async (tx) => {
    for (const k of app.catalog) {
      const flag = `seeded_${k.kind}`;
      const done = await tx.execute({ sql: "select 1 from settings where key = ?", args: [flag] });
      if (done.rows.length) continue;
      for (const [i, item] of k.seed().entries()) {
        await tx.execute({
          sql: "insert or ignore into catalog (kind, id, position, active, data, updated_at) values (?, ?, ?, 1, ?, ?)",
          args: [k.kind, String(item[k.idKey]), i, JSON.stringify(item), Date.now()],
        });
      }
      await tx.execute({ sql: "insert into settings (key, value) values (?, '1')", args: [flag] });
    }
  }).catch((e) => {
    seeded = null;
    throw e;
  }));
}

const parse = (r: CatalogRow): CatalogRow => ({ ...r, data: JSON.parse(r.data as unknown as string) });

export async function listCatalog(kind?: string, includeHidden = false) {
  await seed();
  const where = [kind && "kind = ?", !includeHidden && "active = 1"].filter(Boolean).join(" and ");
  const rows = await all<CatalogRow>(`select kind, id, position, active, data from catalog ${where ? `where ${where}` : ""} order by kind, position, id`, kind ? [kind] : []);
  return rows.map(parse);
}

export async function getRow(kind: string, id: string) {
  await seed();
  const row = await one<CatalogRow>("select kind, id, position, active, data from catalog where kind = ? and id = ?", [kind, id]);
  return row ? parse(row) : null;
}

/** One visible item, or null. */
export async function getItem<T>(kind: string, id: string): Promise<T | null> {
  const row = await getRow(kind, id);
  return row?.active ? (row.data as T) : null;
}

export async function getItems<T>(kind: string) {
  return (await listCatalog(kind)).map((r) => r.data as T);
}

export const catalogKind = (kind: string) => app.catalog.find((k) => k.kind === kind) ?? null;

/* -------------------------------------------------------------- admin form */

const read = (item: Item, name: string): unknown => {
  const [a, b] = name.split(".");
  return b ? (item[a] as Item | undefined)?.[b] : item[a];
};

const write = (item: Item, name: string, value: unknown) => {
  const [a, b] = name.split(".");
  if (!b) {
    if (value === undefined) delete item[a];
    else item[a] = value;
    return;
  }
  const inner = { ...(item[a] as Item | undefined) };
  if (value === undefined) delete inner[b];
  else inner[b] = value;
  item[a] = inner;
};

const optionId = (v: unknown) => (typeof v === "object" && v !== null ? String((v as Item).id) : String(v));

/** Turns a stored value into what the form shows. */
export function formValue(f: Field, item: Item): string | string[] | boolean {
  const v = read(item, f.name);
  if (f.type === "checkbox") return Boolean(v);
  if (f.type === "multi") return Array.isArray(v) ? v.map(optionId) : [];
  if (f.type === "images") return Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
  if (f.type === "list") return Array.isArray(v) ? v.join("\n") : "";
  if (f.type === "rows") return Array.isArray(v) ? v.map((row: Item) => f.columns!.map((c) => row[c.key] ?? "").join(" | ").replace(/( \| )+$/, "")).join("\n") : "";
  if (v === undefined || v === null) return "";
  return String(f.scale ? Number(v) / f.scale : v);
}

const IMAGE = /^(https:\/\/images\.unsplash\.com\/|\/media\/[\w-]+\.\w+$)/;

function parseField(f: Field, form: FormData): unknown {
  const bad = (message: string) => new UserError(message, f.name);
  if (f.type === "checkbox") return form.get(f.name) === "on";
  if (f.type === "multi") {
    const picked = form.getAll(f.name).map(String);
    if (f.required && !picked.length) throw bad(`Choose at least one option for ${f.label}.`);
    return f.options!.filter((o) => picked.includes(o.value)).map((o) => o.data ?? o.value);
  }
  if (f.type === "images") {
    const urls = form.getAll(f.name).map((v) => String(v).trim()).filter(Boolean);
    if (f.required && !urls.length) throw bad(`${f.label}: add at least one photo.`);
    if (urls.some((u) => !IMAGE.test(u))) throw bad(`${f.label}: upload a photo, or use an images.unsplash.com link.`);
    return f.single ? urls[0] : urls;
  }
  const raw = String(form.get(f.name) ?? "").replace(/\r\n/g, "\n").trim();
  if (raw.length > 8000) throw bad(`${f.label} is too long.`);
  if (!raw) {
    if (f.required) throw bad(`${f.label} is required.`);
    return f.type === "list" || f.type === "rows" ? [] : undefined;
  }
  const number = (text: string, label: string) => {
    const n = Number(text);
    if (!Number.isFinite(n) || n < (f.min ?? 0) || n > (f.max ?? 1_000_000)) throw bad(`${label} must be a number from ${f.min ?? 0} to ${f.max ?? "1,000,000"}.`);
    return n;
  };
  if (f.type === "number") return f.scale ? Math.round(number(raw, f.label) * f.scale) : number(raw, f.label);
  if (f.type === "select" && !f.options!.some((o) => o.value === raw)) throw bad(`Choose one of the options for ${f.label}.`);
  if (f.type === "list") return raw.split("\n").map((l) => l.trim()).filter(Boolean);
  if (f.type === "rows")
    return raw.split("\n").filter((l) => l.trim()).map((line) => {
      const parts = line.split("|").map((p) => p.trim());
      const row: Item = {};
      f.columns!.forEach((c, i) => {
        if (!parts[i]) {
          if (!c.optional) throw bad(`${f.label}: "${line}" is missing ${c.label.toLowerCase()}.`);
          return;
        }
        row[c.key] = c.number ? number(parts[i], `${f.label}: ${c.label.toLowerCase()}`) : parts[i];
      });
      return row;
    });
  return raw;
}

/** Reads one admin form into an item, field by field, so nothing unexpected is stored. */
export function readItem(k: CatalogKind, form: FormData, current: Item): Item {
  const next: Item = { ...current };
  for (const f of k.fields) write(next, f.name, parseField(f, form));
  k.check?.(next);
  return next;
}

export const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export async function freeId(kind: string, title: string) {
  const base = slugify(title) || kind;
  for (let i = 1; ; i++) {
    const id = i === 1 ? base : `${base}-${i}`;
    if (!(await getRow(kind, id))) return id;
  }
}

export async function saveItem(k: CatalogKind, id: string, item: Item, active: boolean) {
  const before = await getRow(k.kind, id);
  await run(
    `insert into catalog (kind, id, position, active, data, updated_at)
     values (?, ?, (select coalesce(max(position), 0) + 1 from catalog where kind = ?), ?, ?, ?)
     on conflict (kind, id) do update set data = excluded.data, active = excluded.active, updated_at = excluded.updated_at`,
    [k.kind, id, k.kind, active ? 1 : 0, JSON.stringify(item), Date.now()],
  );
  await app.onItemSaved?.(k.kind, before?.data ?? null, item);
}
