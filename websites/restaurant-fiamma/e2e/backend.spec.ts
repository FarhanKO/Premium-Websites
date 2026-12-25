import type { APIRequestContext, Page } from "@playwright/test";

import { expect, skipIntro, test } from "./fixtures";
import { admin } from "./setup";

const json = async (request: APIRequestContext, path: string, data: unknown) => {
  const res = await request.post(`api/${path}/`, { data });
  return { status: res.status(), body: await res.json() };
};
const view = async (request: APIRequestContext, ref: { code: string; key: string }) => (await json(request, "orders", { refs: [ref] })).body.records[0];

/** The first date at least `from` days ahead that falls on this weekday (0 = Sunday). */
function dayOn(weekday: number, from = 7) {
  const d = new Date();
  d.setDate(d.getDate() + from);
  while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** Tomorrow, or the day after when tomorrow is a Monday. Orders are taken for the coming week only. */
const soon = dayOn(new Date(Date.now() + 86400_000).getDay() === 1 ? 2 : new Date(Date.now() + 86400_000).getDay(), 1);
const who = { name: "Ada Lovelace", email: "ada@example.com", phone: "555 010 0100" };
const table = (over = {}) => ({ kind: "table", ...who, party: 2, area: "dining", date: dayOn(3), time: "19:00", ...over });
const order = (over = {}) => ({ kind: "order", provider: "bkash", ...who, lines: [{ dishId: "margherita", optionIds: [], qty: 2 }], fulfilment: "pickup", slot: `${soon}|19:00`, tip: 0, pay: "online", ...over });
const ticket = (over = {}) => ({ kind: "ticket", provider: "nagad", ...who, event: "pasta-class", date: dayOn(6, 8), qty: 1, ...over });
const gift = (over = {}) => ({ kind: "gift", provider: "paypal", from: "Ada", email: who.email, to: "Grace", toEmail: "grace@example.com", amount: 50, design: "basilico", ...over });

async function signIn(page: Page) {
  await page.goto("admin/");
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Password").fill(admin.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}
const approve = async (page: Page, url: string) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page).not.toHaveURL(/\/pay\//);
};

test("the intro plays on the first visit, lets you in, and is skipped after that", async ({ page }) => {
  await page.goto("");
  const intro = page.getByRole("dialog", { name: "Welcome to Fiamma" });
  await expect(intro).toBeVisible();
  await page.getByRole("button", { name: "Step inside" }).click({ timeout: 30_000 });
  await expect(intro).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Book a table" }).first()).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-intro", "seen");
  await expect(intro).toHaveCount(0);

  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await expect(intro).toBeVisible();
  await page.getByRole("button", { name: "Skip intro" }).click();
  await expect(intro).toHaveCount(0);
});

test("bad bookings and orders are refused with a readable message", async ({ request }) => {
  const bad = [
    table({ party: 0 }), table({ party: 20 }), table({ party: 5, area: "counter" }), table({ area: "roof" }), table({ date: "2020-01-01" }), table({ date: dayOn(1) }), table({ time: "04:00" }), table({ time: "19:07" }),
    table({ email: "nope" }), table({ phone: "" }), table({ date: dayOn(3, 120) }), order({ lines: [] }), order({ lines: [{ dishId: "risotto", optionIds: [], qty: 1 }] }), order({ lines: [{ dishId: "tagliata", optionIds: [], qty: 1 }] }),
    order({ lines: [{ dishId: "margherita", optionIds: ["free"], qty: 1 }] }), order({ lines: [{ dishId: "margherita", optionIds: [], qty: -1 }] }), order({ total: 1 }), order({ slot: `${dayOn(1, 1)}|19:00` }), order({ provider: "cash" }),
    order({ fulfilment: "delivery", zone: "moon" }), order({ lines: [{ dishId: "cornetto", optionIds: [], qty: 1 }] }), ticket({ qty: 7 }), ticket({ date: dayOn(2) }), ticket({ event: "x" }), gift({ amount: 5 }), gift({ amount: 25.5 }), gift({ toEmail: "x" }), order({ gift: "GIFT-AAAA-AAAA" }),
  ];
  const messages: string[] = [];
  for (const b of bad) {
    // A fresh visitor each time, so the limit on repeated tries stays out of the way.
    const res = await request.post("api/checkout/", { data: b, headers: { "x-forwarded-for": `10.0.0.${bad.indexOf(b)}` } });
    const { error } = await res.json();
    expect(res.status(), JSON.stringify(b)).toBe(422);
    expect(error.length).toBeGreaterThan(8);
    messages.push(error);
  }
  // Each one is turned away for its own reason, not for the same early check.
  expect(new Set(messages).size).toBeGreaterThan(18);
});

test("prices come from the server", async ({ request }) => {
  const { body } = await json(request, "checkout", order({ lines: [{ dishId: "margherita", optionIds: ["add-burrata"], qty: 2, unit: 0.01 }], tip: 15, promo: "CIAO10" }));
  const o = await view(request, body);
  const [line] = o.data.lines;
  expect(line.unit).toBeGreaterThan(15);
  const sub = line.unit * 2;
  expect(o.data.subtotal).toBeCloseTo(sub, 2);
  expect(o.total).toBeCloseTo(o.data.subtotal - o.data.discount + o.data.tax + o.data.tip, 2);
  expect(await view(request, { code: body.code, key: "wrong" })).toBeUndefined();
});

