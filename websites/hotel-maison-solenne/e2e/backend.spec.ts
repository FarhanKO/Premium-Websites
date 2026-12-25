import type { APIRequestContext, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { admin } from "./setup";

/** Every caller gets its own address, so the limit on repeated tries stays out of the way. */
let visitor = 0;
const json = async (request: APIRequestContext, path: string, data: unknown) => {
  const res = await request.post(`api/${path}/`, { data, headers: { "x-forwarded-for": `10.${process.pid % 250}.${Math.floor(++visitor / 250)}.${visitor % 250}` } });
  return { status: res.status(), body: await res.json() };
};
const view = async (request: APIRequestContext, ref: { code: string; key: string }) => (await json(request, "orders", { refs: [{ code: ref.code, key: ref.key }] })).body.records[0];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ahead = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};
const today = new Date();
/** A day in the next April that's at least a month away: normal rates, and always open. */
const april = (day: number) => `${today.getMonth() < 2 ? today.getFullYear() : today.getFullYear() + 1}-04-${String(day).padStart(2, "0")}`;
/** The first open day from `from` days ahead (the house rests from 5 January to 12 February). */
function openDay(from: number, nights = 1) {
  for (let n = from; ; n++) {
    const keys = Array.from({ length: nights }, (_, i) => iso(ahead(n + i)).slice(5));
    if (keys.every((k) => k < "01-05" || k > "02-12")) return n;
  }
}
const longDate = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const who = { name: "Ada Lovelace", email: "ada@example.com", phone: "555 010 0100" };
const stay = (over = {}) => ({ kind: "stay", ...who, checkIn: april(5), checkOut: april(8), adults: 2, children: 0, room: "chambre-jardin", plan: "flexible", extras: [], terms: true, pay: "hotel", provider: "card", ...over });
const table = (over = {}) => ({ kind: "table", ...who, venue: "bar", party: 2, date: iso(ahead(openDay(3))), time: "19:00", ...over });
const spa = (over = {}) => ({ kind: "spa", ...who, treatment: "deep", date: iso(ahead(openDay(3))), time: "11:00", ...over });

