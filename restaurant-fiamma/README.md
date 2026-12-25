# Fiamma — restaurant website

A complete website for a fictional wood-fired Italian restaurant and wine bar. Guests can read the menu, book a table, order food for pickup or delivery and follow it live, buy tickets for classes and suppers, send gift cards, and manage it all in one place. The owner runs it from an admin area. It is a portfolio piece that shows what a modern, animated, light-themed restaurant site looks like end to end.

**Live website:** [fiamma-kitchen.vercel.app](https://fiamma-kitchen.vercel.app) (payments are in test mode)

![Fiamma homepage: red poster type on a linen tablecloth, with a plated pizza and a booking bar](docs/hero.jpg)

## What's inside

| Area | Features |
| --- | --- |
| **Intro** | A line-drawn wood-fired oven that heats up while the site really loads underneath: the fire grows and a thermometer climbs to 900°F as fonts, above-the-fold photos and the WebGL tablecloth finish · embers that dodge the cursor · wordmark letters that lift toward the pointer · click the oven to stoke the fire · "Step inside" grows a red disc out of the oven mouth, then the curtain lifts as the hero headline rises · plays once per visit, skippable with Esc, replayable from the footer, and skipped for reduced motion |
| **Home** | WebGL linen tablecloth that ripples under the cursor · poster headline with a plate set between the words · quick table search · count-up kitchen stats · "lean toward you" signature-dish cards · floating ingredients you can highlight · fanned deck of chef's specials · scroll-driven clock that walks through a day at the restaurant · chef story with an expanding image · private rooms that open on hover · published guest reviews · upcoming events · gift card teaser · hours and map |
| **Menu** | Dinner, lunch and weekend-brunch menus · opens on the service that's on right now · vegetarian, vegan, gluten-free, spicy and signature filters · search · sticky section index that follows your scroll · photo preview that follows the cursor · dish sheet with allergens, wine pairing and a note from the kitchen · glass/bottle wine prices · print-friendly layout |
| **Order online** | Takeaway menu with quick add · dish options (pasta size, steak doneness, pizza extras) and notes · live basket panel and slide-over bag · upsells |
| **Checkout** | Pickup or delivery by neighbourhood with minimum order · ASAP or a scheduled slot built from opening hours · tips · promo codes (`CIAO10`, `PIZZANIGHT`, `FREEDELIVERY`) · card, PayPal, SSLCommerz, bKash and Nagad in sandbox mode · pay at pickup · prices checked on the server |
| **Order tracking** | The stage the kitchen has set, from "received" to "collected", and a receipt that feeds out of a thermal printer |
| **Reservations** | Party size, a calendar showing open, filling-up, full and closed days, four seating areas with size limits, time slots by service with "1 left" warnings, waitlist, occasion and dietary notes · printed booking ticket · add-to-calendar (.ics) download · large groups routed to the events team |
| **Events** | Recurring pasta classes, pizza masterclasses, wine suppers and Sunday long tables with real upcoming dates and seats left · ticket checkout · five private rooms · group enquiry form |
| **Gift cards** | Amount or experience · four card designs · live 3D-tilt preview · scheduled delivery · gift codes · balance checker |
| **Visit** | Live open/closed status · hours with today highlighted · illustrated neighbourhood map · transport, parking and access notes · FAQ · contact form |
| **My bookings** | Reservations (cancel, add to calendar), orders (track, reorder), event tickets and gift cards, found by reference and email |
| **Admin** | Bookings, food orders, tickets, gift cards, menus, opening hours, areas, events, reviews, messages, newsletter, emails, business details, policies |
| **Everywhere** | Smooth scrolling · toasts · keyboard and screen-reader friendly controls · reduced-motion support · restaurant JSON-LD for search engines · a "86'd" 404 page |

## Stack

- **Next.js 16** (App Router, server-rendered) and **TypeScript**
- **Tailwind CSS v4** with design tokens for a warm, light palette (paper, tomato, basil, saffron)
- **Motion** for UI animation, **Lenis** for smooth scroll
- **Three.js** via **React Three Fiber** for the tablecloth: a subdivided plane bent by layered sine waves and a cursor ripple, with linen and tea-towel stripes drawn in a fragment shader
- **Zustand** for the bag, persisted to `localStorage`
- **libSQL** (a SQLite file, or hosted) for bookings, orders, content and settings, **Nodemailer** for email
- **GitHub Actions** lints, type-checks, builds and tests this folder whenever it changes

## Where the components come from

| Library | How it's used |
| --- | --- |
| [Unlumen UI](https://ui.unlumen.com) | Installed from its shadcn registry into `src/components/unlumen-ui`: **Tilt Card** and **Tilt** (signature dishes, gift card preview), **Tag** (dietary labels and filters), **Text Reveal** (kitchen manifesto), **Count Up** (stats), **Scroll Reveal Image** (chef section), **Hover Expand** (private rooms), **Highlight** (menu service tabs), **Glowing Badge** (open now), **Animate Digits** (bag count and totals), **Apple Switch** (newsletter opt-in), **Magnetic Button** (the intro's "Step inside"), **Motion FAQs Accordion**. Local changes are marked `Fiamma:` in the code. |
| [GetLayers](https://www.getlayers.ai/) | The **Brewns** hospitality layer inspired the drawn-then-filled intro, the thermal-printer receipts, the scroll-driven clock and the cards that lean toward the cursor. **Halden** set the light direction: warm paper, one strong red, condensed poster type and photos placed between words. All original implementations. |
| [ThreeUI](https://threeui.com/browse) | **Woven Cloth** was the reference for the WebGL tablecloth hero. The shader in `src/components/three` is original code. |
| [Scrolltide](https://www.scrolltide.co/) | **Fan Deck** for the chef's specials and **Scroll Index** for the sticky menu index. Original implementations. |
| [Animmaster Lib](https://animmasterlib.dev/) | Reference for the masked line-by-line headline reveal, the SVG line drawing of the oven and the page transition. Original implementations. |

## Run it locally

```bash
cd restaurant-fiamma
npm install
npm run dev                          # http://localhost:3000
npm run admin -- you@example.com     # creates your sign-in for /admin, asks for a password
npm run build && npm run start       # the production site
npm run test                        # Playwright + axe tests against the build
```

It works without any setup: the database is a file in `data/`, payments use a built-in simulator and emails are kept in the admin instead of being sent. Set `PW_CHANNEL=msedge` (or `chrome`) to run the tests in an installed browser.

## Going online

The site needs a **Node.js server**. It can't run on GitHub Pages or other static hosting, because bookings, orders and prices live in a database.

1. Copy `.env.example` to `.env.local` (or set the same names in your host's settings) and fill in `SITE_URL`.
2. Give it a database that lasts: either keep the `data/` folder on a disk that survives restarts and back it up, or connect a hosted libSQL (Turso) database, as on Vercel. Uploaded photos are kept in the database. See [Deployment](../technical-docs/deployment.md).
3. Add `SMTP_URL` and `MAIL_FROM` so confirmations are really sent.
4. Run `npm run admin -- you@example.com` on the server, sign in at `/admin` and follow the list on the Overview page: replace the sample details, then read and save each policy.

## Payments: sandbox only

Card (through SSLCommerz), PayPal, SSLCommerz, bKash and Nagad. The code only talks to the providers' **sandbox** addresses, so no real money can be taken. A method without keys uses the simulator, which is clearly marked as a test payment. PayPal is charged in the site's currency; the others in taka at the rate set in the admin.

The gateway code has only been run against the simulator so far. Try each method with your own sandbox keys before relying on it. Taking real payments needs live accounts, live addresses in `src/server/payments` and another round of testing.

## Admin

`/admin` has every booking or order, messages, newsletter sign-ups, reviews waiting for approval, sent and unsent emails, prices and content, business details and the policy pages. The policies are starting drafts, not legal advice: have them checked for your country.

## Project structure

```
src/
  app/                 routes: home, menu, order, checkout, track, reserve, events, gift-cards, visit, account
  components/
    home/              homepage sections
    menu/ order/       menu reader and ordering grid
    checkout/          checkout flow and order tracker
    reserve/           booking flow and availability calendar
    events/ gift/      tickets, private rooms, enquiries, gift cards
    visit/             hours, map, FAQ, contact
    intro/             oven intro: line art, fire canvas, loading gate and transition
    site/              header, footer, bag, dish sheet, providers
    three/             React Three Fiber tablecloth
    ui/                buttons, form fields, sheets, receipt printer
    unlumen-ui/        components from the Unlumen UI registry
    admin/ shared/     owner's screens, payment picker
  lib/                 menu, hours, availability, events, stores, calendar files
  server/              database, records, payments, email, settings, policies
```

## Notes

- Fiamma, its address and its staff are made up. No real payment is taken.
- Free tables and event seats come from the bookings in the database. Times follow the time zone set in the admin.
- Food photos come from [Unsplash](https://unsplash.com) and load through a custom `next/image` loader that requests right-sized images from Unsplash's CDN.

---

Designed and built by [MD Farhan](https://github.com/FarhanKO).
