/** The site's public address, for canonical links, the sitemap and social cards. Server only. */
export const publicUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