async function signIn(page: Page) {
  await page.goto("admin/");
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Password").fill(admin.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}
async function guestDetails(page: Page, first: string) {
  await page.locator("#g-first").fill(first);
  await page.locator("#g-last").fill("Curie");
  await page.locator("#g-email").fill("guest@example.com");
  await page.locator("#g-phone").fill("555 010 0111");
  await page.locator("main form button[type=submit]").click();
  await expect(page.getByRole("heading", { name: "Check and confirm" })).toBeVisible();
}

test("bad bookings are refused with a readable message", async ({ request }) => {
  const bad = [
    stay({ checkIn: "2020-01-01", checkOut: "2020-01-03" }), stay({ checkOut: april(5) }), stay({ checkIn: "2027-02-30" }), stay({ checkOut: "2090-01-01", checkIn: "2089-12-30" }), stay({ adults: 0 }), stay({ adults: 3 }), stay({ adults: 1.5 }),
    stay({ room: "attic" }), stay({ plan: "free" }), stay({ plan: "solenne", checkOut: april(6) }), stay({ extras: ["unicorn"] }), stay({ total: 1 }), stay({ terms: false }), stay({ email: "nope" }), stay({ phone: "" }), stay({ name: "" }),
    stay({ pay: "online", provider: "cash" }), stay({ checkIn: april(5).replace("-04-", "-01-").replace("-05", "-10"), checkOut: april(5).replace("-04-", "-01-").replace("-05", "-12") }), stay({ checkIn: april(5).replace("-04-", "-07-"), checkOut: april(6).replace("-04-", "-07-") }),
    table({ venue: "roof" }), table({ party: 7 }), table({ time: "04:00" }), table({ time: "19:07" }), table({ date: iso(ahead(200)) }), table({ date: "2020-01-01" }),
    spa({ treatment: "x" }), spa({ time: "23:00" }), spa({ date: "2020-01-01" }), spa({ phone: "1" }),
  ];
  const messages = new Set<string>();
  for (const b of bad) {
    const { status, body } = await json(request, "checkout", b);
    expect(status, JSON.stringify(b)).toBe(422);
    expect(body.error.length).toBeGreaterThan(8);
    messages.add(body.error);
  }
  // Each one is turned away for its own reason, not for the same early check.
  expect(messages.size).toBeGreaterThan(18);
});

test("the server works out the price, and a non-refundable rate is always paid online", async ({ request }) => {
  const booked = (await json(request, "checkout", stay({ plan: "advance", extras: ["car", "pillow", "dinner"] }))).body;
  expect(booked.url).toContain("/pay/");
  const r = await view(request, booked);
  // Three nights at 85%, the car once, pillows per night, dinner per guest, tax per adult and night.
  const extras = 190 + 45 * 3 + 290 * 2;
  expect(r.data.roomTotal).toBeGreaterThanOrEqual(Math.round(890 * 3 * 0.85));
  expect(r.data.roomTotal).toBeLessThanOrEqual(Math.round(980 * 3 * 0.85));
  expect(r.data.cityTax).toBe(37.5);
  expect(r.total).toBeCloseTo(r.data.roomTotal + extras + 37.5, 2);
  expect(r.due).toBe(r.total);
  expect(await view(request, { code: booked.code, key: "wrong" })).toBeUndefined();
});

test("the last room can't be sold twice, and cancelling frees it", async ({ page, request }) => {
  // There is one Suite Solenne.
  const suite = stay({ room: "suite-solenne", checkIn: april(12), checkOut: april(15) });
  const tries = await Promise.all([1, 2, 3, 4].map(() => json(request, "checkout", suite)));
  const won = tries.filter((t) => t.status === 200);
  expect(won).toHaveLength(1);
  // An overlapping stay is refused; one that starts on the departure day is fine.
  expect((await json(request, "checkout", { ...suite, checkIn: april(14), checkOut: april(16) })).status).toBe(422);
  expect((await json(request, "checkout", { ...suite, checkIn: april(15), checkOut: april(16) })).status).toBe(200);
  await page.goto(`book/?in=${april(12)}&out=${april(15)}&adults=2&children=0`);
  await expect(page.getByRole("button", { name: "Select Garden Room, " }).first()).toBeVisible();
  await expect(page.getByText("Fully booked on these dates")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Select Suite Solenne/ })).toHaveCount(0);
  const cancelled = (await json(request, "cancel", won[0].body)).body.record;
  expect(cancelled.status).toBe("cancelled");
  expect(cancelled.data.cancelFee).toBe(0);
  expect((await json(request, "checkout", suite)).status).toBe(200);
});

