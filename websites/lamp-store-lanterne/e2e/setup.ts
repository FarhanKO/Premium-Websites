import { spawnSync } from "node:child_process";

import type { FullConfig } from "@playwright/test";

/** A login that only exists in the throwaway test database. */
export const admin = { email: "owner@example.com", password: "test-only-password" };

export default async function setup(config: FullConfig) {
  // The first page view creates the database.
  await fetch(config.projects[0].use.baseURL!);
  const made = spawnSync(process.execPath, ["scripts/create-admin.mjs", admin.email], { input: `${admin.password}\n`, env: { ...process.env, DATABASE_URL: "file:data/test.db" }, encoding: "utf8" });
  if (made.status !== 0) throw new Error(made.stderr);
}
