import AxeBuilder from "@axe-core/playwright";

import { expect, test } from "./fixtures";

for (const path of ["", "rooms/", "rooms/chambre-mer/", "dining/", "spa/", "experiences/", "the-house/", "contact/", "book/", "reservation/", "privacy/", "admin/login/"]) {
  test(`/${path} works and is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForTimeout(800);
    const { violations } = await new AxeBuilder({ page }).exclude("canvas")
      // white type over a photograph, which axe can't measure; the booking pages check the header on plain paper
      .exclude(["", "rooms/", "rooms/chambre-mer/", "dining/", "spa/", "experiences/", "the-house/", "contact/"].includes(path) ? "header" : "canvas")
      // words that brighten as you scroll past them
      .exclude(".will-change-\\[opacity\\,filter\\]").analyze();
    expect(violations.filter((v) => ["critical", "serious"].includes(v.impact ?? "")).map((v) => `${v.id}: ${v.nodes.slice(0, 12).map((n) => `${n.target.join(" ")} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
    const width = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(width).toBeLessThanOrEqual(0);
  });
}
