import { expect, test } from "./fixtures";

test("no horizontal scrolling on key pages", async ({ page }) => {
  for (const path of ["./", "shop/", "shop/ivory-silk-blouse/", "lookbook/", "our-story/", "insight/", "faq/", "shipping/", "services/", "contact/", "cart/", "checkout/", "account/", "terms/"]) {
    await page.goto(path);
    // Compare with the screen itself: innerWidth grows along with a page that is too wide.
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `/${path} at ${width} pixels`).toBeLessThanOrEqual(width);
    }
  }
});

test("every checkout step fits a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() => localStorage.setItem("mirelune-cart", JSON.stringify({ state: { lines: [{ slug: "celeste-evening-clutch", optionId: "mahogany", qty: 1 }], promo: null }, version: 0 })));
  const fits = async (step: string) => {
    // Steps slide in from the side, so give each one time to settle.
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: step }).toBe(320);
  };
  await page.goto("cart/");
  await expect(page.getByRole("heading", { name: /Your bag/ })).toBeVisible();
  await fits("bag");
  await page.goto("checkout/");
  await expect(page.getByText("Shipping address")).toBeVisible();
  await fits("information");
  for (const [name, value] of [["email", "a.rather.long.address@example-company.com"], ["firstName", "Ada"], ["lastName", "Lovelace"], ["address1", "House 12, Road 5, Building 4"], ["city", "Dhaka"], ["postal", "1209"]])
    await page.locator(`[name="${name}"]`).fill(value);
  await page.getByRole("button", { name: /Continue to delivery/ }).click();
  await expect(page.getByText("Delivery method")).toBeVisible();
  await fits("delivery");
  await page.getByRole("button", { name: /Continue to payment/ }).click();
  await expect(page.getByRole("button", { name: /^Pay / })).toBeVisible();
  await fits("payment");
});

test("menu keeps focus inside and lists the main pages", async ({ page }) => {
  await page.goto("shop/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu.getByRole("link", { name: "Lookbook" })).toBeVisible();
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    expect(await menu.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("filter sheet opens, traps focus and closes with Escape", async ({ page }) => {
  await page.goto("shop/");
  const open = page.getByRole("button", { name: /Filters/ });
  await open.click();
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await expect(sheet.getByRole("slider", { name: "Minimum price" })).toBeVisible();
  await page.keyboard.press("Tab");
  expect(await sheet.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(open).toBeFocused();
});

test("quick add works by tap, and the bag stays inside the screen", async ({ page }) => {
  await page.goto("shop/");
  const drawer = page.getByRole("dialog", { name: "Shopping bag" });
  // The button does nothing until the page's scripts are running.
  await expect(async () => {
    if (!(await drawer.isVisible())) await page.getByRole("button", { name: /^Quick add Celeste Evening Clutch/ }).click();
    await expect(drawer).toBeVisible({ timeout: 1500 });
  }).toPass();
  await expect(drawer.getByText("Celeste Evening Clutch")).toBeVisible();
  await expect.poll(async () => Math.round((await drawer.boundingBox())!.x)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
});
