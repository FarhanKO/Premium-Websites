import { test as base, expect } from "@playwright/test";

/** The site shows its tap version on computers with two cores or fewer, which small test machines have. */
export async function setCores(page: import("@playwright/test").Page, cores: number) {
  await page.addInitScript((n) => Object.defineProperty(Navigator.prototype, "hardwareConcurrency", { configurable: true, get: () => n }), cores);
}

/** Every test fails on an uncaught page error or an unexpected 4xx/5xx, preloaded pages included. */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page }, use) => {
      await setCores(page, 8);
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
  await page.addInitScript(() => sessionStorage.setItem("lanterne-intro", "1"));
}
