# Lanterne — lighting store

A complete online store for a fictional lighting brand. It has a 3D product configurator, a filterable catalogue, product pages, a persistent cart, a three-step checkout, order tracking and an admin area for the owner. It is built as a portfolio piece to show what a modern, animated storefront looks like end to end.

**Live website:** [lanterne-lamps.vercel.app](https://lanterne-lamps.vercel.app) (payments are in test mode)

![Lanterne homepage hero with the 3D pendant configurator](docs/hero.jpg)

## What's inside

| Area | Features |
| --- | --- |
| **Intro** | First-visit landing animation: a brass pendant drops in and swings, its bulb flickers on while a counter warms to 2,700 K, the wordmark lights up from the centre, then a curtain lifts and the hero animates in. Plays once per session, skips for reduced motion and deep links, and decides before first paint so there's no flash |
| **Home** | Three.js pendant you can drag, re-finish and switch on/off · new arrivals hung on a "clothes line" that sways with scroll speed · room explorer · day/night "see it lit" slider · pinned horizontal process story · cursor image trail · reviews wall · FAQ |
| **Shop** | Dual-handle price range slider with a live price histogram, editable min/max and presets · filters for category, room, finish, in stock and on sale · search · animated sort menu · live counts per filter · removable filter chips · URL-synced state, so filtered views can be shared · mobile filter sheet |
| **Rooms** | A page per room, each with its own palette, time of day and colour temperature (evening living room, candlelit dining, slow-morning bedroom, focused workspace, night-time hallway, sunrise kitchen). The photo starts at dusk and its lamps flicker on, with a lights switch to replay it · shop-the-look hotspots · a three-layer lighting recipe · room tips · the room's products · a walk to the next room. The Rooms index lights each room up on hover |
| **About** | Brand story, animated stats, values, designers with their pieces, milestones timeline |
| **Contact** | Validated contact form with topic chips and a conditional order-number field · contact cards · studio hours and address · FAQ |
| **Product** | Photo gallery with hover zoom, plus an interactive 3D view for spun shades · finish picker · quantity · stock and low-stock states · delivery estimate · sold-out "notify me" · spec accordion · ratings breakdown and a write-a-review form · related products · sticky mobile add-to-bag · JSON-LD product data for SEO |
| **Cart** | Slide-over bag and full cart page · free-shipping progress · upsells · discount codes (`LANTERNE10`, `GLOW20`, `FREESHIP`) · animated totals |
| **Checkout** | Contact → delivery → payment steps · field validation · three shipping methods · card, PayPal, SSLCommerz, bKash and Nagad in sandbox mode · stock and prices checked on the server · order confirmation |
| **Account** | Wishlist, and orders found by reference and email |
| **Admin** | Orders, stock, products and prices, discount codes, reviews, messages, newsletter, emails, business details, policies |
| **Everywhere** | ⌘K / `/` product search · toasts · smooth scrolling · reduced-motion support · keyboard and screen-reader friendly controls · custom 404 |

## Stack

- **Next.js 16** (App Router, server-rendered) and **TypeScript**
- **Tailwind CSS v4** for styling with design tokens
- **Motion** for UI animation, **Lenis** for smooth scroll
- **Three.js** via **React Three Fiber** and **drei** for the 3D lamps. Each shade is a 2D profile spun on a `LatheGeometry`, the same way real metal shades are spun.
- **Zustand** for the cart and wishlist, persisted to `localStorage`
- **libSQL** (a SQLite file, or hosted) for bookings, orders, content and settings, **Nodemailer** for email
- **GitHub Actions** lints, type-checks, builds and tests this folder whenever it changes

## Where the components come from

| Library | How it's used |
| --- | --- |
| [Unlumen UI](https://ui.unlumen.com) | Installed from its shadcn registry into `src/components/unlumen-ui`: **Tilt** (product cards), **Hover Expand** (shop by room), **Side by Side Slide** (see it lit), **Motion FAQs Accordion**, **Animate Digits** (bag count and totals), **Apple Switch** (light toggle and filters), **Cursor Image Trail** (lookbook). Small local changes are marked `Lanterne:` in the code. |
| [ThreeUI](https://threeui.com/browse) | Reference for the WebGL product hero. The lamp scene in `src/components/three` is original code. |
| [Scrolltide](https://www.scrolltide.co/) | Reference for the "clothes line" card row and the giant footer wordmark. Both are original implementations. |
| [Animmaster Lib](https://animmasterlib.dev/) | Reference for the pinned horizontal scroll and masked text reveals. Both are original implementations. |
| [GetLayers](https://www.getlayers.ai/) | Reference for the dark, cinematic hero direction. |

## Run it locally

```bash
cd lamp-store-lanterne
npm install
npm run dev                          # http://localhost:3000
npm run admin -- you@example.com     # creates your sign-in for /admin, asks for a password
npm run build && npm run start       # the production site
npm run test:e2e                    # Playwright + axe tests against the build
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

On phones and low-end devices, room pages wait at dusk until the visitor taps to switch the lights on; on desktop the lights come on by themselves and the Rooms index lights up on hover.

## Project structure

```
src/
  app/                 routes: home, shop, shop/[slug], rooms, rooms/[room], cart, checkout, wishlist, account, about, contact
  components/
    home/              homepage sections
    shop/              catalogue filters and grid
    product/           product card and product page
    cart/ checkout/    order summary, checkout flow, confirmation
    site/              header, footer, cart drawer, search, toasts, providers
    three/             React Three Fiber lamp scene and lazy viewer
    unlumen-ui/        components from the Unlumen UI registry
    admin/ shared/     owner's screens, payment picker
  lib/                 catalogue data, stores, pricing, image loader
  server/              database, records, payments, email, settings, policies
```

## Notes

- The brand, its people and its products are made up. No real payment is taken.
- Product photos come from [Unsplash](https://unsplash.com) and load through a custom `next/image` loader that requests right-sized images from Unsplash's CDN.

---

Designed and built by [MD Farhan](https://github.com/FarhanKO).
