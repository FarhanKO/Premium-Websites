import { test as base, expect } from "@playwright/test";

/** Every test fails on an uncaught page error or an unexpected 4xx/5xx, preloaded pages included. */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
      page.on("response", (r) => {
        if (r.status() >= 400 && !r.url().includes("/does-not-exist") && !(r.status() === 422 && r.url().includes("/api/admin/upload"))) problems.push(`${r.status()} ${r.url()}`);
      });
      await use();
      expect(problems, "page errors or failed requests").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Marks the landing intro as already seen, so tests start on the page itself. */
export async function skipIntro(page: import("@playwright/test").Page) {
  await page.addInitScript(() => sessionStorage.setItem("fiamma-intro-seen", "1"));
}
