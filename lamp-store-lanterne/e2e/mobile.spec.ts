import { expect, skipIntro, test } from "./fixtures";

test.beforeEach(({ page }) => skipIntro(page));

test("no horizontal scrolling on key pages", async ({ page }) => {
  for (const path of ["./", "shop/", "shop/dusk-dome-pendant/", "rooms/", "rooms/hallway/", "about/", "contact/", "checkout/"]) {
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
  await page.addInitScript(() => localStorage.setItem("lanterne-cart", JSON.stringify({ state: { lines: [{ slug: "dusk-dome-pendant", finishId: "black", qty: 1 }], promo: null }, version: 0 })));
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
  for (const [name, value] of [["email", "a.rather.long.address@example-company.com"], ["firstName", "Ada"], ["lastName", "Lovelace"], ["address1", "12 Garden Street, Building 4"], ["city", "Hudson"], ["postal", "12534"]])
    await page.locator(`[name="${name}"]`).fill(value);
  await page.getByRole("button", { name: /Continue to delivery/ }).click();
  await expect(page.getByText("Delivery method")).toBeVisible();
  await fits("delivery");
  await page.getByRole("button", { name: /Continue to payment/ }).click();
  await expect(page.getByRole("button", { name: /^Pay / })).toBeVisible();
  await fits("payment");
});

test("menu keeps focus inside and lists Rooms", async ({ page }) => {
  await page.goto("shop/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu.getByRole("link", { name: "Rooms" })).toBeVisible();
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

test("room pages wait for a tap before the lights come on", async ({ page }) => {
  await page.goto("rooms/kitchen/");
  const photo = page.locator("#hero img").first();
  await page.waitForTimeout(1_500);
  expect(await photo.evaluate((el) => (el as HTMLImageElement).style.filter)).toContain("brightness(0.6)");
  await page.getByRole("button", { name: "Tap to switch on the lights: Kitchen" }).click();
  await expect.poll(() => photo.evaluate((el) => (el as HTMLImageElement).style.filter)).toContain("brightness(1.05)");
});

test("room cards light up on tap and step inside from the name", async ({ page }) => {
  await page.goto("rooms/");
  await page.getByRole("button", { name: "Light the living room" }).click();
  await expect(page.getByRole("button", { name: "Dim the living room" })).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/rooms\/$/);
  const title = await page.locator("main").getByText("Living room", { exact: true }).boundingBox();
  await page.mouse.click(title!.x + 20, title!.y + title!.height / 2);
  await expect(page).toHaveURL(/\/rooms\/living\/$/);
});
