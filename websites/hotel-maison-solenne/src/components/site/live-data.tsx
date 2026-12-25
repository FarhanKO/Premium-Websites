"use client";

import * as React from "react";

import { applyLive, type LiveData } from "@/lib/live";

let applied: LiveData | null = null;

function applyOnce(data: LiveData) {
  if (applied === data) return;
  applyLive(data);
  applied = data;
}

/** Puts the current catalogue and business details in place before anything inside renders. */
export function LiveDataProvider({ data, children }: { data: LiveData; children: React.ReactNode }) {
  applyOnce(data);
  return children;
}
