import { expect, test } from "./fixtures";

for (const path of ["", "rooms/", "rooms/chambre-mer/", "dining/", "spa/", "experiences/", "the-house/", "contact/", "book/", "reservation/", "terms/"])
  test(`/${path} fits a phone`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    // Compare with the screen itself: innerWidth grows along with a page that is too wide.
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `at ${width} pixels`).toBeLessThanOrEqual(width);
    }
  });
