import AxeBuilder from "@axe-core/playwright";

import { expect, test } from "./fixtures";

test.describe("home page", () => {
  test("changes slides, can be paused, and leads to the shop", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mirelune: Timeless elegance, redefined");
    const welcome = page.getByRole("region", { name: "Welcome" });
    await expect(welcome.getByText("Crafted for confidence")).toBeVisible({ timeout: 15_000 });
    await welcome.getByRole("button", { name: "Pause the slideshow" }).click();
    await expect(welcome.getByRole("button", { name: "Play the slideshow" })).toBeVisible();
    await welcome.getByRole("link", { name: "Explore" }).click();
    await expect(page).toHaveURL(/\/shop\/$/);
  });

  test("the opening plays once and never blocks the page", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".intro")).toHaveCSS("display", "grid");
    // The page underneath can already be used while it plays.
    await page.getByRole("link", { name: "Explore" }).click();
    await expect(page).toHaveURL(/\/shop\/$/);
    await page.goto("./");
    await expect(page.locator(".intro")).toHaveCSS("display", "none");
  });

  test("the closed bag leaves nothing on the page", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test("clothes can't go in the bag until a size is chosen", async ({ page }) => {
  await page.goto("shop/?category=clothes");
  await expect(page.getByRole("button", { name: /^Quick add/ })).toHaveCount(0);
  await page.goto("shop/ivory-silk-blouse/");
  const drawer = page.getByRole("dialog", { name: "Shopping bag" });
  await expect(async () => {
    await page.getByRole("button", { name: /^Add to bag/ }).click();
    await expect(page.getByText("Please choose a size first.")).toBeVisible({ timeout: 1500 });
  }).toPass();
  await expect(drawer).toBeHidden();
  await page.getByRole("radio", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: /^Add to bag/ }).click();
  await expect(drawer.getByText("M", { exact: true })).toBeVisible();
});

test("delivery methods follow the country", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mirelune-cart", JSON.stringify({ state: { lines: [{ slug: "minimalist-gold-hoops", optionId: "gold", qty: 1 }], promo: null }, version: 0 })));
  await page.goto("checkout/");
  for (const [name, value] of [["email", "ada@example.com"], ["firstName", "Ada"], ["lastName", "Lovelace"], ["address1", "12 Garden Street"], ["city", "Portland"], ["postal", "97201"]])
    await page.locator(`[name="${name}"]`).fill(value);
  await page.locator('[name="country"]').selectOption("Canada");
  await page.getByRole("button", { name: /Continue to delivery/ }).click();
  await expect(page.locator('input[value="international"]')).toBeChecked();
  await expect(page.locator('input[value="standard"]')).toHaveCount(0);
});

test.describe("shop", () => {
  test("ships the full product grid in the static HTML", async ({ request }) => {
    const html = await (await request.get("shop/")).text();
    expect(html.match(/<article/g)?.length).toBeGreaterThanOrEqual(12);
  });

  test("price slider and sort menu filter the grid and update the URL", async ({ page }) => {
    await page.goto("shop/");
    await page.getByRole("slider", { name: "Maximum price" }).focus();
    for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowLeft");
    await expect(page).toHaveURL(/price=90-350/);
    // Removed cards animate out before leaving the DOM, so wait for the grid to settle.
    const prices = async () =>
      (await page.locator("main article .tabular-nums > span:first-child").allTextContents()).map((p) => Number(p.replace(/[^\d]/g, "")));
    await expect.poll(async () => Math.max(...(await prices()))).toBeLessThanOrEqual(350);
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
    await page.goto("shop/celeste-evening-clutch/");
    await page.getByRole("button", { name: /^Add to bag/ }).click();
    await expect(page.getByRole("dialog", { name: "Shopping bag" })).toBeVisible();

    await page.goto("cart/");
    await page.getByLabel("Discount code").fill("mirelune20");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText("applied")).toBeVisible();

    await page.goto("checkout/");
    await page.getByRole("button", { name: /Continue to delivery/ }).click();
    await expect(page.locator('[id$="-error"]')).toHaveCount(6);

    for (const [name, value] of [
      ["email", "ada@example.com"],
      ["firstName", "Ada"],
      ["lastName", "Lovelace"],
      ["address1", "House 12, Road 5"],
      ["city", "Dhaka"],
      ["postal", "1209"],
    ]) {
      await page.locator(`[name="${name}"]`).fill(value);
    }
    await page.getByRole("button", { name: /Continue to delivery/ }).click();
    await page.locator('input[value="express"]').check();
    await page.getByRole("button", { name: /Continue to payment/ }).click();

    await page.getByRole("radio", { name: /PayPal/ }).check();
    await page.getByRole("button", { name: /^Pay \$157\.20/ }).click();

    // A declined payment keeps the order and can be tried again.
    await page.getByRole("button", { name: "Decline payment" }).click();
    await expect(page.getByRole("heading", { name: "The payment didn't go through." })).toBeVisible();
    await page.getByRole("radio", { name: /^Card/ }).check();
    await page.getByRole("button", { name: "Pay now" }).click();
    await page.getByRole("button", { name: "Approve payment" }).click();
    await expect(page).toHaveURL(/checkout\/success\/\?order=ML-[A-Z0-9]{6}/);
    await expect(page.getByRole("heading", { name: "Thank you, Ada." })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Bag 0 item/ })).toBeVisible();

    await page.goto("account/");
    await expect(page.getByText(/Order ML-[A-Z0-9]{6}/)).toBeVisible();
    await page.getByRole("button", { name: "Cancel this order" }).click();
    await page.getByRole("button", { name: "Cancel order", exact: true }).click();
    await expect(page.getByText(/, cancelled/)).toBeVisible();
  });

  test("malformed saved data is cleaned instead of crashing the site", async ({ page }) => {
    await page.goto("shop/");
    await page.evaluate(() => {
      localStorage.setItem(
        "mirelune-cart",
        JSON.stringify({ state: { lines: [null, { slug: "celeste-evening-clutch", optionId: "mahogany", qty: "9999" }, { slug: "nope", qty: -3 }], promo: 42 }, version: 0 }),
      );
      localStorage.setItem("mirelune-wishlist", "{not json");
      localStorage.setItem("mirelune-orders", JSON.stringify({ state: { orders: [{ id: 1 }, "x"] }, version: 0 }));
    });
    await page.goto("cart/");
    await expect(page.getByRole("heading", { name: /Your bag/ })).toBeVisible();
    await expect(page.getByText("Celeste Evening Clutch").first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText("NaN");
    await page.goto("account/");
    await expect(page.getByText("No orders yet")).toBeVisible();
  });
});

