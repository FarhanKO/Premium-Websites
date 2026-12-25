import type { APIRequestContext, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { admin } from "./setup";

const order = (over: Record<string, unknown> = {}) => ({
  kind: "order", provider: "bkash", email: "ada@example.com", firstName: "Ada", lastName: "Lovelace", address1: "12 Garden Street", city: "Portland", postal: "97201",
  country: "United States", method: "express", lines: [{ slug: "dew-day-cleanser", scentId: "none", qty: 1 }], ...over,
});
const json = async (request: APIRequestContext, path: string, data: unknown) => {
  const res = await request.post(`api/${path}/`, { data });
  return { status: res.status(), body: await res.json() };
};
const view = async (request: APIRequestContext, ref: { code: string; key: string }) => (await json(request, "orders", { refs: [ref] })).body.records[0];

async function signIn(page: Page) {
  await page.goto("admin/");
  await expect(page).toHaveURL(/admin\/login/);
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Password").fill(admin.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}

test.describe("server rules", () => {
  test("prices come from the server, never from the browser", async ({ request }) => {
    const cheap = await json(request, "checkout", order({ total: 1 }));
    expect(cheap.status).toBe(422);
    const ok = await json(request, "checkout", order({ lines: [{ slug: "dew-day-cleanser", scentId: "none", qty: 1, price: 1 }] }));
    // 28 + 16 express + 8% tax
    expect((await view(request, ok.body)).total).toBe(46.24);
  });

  test("bad input is refused with a readable message", async ({ request }) => {
    for (const bad of [{ email: "nope" }, { lines: [] }, { lines: [{ slug: "nope", scentId: "none", qty: 1 }] }, { lines: [{ slug: "dew-day-cleanser", scentId: "none", qty: -2 }] }, { provider: "cash" }, { method: "x" }, { kind: "constructor" }]) {
      const res = await json(request, "checkout", order(bad));
      expect(res.status, JSON.stringify(bad)).toBe(422);
      expect(res.body.error.length).toBeGreaterThan(8);
    }
    expect((await request.post("api/checkout/", { data: order(), headers: { origin: "https://evil.example" } })).status()).toBe(403);
  });

  test("an order can only be opened with its private key", async ({ request, page }) => {
    const { body } = await json(request, "checkout", order());
    expect(await view(request, { code: body.code, key: "wrong" })).toBeUndefined();
    await page.goto(`checkout/success/?order=${body.code}&key=wrong`);
    await expect(page.getByRole("heading", { name: "Order not found" })).toBeVisible();
    expect((await json(request, "lookup", { code: body.code, email: "someone@example.com" })).status).toBe(422);
  });

  test("admin pages and files are closed to visitors", async ({ request }) => {
    for (const path of ["admin/", "admin/records/order/", "admin/settings/", "admin/emails/", "admin/catalog/product/"]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(307);
    }
    expect((await request.get("api/admin/export/")).status()).toBe(401);
    expect((await request.post("api/admin/upload/", { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: Buffer.from("x") } } })).status()).toBe(401);
    expect((await request.get("media/..%2f..%2fapp.db")).status()).toBe(404);
  });
});

test("the last one can't be sold twice, and a cancelled one goes back on sale", async ({ page, request }) => {
  await signIn(page);
  await page.goto("admin/catalog/product/linen-soap-bar/");
  await page.getByLabel("In stock").fill("1");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();

  const mine = order({ lines: [{ slug: "linen-soap-bar", scentId: (await scentOf(page, "linen-soap-bar")), qty: 1 }] });
  const tries = await Promise.all([1, 2, 3, 4].map(() => json(request, "checkout", mine)));
  expect(tries.filter((t) => t.status === 200)).toHaveLength(1);
  expect(tries.find((t) => t.status === 422)!.body.error).toContain("aren't enough");

  // Starting again replaces the unpaid attempt instead of blocking on it.
  const won = tries.find((t) => t.status === 200)!.body;
  const again = await json(request, "checkout", { ...mine, replaces: { code: won.code, key: won.key } });
  expect(again.status).toBe(200);
  expect((await view(request, won)).status).toBe("expired");
});

async function scentOf(page: Page, slug: string) {
  await page.goto(`admin/catalog/product/${slug}/`);
  return page.locator('input[name="scents"]:checked').first().inputValue();
}

