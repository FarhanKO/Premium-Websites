type LoaderArgs = { src: string; width: number; quality?: number };

// Our own photos are stored in three widths, so pick the smallest one that is
// big enough. Everything else asks Unsplash's image CDN for the right size.
const OWN_WIDTHS = [640, 1080, 1920];

export default function imageLoader({ src, width, quality }: LoaderArgs) {
  if (src.startsWith("/images/")) return src.replace(/-\d+\.webp$/, `-${OWN_WIDTHS.find((w) => w >= width) ?? 1920}.webp`);
  if (!src.startsWith("https://images.unsplash.com")) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 72));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