test("book a stay to pay at the hotel, add an extra, then cancel it", async ({ page }) => {
  await page.goto(`book/?in=${april(19)}&out=${april(21)}&adults=2&children=1`);
  await page.getByRole("button", { name: "Select Sea View Room, " }).first().click();
  await page.getByRole("button", { name: /^Continue/ }).click();
  await guestDetails(page, "Marie");
  await page.getByRole("radio", { name: /At the hotel/ }).check();
  await page.getByRole("button", { name: "Confirm reservation" }).click();
  await expect(page.getByText(/accept/i).filter({ has: page.locator("xpath=self::p") }).first()).toBeVisible();
  await page.getByRole("checkbox", { name: /terms of stay/ }).check();
  await page.getByRole("button", { name: "Confirm reservation" }).click();
  await expect(page.getByRole("heading", { name: "We look forward to welcoming you, Marie" })).toBeVisible();
  // No mail server in tests, so the page must not claim an email was sent.
  await expect(page.getByText("We've sent the details")).toHaveCount(0);
  await expect(page.getByText("At the hotel", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Add Champagne & peonies" }).click();
  await expect(page.getByRole("button", { name: "Remove Champagne & peonies" })).toBeVisible();
  await page.locator("#r-requests").fill("A quiet room, please");
  await page.getByRole("button", { name: "Save notes" }).click();
  await expect(page.getByText("The concierge has your arrival time and requests.")).toBeVisible();
  await page.reload();
  await expect(page.locator("#r-requests")).toHaveValue("A quiet room, please");
  await expect(page.getByText("€260").first()).toBeVisible();

  const code = new URL(page.url()).searchParams.get("code")!;
  await page.getByRole("link", { name: "All my bookings" }).click();
  await expect(page.getByRole("link", { name: new RegExp(code) })).toBeVisible();
  await page.evaluate(() => localStorage.clear());
  await page.goto("reservation/");
  await page.locator("#m-code").fill(code.toLowerCase());
  await page.locator("#m-email").fill("guest@example.com");
  await page.getByRole("button", { name: "Find my booking" }).click();
  await page.getByRole("button", { name: "Cancel this stay" }).click();
  await expect(page.getByText("there's nothing to pay")).toBeVisible();
  await page.getByRole("button", { name: "Yes, cancel" }).click();
  await expect(page.getByRole("heading", { name: "This booking is cancelled" })).toBeVisible();
});

test("a declined payment can be tried again, and a non-refundable stay costs the full price to cancel", async ({ page, request }) => {
  await page.goto(`book/?in=${april(19)}&out=${april(21)}&adults=2&children=0`);
  await page.getByRole("button", { name: /^Select Garden Room, .*(advance|purchase)/i }).click();
  await page.getByRole("button", { name: /^Continue/ }).click();
  await guestDetails(page, "Pierre");
  await expect(page.getByRole("radio", { name: /At the hotel/ })).toHaveCount(0);
  await page.getByRole("radio", { name: /bKash/ }).check();
  await page.getByRole("checkbox", { name: /terms of stay/ }).check();
  await page.getByRole("button", { name: /^Pay €/ }).click();
  await expect(page.getByText("Test payment")).toBeVisible();
  await page.getByRole("button", { name: /Decline/ }).click();
  await expect(page.getByRole("heading", { name: "The payment didn't go through" })).toBeVisible();
  await page.getByRole("radio", { name: /bKash/ }).check();
  await page.getByRole("button", { name: "Pay now" }).click();
  await page.getByRole("button", { name: "Approve payment" }).click();
  await expect(page.getByRole("heading", { name: "We look forward to welcoming you, Pierre" })).toBeVisible();
  await expect(page.getByText(/Paid · bKash · .*test payment/)).toBeVisible();

  const q = new URL(page.url()).searchParams;
  const ref = { code: q.get("code")!, key: q.get("key")! };
  const paid = await view(request, ref);
  // An extra added afterwards was never charged, so it isn't part of the fee.
  const more = (await json(request, "stay", { ...ref, add: "flowers" })).body.record;
  expect(more.total).toBeCloseTo(paid.total + 260, 2);
  expect(more.due).toBe(paid.due);
  const gone = (await json(request, "cancel", ref)).body.record;
  expect(gone.data.cancelFee).toBeCloseTo(paid.total, 2);
});

test("cancelling a flexible stay late costs the first night", async ({ request }) => {
  const from = openDay(3, 2);
  test.skip(from > 13, "the house is closed for the next two weeks");
  const ref = (await json(request, "checkout", stay({ checkIn: iso(ahead(from)), checkOut: iso(ahead(from + 2)) }))).body;
  const r = await view(request, ref);
  const gone = (await json(request, "cancel", ref)).body.record;
  expect(gone.data.cancelFee).toBeCloseTo(r.data.roomTotal / 2, 2);
});

for (const [i, provider] of ["card", "paypal", "sslcommerz", "bkash", "nagad"].entries())
  test(`a stay can be paid with ${provider}`, async ({ page, request }) => {
    const booked = (await json(request, "checkout", stay({ pay: "online", provider, checkIn: april(22 + i), checkOut: april(23 + i) }))).body;
    expect((await view(request, booked)).status).toBe("awaiting payment");
    await page.goto(booked.url);
    await page.getByRole("button", { name: "Approve payment" }).click();
    await expect(page.getByRole("heading", { name: "We look forward to welcoming you, Ada" })).toBeVisible();
    const r = await view(request, booked);
    expect([r.status, r.paymentStatus]).toEqual(["confirmed", "paid"]);
  });

test("reserve a table, and seats run out", async ({ page, request }) => {
  const day = iso(ahead(openDay(5)));
  await page.goto("dining/#reserve");
  await page.locator("#t-venue").selectOption("bar");
  await page.getByRole("radio", { name: longDate(day) }).click();
  await page.getByRole("radio", { name: /^20:00/ }).click();
  await page.locator("#t-name").fill("Rosa Parks");
  await page.locator("#t-email").fill("rosa@example.com");
  await page.getByRole("button", { name: "Book the table" }).click();
  await expect(page.getByText("A number we can reach you on.")).toBeVisible();
  await page.locator("#t-phone").fill("555 010 0122");
  await page.getByRole("button", { name: "Book the table" }).click();
  await expect(page.getByRole("heading", { name: "We look forward to welcoming you, Rosa" })).toBeVisible();
  await expect(page.getByText(/at 20:00/)).toBeVisible();

  // The bar seats 24 and two are taken: three more tables of six fit, a fourth doesn't.
  const six = table({ date: day, time: "20:00", party: 6 });
  const tries = await Promise.all([1, 2, 3, 4].map(() => json(request, "checkout", six)));
  expect(tries.filter((t) => t.status === 200)).toHaveLength(3);
  // Tables last two hours.
  expect((await json(request, "checkout", { ...six, time: "21:30" })).status).toBe(422);
  expect((await json(request, "checkout", { ...six, time: "22:00" })).status).toBe(200);

  await page.getByRole("button", { name: "Cancel this booking" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();
  await expect(page.getByRole("heading", { name: "This booking is cancelled" })).toBeVisible();
});

test("book a treatment, and rooms run out", async ({ page, request }) => {
  const day = iso(ahead(openDay(6)));
  await page.goto("spa/#book");
  await page.locator("#s-treat").selectOption("duo");
  await page.getByRole("radio", { name: longDate(day) }).click();
  await page.getByRole("radio", { name: /^15:00/ }).click();
  await page.locator("#s-name").fill("Grace Hopper");
  await page.locator("#s-email").fill("grace@example.com");
  await page.locator("#s-phone").fill("555 010 0133");
  await page.getByRole("button", { name: "Book for two" }).click();
  await expect(page.getByRole("heading", { name: "We look forward to welcoming you, Grace" })).toBeVisible();
  await expect(page.getByText("€620")).toBeVisible();
  // Seven treatment rooms, one taken.
  const tries = await Promise.all(Array.from({ length: 8 }, () => json(request, "checkout", spa({ date: day, time: "15:00" }))));
  expect(tries.filter((t) => t.status === 200)).toHaveLength(6);
});

test("the owner changes rates, stock and details, and the site follows", async ({ page, request }) => {
  await signIn(page);
  await page.goto("admin/catalog/room/pavillon-des-falaises/");
  await page.getByLabel("Rate per night (€)").fill("4310");
  await page.getByLabel("How many you have").fill("0");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  expect((await json(request, "checkout", stay({ room: "pavillon-des-falaises" }))).status).toBe(422);
  await page.goto("rooms/pavillon-des-falaises/");
  await expect(page.getByText("4,310").first()).toBeVisible();

  // Tick boxes keep their choices when something else on the form is saved.
  await page.goto("admin/catalog/venue/belvedere/");
  await expect(page.getByRole("checkbox", { name: "Monday" })).toBeChecked();
  await page.getByRole("checkbox", { name: "Wednesday" }).check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Tuesday" })).toBeChecked();
  let n = openDay(7);
  while (ahead(n).getDay() !== 3 || openDay(n) !== n) n++;
  expect((await json(request, "checkout", table({ venue: "belvedere", date: iso(ahead(n)), time: "19:30" }))).status).toBe(422);

  const shut = april(28);
  await page.goto("admin/settings/");
  await page.getByLabel("Extra closed days").fill("next Tuesday");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/one date/)).toBeVisible();
  await page.getByLabel("Extra closed days").fill(shut);
  await page.getByLabel(/^Address/).fill("9 Real Street\nRiverside\nDhaka");
  await page.getByLabel(/^Place/).fill("Riverside");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. It's live")).toBeVisible();
  expect((await json(request, "checkout", stay({ checkIn: april(27), checkOut: april(29) }))).status).toBe(422);
  await page.goto("contact/");
  await expect(page.getByText("9 Real Street, Riverside, Dhaka").first()).toBeVisible();
  // The drawn map shows the sample coast, so it makes way for a map link.
  await expect(page.getByRole("link", { name: /Open in Google Maps/ })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Chemin des Falaises");
});

test("the owner sees bookings, and a guest who has stayed can leave a review", async ({ page, request }) => {
  const ref = (await json(request, "checkout", stay({ checkIn: april(1), checkOut: april(3), requests: "Feather-free pillows" }))).body;
  await signIn(page);
  await page.getByRole("link", { name: "Stays", exact: true }).click();
  await page.getByRole("link", { name: ref.code }).click();
  await expect(page.getByText("Feather-free pillows").first()).toBeVisible();
  await page.getByLabel("Status").selectOption("completed");
  await page.getByRole("button", { name: /^Save/ }).first().click();
  await expect(page.getByText("Now marked as completed.")).toBeVisible();
  await page.goto(`reservation/?code=${ref.code}&key=${ref.key}`);
  await page.locator("#rv-title").fill("Worth the journey");
  await page.locator("#rv-body").fill("The breakfast terrace alone was worth it.");
  await page.getByRole("button", { name: "Send review" }).click();
  await expect(page.getByText("We read every review")).toBeVisible();
  await page.goto("admin/reviews/");
  await page.getByRole("button", { name: "Publish" }).first().click();
  await expect(page.getByRole("button", { name: "Publish" })).toHaveCount(0);
  await page.goto("");
  await expect(page.getByText("The breakfast terrace alone was worth it.")).toBeAttached();
});

test("messages, experiences, newsletter and policies", async ({ page }) => {
  for (const p of ["privacy", "terms", "refunds"]) {
    await page.goto(`${p}/`);
    await expect(page.getByText("Draft: this page")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("{{");
  }
  await page.locator("#newsletter").fill("reader@example.com");
  await page.locator("footer form button[type=submit]").click();
  await expect(page.getByText("You are on the list")).toBeVisible();

  await page.goto("contact/");
  await page.locator("#c-name").fill("Bo Diddley");
  await page.locator("#c-email").fill("bo@example.com");
  await page.locator("#c-message").fill("Do you have parking for a small van?");
  await page.getByRole("button", { name: "Send to the concierge" }).click();
  await expect(page.getByText("Thank you, Bo.")).toBeVisible();
  await expect(page.getByText("sent you a copy")).toHaveCount(0);

  await signIn(page);
  await page.goto("admin/messages/");
  await expect(page.getByText("Do you have parking for a small van?").first()).toBeVisible();
  await page.goto("admin/subscribers/");
  await expect(page.getByText("reader@example.com")).toBeVisible();
});

test("admin is closed to visitors", async ({ request }) => {
  for (const path of ["admin/", "admin/records/stay/", "admin/settings/", "admin/catalog/room/"]) expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(307);
  expect((await request.get("api/admin/export/")).status()).toBe(401);
});
