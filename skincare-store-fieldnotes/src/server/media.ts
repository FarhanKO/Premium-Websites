import "server-only";

import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { one, run } from "./db";
import { newId } from "./ids";
import { UserError } from "./types";

/** Photos are kept in the database, so they survive on hosts without a disk. Older ones may still be files here. */
const DIR = resolve(/* turbopackIgnore: true */ process.cwd(), "data", "uploads");
export const MAX_UPLOAD = 4 * 1024 * 1024;

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/** Goes by the file's first bytes, not the name or type it claims to have. */
function kindOf(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  if (b.subarray(4, 12).toString("latin1") === "ftypavif") return "avif";
  return null;
}

export async function saveUpload(file: File) {
  if (file.size > MAX_UPLOAD) throw new UserError("Photos can be up to 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = kindOf(bytes);
  if (!ext) throw new UserError("Upload a JPG, PNG, WebP or AVIF photo.");
  const name = `${newId()}.${ext}`;
  await run("insert into uploads (name, bytes, created_at) values (?, ?, ?)", [name, bytes, Date.now()]);
  return `/media/${name}`;
}

export async function readUpload(name: string) {
  const ext = name.match(/^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/)?.[1];
  if (!ext) return null;
  const row = await one<{ bytes: ArrayBuffer }>("select bytes from uploads where name = ?", [name]);
  const bytes = row ? Buffer.from(row.bytes) : await readFile(join(DIR, name)).catch(() => null);
  return bytes ? { bytes, type: TYPES[ext] } : null;
}
