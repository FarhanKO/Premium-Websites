import AxeBuilder from "@axe-core/playwright";

import { expect, setCores, skipIntro, test } from "./fixtures";

test.describe("landing intro", () => {
  test("plays on the first visit, hands over, and is skipped on reload", async ({ page }) => {
    // Recorded from inside the page: on a busy machine the intro can be over before goto() returns.
    await page.addInitScript(() => {
      const log = { modes: [] as string[], covered: false };
      Object.assign(window, { introLog: log });
      new MutationObserver(() => log.modes.push(document.documentElement.dataset.intro ?? "")).observe(document, { subtree: true, attributeFilter: ["data-intro"] });
      const look = () => {
        const el = document.getElementById("intro");
        const box = el?.getBoundingClientRect();
        log.covered ||= !!el && getComputedStyle(el).display !== "none" && box!.top <= 0 && box!.bottom >= innerHeight;
        if (!log.covered) requestAnimationFrame(look);
      };
      look();
    });
    const log = () => page.evaluate(() => (window as unknown as { introLog: { modes: string[]; covered: boolean } }).introLog);
    await page.goto("./");
    await expect.poll(log, { timeout: 60_000 }).toEqual({ modes: ["play", "done"], covered: true });
    await expect(page.locator("#intro")).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Light, made to linger." })).toBeVisible();

    await page.reload();
    await expect(page.locator("#intro")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-intro", /skip|done/);
    expect((await log()).modes).not.toContain("play");
  });
});

test.describe("shop", () => {
  test.beforeEach(({ page }) => skipIntro(page));

  test("ships the full product grid in the static HTML", async ({ request }) => {
    const html = await (await request.get("shop/")).text();
    expect(html.match(/<article/g)?.length).toBe(25);
  });

  test("price slider and sort menu filter the grid and update the URL", async ({ page }) => {
    await page.goto("shop/");
    await page.getByRole("slider", { name: "Maximum price" }).focus();
    for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowLeft");
    await expect(page).toHaveURL(/price=100-400/);
    // Removed cards animate out before leaving the DOM, so wait for the grid to settle.
    const prices = async () =>
      (await page.locator("main article .tabular-nums > span:first-child").allTextContents()).map((p) => Number(p.replace(/[^\d]/g, "")));
    await expect.poll(async () => Math.max(...(await prices()))).toBeLessThanOrEqual(400);
    expect((await prices()).length).toBeGreaterThan(0);

    await page.getByRole("button", { name: /Sort by/ }).click();
    await page.getByRole("option", { name: /Price: high to low/ }).click();
    await expect(page).toHaveURL(/sort=price-desc/);
    await expect.poll(async () => {
      const list = await prices();
      return list.every((p, i) => i === 0 || list[i - 1] >= p);
    }).toBe(true);
  });
});

test.describe("cart and checkout", () => {
  test.beforeEach(({ page }) => skipIntro(page));

  test("bag drawer traps focus and returns it to the bag button", async ({ page }) => {
    await page.goto("shop/");
    const bag = page.getByRole("button", { name: /^Bag \d+ item/ });
    const drawer = page.getByRole("dialog", { name: "Shopping bag" });
    // The button does nothing until the page's scripts are running.
    await expect(async () => {
      if (!(await drawer.isVisible())) await bag.press("Enter");
      await expect(drawer).toBeVisible({ timeout: 1500 });
    }).toPass();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(bag).toBeFocused();
  });

  test("a full order goes through checkout and appears in order history", async ({ page }) => {
    await page.goto("shop/dusk-dome-pendant/");
    await page.getByRole("button", { name: /^Add to bag/ }).click();
    await expect(page.getByRole("dialog", { name: "Shopping bag" })).toBeVisible();

    await page.goto("cart/");
    await page.getByLabel("Discount code").fill("lanterne10");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText("applied")).toBeVisible();

    await page.goto("checkout/");
    await page.getByRole("button", { name: /Continue to delivery/ }).click();
    await expect(page.locator('[id$="-error"]')).toHaveCount(6);

    for (const [name, value] of [
      ["email", "ada@example.com"],
      ["firstName", "Ada"],
      ["lastName", "Lovelace"],
      ["address1", "12 Lamp Street"],
      ["city", "Portland"],
      ["postal", "97201"],
    ]) {
      await page.locator(`[name="${name}"]`).fill(value);
    }
    await page.getByRole("button", { name: /Continue to delivery/ }).click();
    await page.locator('input[value="express"]').check();
    await page.getByRole("button", { name: /Continue to payment/ }).click();

    await page.getByRole("radio", { name: /PayPal/ }).check();
    await page.getByRole("button", { name: /^Pay \$339\.04/ }).click();

    // A declined payment keeps the order and can be tried again.
    await page.getByRole("button", { name: "Decline payment" }).click();
    await expect(page.getByRole("heading", { name: "The payment didn't go through." })).toBeVisible();
    await page.getByRole("radio", { name: /^Card/ }).check();
    await page.getByRole("button", { name: "Pay now" }).click();
    await page.getByRole("button", { name: "Approve payment" }).click();
    await expect(page).toHaveURL(/checkout\/success\/\?order=LN-[A-Z0-9]{6}/);
    await expect(page.getByRole("heading", { name: "Thank you, Ada." })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Bag 0 item/ })).toBeVisible();

    await page.goto("account/");
    await expect(page.getByText(/Order LN-[A-Z0-9]{6}/)).toBeVisible();
    await page.getByRole("button", { name: "Cancel this order" }).click();
    await page.getByRole("button", { name: "Cancel order", exact: true }).click();
    await expect(page.getByText(/, cancelled/)).toBeVisible();
  });

  test("malformed saved data is cleaned instead of crashing the site", async ({ page }) => {
    await page.goto("shop/");
    await page.evaluate(() => {
      localStorage.setItem(
        "lanterne-cart",
        JSON.stringify({ state: { lines: [null, { slug: "dusk-dome-pendant", finishId: "black", qty: "9999" }, { slug: "nope", qty: -3 }], promo: 42 }, version: 0 }),
      );
      localStorage.setItem("lanterne-wishlist", "{not json");
      localStorage.setItem("lanterne-orders", JSON.stringify({ state: { orders: [{ id: 1 }, "x"] }, version: 0 }));
    });
    await page.goto("cart/");
    await expect(page.getByRole("heading", { name: /Your bag/ })).toBeVisible();
    await expect(page.getByText("Dusk Dome Pendant").first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText("NaN");
    await page.goto("account/");
    await expect(page.getByText("No orders yet")).toBeVisible();
  });
});

