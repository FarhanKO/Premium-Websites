import { expect, skipIntro, test } from "./fixtures";

for (const path of ["", "menu/", "order/", "reserve/", "events/", "gift-cards/", "visit/", "account/", "terms/"])
  test(`/${path} fits a phone`, async ({ page }) => {
    await skipIntro(page);
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
