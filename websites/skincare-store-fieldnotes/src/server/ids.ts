import "server-only";

import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";

export const newId = () => randomUUID();
export const newToken = () => randomBytes(24).toString("base64url");
export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Letters and numbers that are easy to read out: no 0/O or 1/I. */
export const randomCode = (length: number) => Array.from({ length }, () => LETTERS[randomInt(LETTERS.length)]).join("");
export const newCode = (prefix: string) => `${prefix}-${randomCode(6)}`;

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(sha256(a));
  const y = Buffer.from(sha256(b));
  return timingSafeEqual(x, y);
}