test("a full area can't be booked twice at once, and cancelling frees it", async ({ request }) => {
  // The chef's counter has 8 seats.
  const counter = table({ area: "counter", party: 4, date: dayOn(4, 14) });
  const tries = await Promise.all([1, 2, 3, 4].map((n) => request.post("api/checkout/", { data: counter, headers: { "x-forwarded-for": `10.1.0.${n}` } })));
  const won = tries.filter((t) => t.status() === 200);
  expect(won).toHaveLength(2);
  // Tables last two hours, so an overlapping time is full too and a later one isn't.
  expect((await json(request, "checkout", { ...counter, party: 1, time: "20:45" })).status).toBe(422);
  expect((await json(request, "checkout", { ...counter, party: 1, time: "21:00" })).status).toBe(200);
  const mine = await won[0].json();
  expect((await json(request, "cancel", mine)).body.record.status).toBe("cancelled");
  expect((await json(request, "checkout", counter)).status).toBe(200);
});

test("book a table on the site, then cancel it", async ({ page }) => {
  await skipIntro(page);
  await page.goto(`reserve/?party=3&date=${dayOn(4)}&time=19:30`);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByText("The name for the booking.")).toBeVisible();
  await page.getByLabel("Name").fill("Mary Seacole");
  await page.getByLabel("Email").fill("mary@example.com");
  await page.getByLabel("Mobile").fill("555 010 0111");
  await page.getByRole("button", { name: "Birthday" }).click();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "Your table is booked" })).toBeVisible();
  // No mail server in tests, so the page must not claim an email was sent.
  await expect(page.getByText("We've sent the details")).toHaveCount(0);
  await page.getByRole("link", { name: "My bookings" }).first().click();
  await expect(page.getByText("3 guests")).toBeVisible();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await page.getByRole("button", { name: "Yes, cancel it" }).click();
  await expect(page.getByText("Past and cancelled")).toBeVisible();
});

test("order online: a declined payment can be tried again, and the kitchen's steps show up", async ({ page }) => {
  await skipIntro(page);
  await page.goto("order/");
  // The kitchen's hours fill in once the page's scripts run, and only then do its buttons work.
  await expect(page.locator("main").getByText("Checking…")).toHaveCount(0, { timeout: 30_000 });
  await page.getByRole("button", { name: /Add Margherita/ }).first().click();
  await expect(page.getByRole("button", { name: "Open your order, 1 items" })).toBeVisible();
  await page.goto("checkout/");
  await page.locator("#c-name").fill("Rosa Parks");
  await page.locator("#c-email").fill("rosa@example.com");
  await page.locator("#c-phone").fill("555 010 0122");
  await page.getByRole("radio", { name: /bKash/ }).check();
  await page.getByRole("button", { name: /Continue to payment/ }).click();
  await expect(page.getByText("Test payment")).toBeVisible();
  await page.getByRole("button", { name: /Decline/ }).click();
  await expect(page.getByRole("heading", { name: "The payment didn't go through" })).toBeVisible();
  await page.getByRole("button", { name: "Pay now" }).click();
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Order received/ })).toBeVisible();
  const track = page.url();
  const code = new URL(track).searchParams.get("order")!;
  await page.goto("checkout/");
  await expect(page.getByText("Your order is empty")).toBeVisible();

  await signIn(page);
  await page.getByRole("link", { name: "Food orders", exact: true }).click();
  await page.getByRole("link", { name: code }).click();
  // The list has a status filter of its own, so wait for the order to open.
  await expect(page.getByRole("heading", { level: 1, name: new RegExp(code) })).toBeVisible();
  await page.getByLabel("Status").selectOption("in the oven");
  await page.getByRole("button", { name: /^Save/ }).first().click();
  await expect(page.getByText("Now marked as in the oven.")).toBeVisible();
  await page.goto(track);
  await expect(page.getByRole("heading", { level: 1, name: /In the oven/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
});

test("a gift card is made once it's paid, spends down, and comes back when an order is cancelled", async ({ page, request }) => {
  await skipIntro(page);
  const bought = (await json(request, "checkout", gift())).body;
  expect((await view(request, bought)).data.giftCode).toBeUndefined();
  await approve(page, bought.url);
  await expect(page.getByRole("heading", { name: "Your gift is ready" })).toBeVisible();
  await expect(page.getByText("We couldn't email grace@example.com")).toBeVisible();
  const code = (await view(request, bought)).data.giftCode as string;
  expect((await json(request, "gift-balance", { code: code.toLowerCase() })).body.balance).toBe(50);

  const o = (await json(request, "checkout", order({ gift: code }))).body;
  const paid = await view(request, o);
  expect(paid.due).toBe(0);
  expect(paid.status).toBe("received");
  expect((await json(request, "gift-balance", { code })).body.balance).toBeCloseTo(50 - paid.total, 2);

  // Two orders at once can't both spend what's left.
  const left = 50 - paid.total;
  const both = await Promise.all([1, 2].map((n) => request.post("api/checkout/", { data: order({ gift: code, lines: [{ dishId: "margherita", optionIds: [], qty: 5 }] }), headers: { "x-forwarded-for": `10.2.0.${n}` } })));
  expect(both.filter((x) => x.status() === 200).length).toBe(1);
  expect((await json(request, "gift-balance", { code })).body.balance).toBe(0);
  expect(left).toBeGreaterThan(0);

  await json(request, "cancel", o);
  expect((await json(request, "gift-balance", { code })).body.balance).toBeCloseTo(paid.total, 2);
});

test("event seats run out", async ({ page, request }) => {
  await skipIntro(page);
  await page.goto("events/#pizza-masterclass");
  const card = page.locator("#pizza-masterclass");
  await card.getByRole("button", { name: "Book seats" }).click();
  await page.locator("#t-name").fill("Katherine Johnson");
  await page.locator("#t-email").fill("katherine@example.com");
  await page.getByRole("dialog").getByRole("radio", { name: /Nagad/ }).check();
  await page.getByRole("dialog").getByRole("button", { name: /^Pay \$/ }).click();
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page.getByRole("heading", { name: "You're in" })).toBeVisible();
  const date = await page.evaluate(() => new URL(location.href).searchParams.get("code"));
  expect(date).toMatch(/^EVT-/);
  const booked = await view(request, { code: date!, key: new URL(page.url()).searchParams.get("key")! });
  const more = ticket({ event: "pizza-masterclass", date: booked.data.date, qty: 6 });
  expect((await json(request, "checkout", more)).status).toBe(200);
  const over = await json(request, "checkout", more);
  expect(over.status).toBe(422);
  expect(over.body.error).toContain("aren't enough seats left");
});