test.describe("rooms", () => {
  test.beforeEach(({ page }) => skipIntro(page));

  test("every room has its own palette and its lights can be switched", async ({ page }) => {
    const seen = new Set<string>();
    for (const room of ["living", "dining", "bedroom", "workspace", "hallway", "kitchen"]) {
      await page.goto(`rooms/${room}/`);
      const bg = await page.locator("main > div").first().evaluate((el) => getComputedStyle(el).backgroundColor);
      seen.add(bg);
    }
    expect(seen.size).toBe(6);

    const photo = page.locator("#hero img").first();
    await expect.poll(() => photo.evaluate((el) => (el as HTMLImageElement).style.filter)).toContain("brightness(1.05)");
    await page.getByRole("switch", { name: /Turn the kitchen lights off/ }).click();
    await expect.poll(() => photo.evaluate((el) => (el as HTMLImageElement).style.filter)).toContain("brightness(0.6)");
  });
});

test.describe("contact", () => {
  test.beforeEach(({ page }) => skipIntro(page));

  test("validates, asks for an order number when relevant, and confirms", async ({ page }) => {
    await page.goto("contact/");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.locator("form p.text-danger")).toHaveCount(3);
    await page.getByRole("radio", { name: "An order" }).click();
    await page.locator('[name="name"]').fill("Ada Lovelace");
    await page.locator('[name="email"]').fill("ada@example.com");
    await page.locator('[name="order"]').fill("ln-12");
    await page.locator('[name="message"]').fill("My pendant arrived with a dented rim, can you help?");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText("Order numbers look like LN-7KQ2MX")).toBeVisible();
    await page.locator('[name="order"]').fill("LN-7KQ2MX");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText("Message received.")).toBeVisible();
  });
});

test.describe("accessibility", () => {
  test.beforeEach(({ page }) => skipIntro(page));

  for (const path of ["./", "shop/", "shop/morel-table-lamp/", "rooms/", "rooms/bedroom/", "rooms/kitchen/", "about/", "contact/", "checkout/", "privacy/", "account/", "admin/login/"]) {
    test(`no serious or critical issues on /${path.replace("./", "")}`, async ({ page }) => {
      await page.goto(path);
      // Let entrance animations finish so contrast is measured on final colours.
      await page.waitForTimeout(2_500);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
    });
  }
});

test("on desktop, room cards light on hover and open with a click", async ({ page }) => {
  await skipIntro(page);
  await page.goto("rooms/");
  await expect(page.getByRole("button", { name: /Light the/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Dining: Dinner party" }).click();
  await expect(page).toHaveURL(/\/rooms\/dining\/$/);
});

test("on a low-end computer, a room waits for a tap and its button is readable", async ({ page }) => {
  await skipIntro(page);
  await setCores(page, 2);
  await page.goto("rooms/kitchen/");
  const tap = page.getByRole("button", { name: "Tap to switch on the lights: Kitchen" });
  await expect(tap).toBeVisible();
  await page.waitForTimeout(1_000);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  await tap.click();
  await expect.poll(() => page.locator("#hero img").first().evaluate((el) => (el as HTMLImageElement).style.filter)).toContain("brightness(1.05)");
});
