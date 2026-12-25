import { notFound } from "next/navigation";

// Sends unknown addresses to not-found.tsx inside the site's own layout.
export default function Missing() {
  notFound();
}