test("the owner changes the menu, hours and details, and the site follows", async ({ page, request }) => {
  await skipIntro(page);
  await signIn(page);
  await page.goto("admin/catalog/dish/polpo/");
  await page.getByLabel("Price ($)", { exact: true }).fill("41");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();

  const shut = dayOn(2, 21);
  await page.goto("admin/settings/");
  await page.getByLabel(/^Extra closed days/).fill(shut);
  await page.getByLabel(/^Address/).fill("9 Real Street\nRiverside\nDhaka");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  expect((await json(request, "checkout", table({ date: shut }))).status).toBe(422);

  await page.goto("menu/");
  await page.getByRole("tab", { name: "Dinner" }).or(page.getByRole("button", { name: "Dinner", exact: true })).first().click();
  await expect(page.getByText("$41").or(page.getByText("41", { exact: true })).first()).toBeVisible();
  await page.goto("visit/");
  await expect(page.getByText("9 Real Street, Riverside, Dhaka").first()).toBeVisible();

  await page.goto("admin/catalog/hours/3/");
  await page.locator("textarea").first().fill("supper | 17:30 | 22:00");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("should be brunch, lunch or dinner")).toBeVisible();
});

test("messages, waitlist, newsletter, reviews and policies", async ({ page, request }) => {
  await skipIntro(page);
  for (const p of ["privacy", "terms", "refunds"]) {
    await page.goto(`${p}/`);
    await expect(page.getByText("Draft: this page")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("{{");
  }
  await page.locator("#newsletter").fill("reader@example.com");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("You're on the list")).toBeVisible();

  await page.goto("events/#enquire");
  await page.locator("#e-name").fill("Bo Diddley");
  await page.locator("#e-email").fill("bo@example.com");
  await page.locator("#e-date").fill(dayOn(6, 30));
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Grazie, Bo.")).toBeVisible();

  await expect(page.getByText("Kind words")).toHaveCount(0);
  for (const n of [1, 2, 3]) expect((await json(request, "reviews", { author: `Guest ${n}`, rating: 5, title: "Lovely evening", body: "The pasta was worth the trip across town." })).status).toBe(200);
  await signIn(page);
  await page.goto("admin/messages/");
  await expect(page.getByText("bo@example.com").first()).toBeVisible();
  await page.goto("admin/reviews/");
  for (let left = 3; left > 0; left--) {
    await expect(page.getByRole("button", { name: "Publish" })).toHaveCount(left);
    await page.getByRole("button", { name: "Publish" }).first().click();
  }
  await expect(page.getByRole("button", { name: "Publish" })).toHaveCount(0);
  await page.goto("");
  await expect(page.getByText("The pasta was worth the trip").first()).toBeAttached();
});

test("admin is closed to visitors", async ({ request }) => {
  for (const path of ["admin/", "admin/records/table/", "admin/settings/", "admin/catalog/giftcard/"]) expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(307);
  expect((await request.get("api/admin/export/")).status()).toBe(401);
  // Issued gift cards must never reach the browser with the menu.
  expect(await (await request.get("")).text()).not.toContain("giftcard");
});