test.describe("contact", () => {
  test("validates, asks for an order number when relevant, and confirms", async ({ page }) => {
    await page.goto("contact/");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.locator("form p.text-danger")).toHaveCount(4);
    await page.locator('[name="name"]').fill("Ada Lovelace");
    await page.locator('[name="email"]').fill("ada@example.com");
    await page.locator('[name="order"]').fill("ml-12");
    await page.locator('[name="message"]').fill("My tote arrived with a loose strap, can you help?");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText("Order numbers look like ML-7KQ2MX")).toBeVisible();
    await page.locator('[name="order"]').fill("ML-7KQ2MX");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText("Message received.")).toBeVisible();
  });
});

test.describe("accessibility", () => {
  for (const path of ["./", "shop/", "shop/nova-continental-wallet/", "shop/perle-pleated-bag/", "shop/ivory-silk-blouse/", "lookbook/", "insight/", "faq/", "shipping/", "services/", "refunds/", "wishlist/", "cart/", "does-not-exist/", "our-story/", "contact/", "checkout/", "privacy/", "account/", "admin/login/"]) {
    test(`no serious or critical issues on /${path.replace("./", "")}`, async ({ page }) => {
      await page.goto(path);
      // Scroll through first: text that hasn't appeared yet can't be measured.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => setTimeout(r, 80));
        }
      });
      // Let entrance animations finish so contrast is measured on final colours.
      await page.waitForTimeout(2_500);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
    });
  }
});

test("search opens from the keyboard and leads to a product", async ({ page }) => {
  await page.goto("shop/");
  const search = page.getByRole("combobox", { name: "Search" });
  await expect(async () => {
    if (!(await search.isVisible())) await page.keyboard.press("Control+k");
    await expect(search).toBeVisible({ timeout: 1500 });
  }).toPass();
  await search.fill("burgundy travel");
  await expect(page.getByRole("option", { name: /Orion Leather Backpack/ })).toBeVisible();
  // Let the opening animation finish so contrast is measured on final colours.
  await page.waitForTimeout(700);
  const { violations } = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  await page.getByRole("option", { name: /Orion Leather Backpack/ }).click();
  await expect(page).toHaveURL(/shop\/orion-leather-backpack/);
});

test("text is never smaller than 11 pixels", async ({ page }) => {
  for (const path of ["./", "shop/", "lookbook/", "our-story/", "faq/", "contact/"]) {
    await page.goto(path);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && !el.closest("[aria-hidden], script, style") && parseFloat(getComputedStyle(el).fontSize) < 11)
        .map((el) => el.textContent!.trim().slice(0, 40)),
    );
    expect(small, path).toEqual([]);
  }
});

test("the header stays steady on a page that barely scrolls", async ({ page }) => {
  await page.goto("checkout/");
  await expect(page.getByRole("heading", { name: "Nothing to check out" })).toBeVisible();
  const full = await page.evaluate(() => document.documentElement.scrollHeight);
  for (const extra of [58, 70, 82]) {
    await page.setViewportSize({ width: 1440, height: full - extra });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(500);
    const changes = await page.evaluate(async () => {
      let n = 0;
      const watch = new MutationObserver(() => n++);
      watch.observe(document.querySelector("header")!, { attributes: true, attributeFilter: ["class"] });
      scrollTo({ top: 9999, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 1_200));
      watch.disconnect();
      return n;
    });
    expect(changes, `header changes with ${extra}px to scroll`).toBeLessThanOrEqual(1);
  }
});
