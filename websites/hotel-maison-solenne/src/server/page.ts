import "server-only";

import type { Metadata } from "next";

import { words } from "@/lib/story";

import { loadLive } from "./live";

/** A page's title and description, in the owner's current words. */
export async function pageMeta(id: string, title: string, path: string): Promise<Metadata> {
  await loadLive();
  const w = words(id);
  return { title, description: w.description || w.body, alternates: { canonical: path } };
}
