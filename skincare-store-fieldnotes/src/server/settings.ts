import "server-only";

import { cache } from "react";

import { app } from "./app";
import { all, transaction } from "./db";
import type { SettingField } from "./types";

export type Settings = Record<string, string>;

/** Shared by every site: sandbox gateways in Bangladesh charge in taka. */
const PAYMENT_SETTINGS: SettingField[] =
  app.currency === "BDT"
    ? []
    : [{ key: "bdt_rate", label: `Taka (BDT) per 1 ${app.currency}`, group: "Payments", type: "number", value: "120", help: "Used to charge bKash, Nagad, SSLCommerz and card payments in taka. This is an example rate: check today's before you rely on it." }];

export const settingFields = [...app.settings, ...PAYMENT_SETTINGS];

const defaults = Object.fromEntries(settingFields.map((f) => [f.key, f.value]));

const stored = cache(async () => {
  const rows = await all<{ key: string; value: string }>("select key, value from settings");
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Settings;
});

export async function getSettings(): Promise<Settings> {
  return { ...defaults, ...(await stored()) };
}

export async function saveSettings(values: Settings) {
  await transaction(async (tx) => {
    for (const [key, value] of Object.entries(values)) {
      await tx.execute({ sql: "insert into settings (key, value) values (?, ?) on conflict (key) do update set value = excluded.value", args: [key, value] });
    }
  });
}

/** Business details that still hold the made-up text the site shipped with. */
export async function sampleDetails() {
  const s = await getSettings();
  return settingFields.filter((f) => f.sample && s[f.key] === f.value);
}

/* ---------------------------------------------------------------- policies */

export async function getPolicy(key: string) {
  const p = app.policies.find((x) => x.key === key)!;
  const s = await getSettings();
  const saved = (await stored())[`policy_${key}`];
  const raw = saved ?? p.body;
  return { ...p, raw, reviewed: saved !== undefined, body: raw.replace(/\{\{(\w+)\}\}/g, (_, k: string) => s[k] ?? "") };
}
