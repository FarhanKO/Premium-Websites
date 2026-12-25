import { expect, test } from "./fixtures";

for (const path of ["", "rooms/", "rooms/chambre-mer/", "dining/", "spa/", "experiences/", "the-house/", "contact/", "book/", "reservation/", "terms/"])
  test(`/${path} fits a phone`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