test("the owner sees the order, moves it along and edits the shop", async ({ page, request }) => {
  const { body } = await json(request, "checkout", order({ provider: "nagad", email: "grace@example.com", firstName: "Grace" }));
  await page.goto(body.url);
  await expect(page.getByText("Test payment")).toBeVisible();
  // 46.24 dollars at the sample rate of 120
  await expect(page.getByRole("heading", { name: /5,548\.80/ })).toBeVisible();
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page.getByRole("heading", { name: "Thank you, Grace." })).toBeVisible();
  // No mail server in tests, so the page must not claim an email was sent.
  await expect(page.getByText("We've sent the details")).toHaveCount(0);

  await signIn(page);
  await page.getByRole("link", { name: "Orders", exact: true }).click();
  await page.getByRole("link", { name: body.code }).click();
  await expect(page.getByText("simulator")).toBeVisible();
  await page.getByLabel("Status").selectOption("shipped");
  await page.getByRole("button", { name: "Save and email the customer" }).click();
  await expect(page.getByText("Now marked as shipped.")).toBeVisible();
  expect((await view(request, body)).status).toBe("shipped");
  expect((await json(request, "cancel", body)).status).toBe(422);

  await page.goto("admin/emails/");
  await expect(page.getByText(`Your order ${body.code}`, { exact: true })).toBeVisible();

  await page.goto("admin/catalog/product/cloud-soft-cream/");
  await page.getByLabel("Price ($)", { exact: true }).fill("33");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  await page.goto("shop/cloud-soft-cream/");
  await expect(page.getByText("$33").first()).toBeVisible();

  await page.goto("admin/settings/");
  await page.getByLabel(/^Phone/).fill("+1 555 010 0000");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  await page.goto("contact/");
  await expect(page.getByText("+1 555 010 0000")).toBeVisible();
});

test("a new product with an uploaded photo appears in the shop", async ({ page }) => {
  await signIn(page);
  await page.goto("admin/catalog/product/new/");
  for (const [label, value] of [["Name", "Test Balm"], ["Short description", "A balm for testing"], ["Price ($)", "19"], ["In stock", "3"], ["Description", "Made to be tested."], ["Size", "10 ml"], ["Good for", "Testers"], ["Ingredients", "Water"], ["How to use", "Once."]])
    await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByLabel("Range", { exact: true }).selectOption("body");
  await page.getByLabel("Cleanse").check();
  await page.getByLabel("Fragrance-free").check();
  await page.getByLabel("Upload photos").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("not a photo") });
  await expect(page.getByText("Upload a JPG, PNG, WebP or AVIF photo.")).toBeVisible();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  await page.getByLabel("Upload photos").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: png });
  await expect(page.getByText("Added. Save to keep it.")).toBeVisible();
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page).toHaveURL(/product\/test-balm\/\?new=1/);
  await page.goto("shop/test-balm/");
  await expect(page.getByRole("heading", { level: 1, name: "Test Balm" })).toBeVisible();
  // Hide it again so the grid keeps its size for other tests.
  await page.goto("admin/catalog/product/test-balm/");
  await page.getByLabel("Show on the site").uncheck();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  expect((await page.request.get("shop/test-balm/")).status()).toBe(404);
});

test("reviews wait for approval, and only real buyers are marked", async ({ page, request }) => {
  const paid = (await json(request, "checkout", order())).body;
  await page.goto(paid.url);
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page.getByRole("heading", { name: /Thank you/ })).toBeVisible();

  // No customer is quoted on the home page until a real review is published.
  await page.goto("./");
  await expect(page.getByText("the part of the day you look forward to")).toBeVisible();
  await page.goto("shop/dew-day-cleanser/");
  await expect(page.getByText("No reviews yet").first()).toBeVisible();
  await page.getByRole("button", { name: "Write a review" }).click();
  await page.getByLabel("Name").fill("Ada");
  await page.getByLabel("Headline").fill("Soft and quiet");
  await page.getByLabel("Review", { exact: true }).fill("Two pumps, one minute, and my skin feels calm.");
  await page.getByLabel(/Order number/).fill(paid.code);
  await page.getByRole("button", { name: "Send review" }).click();
  await expect(page.getByText("We read every review")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Soft and quiet")).toHaveCount(0);

  await signIn(page);
  await page.goto("admin/reviews/");
  await page.getByRole("button", { name: "Publish" }).first().click();
  await expect(page.getByText("published").first()).toBeVisible();
  await page.goto("shop/dew-day-cleanser/");
  await expect(page.getByText("Soft and quiet")).toBeVisible();
  await expect(page.getByText("Bought it here")).toBeVisible();
  await page.goto("./");
  await expect(page.getByText("my skin feels calm")).toBeVisible();
});

test("messages, newsletter and policies", async ({ page, request }) => {
  await page.goto("privacy/");
  await expect(page.getByText("Draft: this page")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("{{");
  await page.locator("#newsletter-email").fill("reader@example.com");
  await page.getByRole("button", { name: "Join us" }).click();
  await expect(page.getByText("You're on the list.")).toBeVisible();
  expect((await json(request, "messages", { name: "Bo", email: "bo@example.com", topic: "Press", message: "Hello <b>there</b>" })).status).toBe(200);

  await signIn(page);
  await page.goto("admin/subscribers/");
  await expect(page.getByText("reader@example.com")).toBeVisible();
  await page.goto("admin/messages/");
  await expect(page.getByText("Hello <b>there</b>")).toBeVisible();
  await page.goto("admin/policies/");
  await page.getByRole("button", { name: "Save as checked" }).first().click();
  await expect(page.getByText("Saved. The draft notice")).toBeVisible();
  await page.goto("privacy/");
  await expect(page.getByText("Draft: this page")).toHaveCount(0);
});
