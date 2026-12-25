type LoaderArgs = { src: string; width: number; quality?: number };

// Static exports can't use the built-in optimizer, so we ask Unsplash's
// image CDN for a right-sized, auto-formatted file instead.
export default function unsplashLoader({ src, width, quality }: LoaderArgs) {
  if (!src.startsWith("https://images.unsplash.com")) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 72));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
