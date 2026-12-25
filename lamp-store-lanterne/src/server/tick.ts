import "server-only";

import { app } from "./app";
import { expireStale } from "./records";

let busy = false;

export async function tick() {
  if (busy) return;
  busy = true;
  try {
    await expireStale();
    await app.onTick?.();
  } catch (e) {
    console.error("Housekeeping failed:", e);
  } finally {
    busy = false;
  }
}
