# Mirelune — leather handbag store

A complete online store for a fictional leather goods brand. Customers can browse complete looks, choose a colour or size, pay in test mode and follow their orders. The owner runs it all from a private admin area.

**Live website:** [mirelune-store.vercel.app](https://mirelune-store.vercel.app) (payments are in test mode)

![Mirelune homepage with a woman in a cream coat carrying a burgundy handbag](docs/hero.jpg)

## What's inside

| Area | Features |
| --- | --- |
| **Home** | Short opening with the logo, once per visit · full-screen photos with a pause button · featured pieces · how things are made · lookbook. Customers are only quoted once a real review has been published |
| **Collections** | Price range slider with a live histogram · filters for range, occasion, colour, size, in stock and on sale · search · sorting · filtered views can be shared by link · filter sheet on phones |
| **Lookbook** | Four complete looks, each with the pieces to buy |
| **Product** | Photo gallery · colour, or a size that has to be chosen · measurements and what a bag holds, materials and care · delivery estimate · low-stock and sold-out states · reviews · "Complete the look" |
| **Bag** | Slide-over bag and full page · free-shipping progress · discount codes (`MIRELUNE20`, `SMALLBATCH`, `FREESHIP`) |
| **Checkout** | Information → delivery → payment · delivery methods for Bangladesh and for other countries · card, PayPal, SSLCommerz, bKash and Nagad in sandbox mode · stock and prices checked on the server |
| **Orders** | Wishlist, and orders found by reference and email, with free cancelling until they ship |
| **Our story, Insight, Services** | The brand's idea, materials and design, and what customers can ask for |
| **Help** | FAQ, shipping, returns and a contact form. Prices and times in the answers come from the shop's own settings |
| **Admin** | Orders, stock, products and prices, discount codes, reviews, messages, newsletter, emails, business details, policies |
| **Everywhere** | Product search with Ctrl K or `/` · keyboard and screen-reader support · reduced motion · made for phones down to 320 pixels wide |

## Design

Ivory paper, deep burgundy and rose beige, taken from the logo. Headlines are set in Cinzel and everything else in Lato. The header is clear over the first photo, turns solid as you scroll, and steps aside while you read.

## Stack

- **Next.js 16**, **React 19** and **TypeScript**
- **Tailwind CSS v4** with design tokens in `src/app/globals.css`
- **Motion** for interface animation, **Lenis** for smooth scrolling
- **Zustand** for the bag and wishlist, kept in the browser
- **libSQL** (a SQLite file, or hosted) for products, orders and settings, **Nodemailer** for email
- **Playwright** and **axe** for tests, run by **GitHub Actions** whenever this folder changes

The question accordion, animated digits and switch come from [Unlumen UI](https://ui.unlumen.com) and live in `src/components/unlumen-ui`.

## Run it locally

You need Node.js 20.12 or newer.

```bash
cd handbag-store-mirelune
npm install
npm run dev                          # http://localhost:3000
npm run admin -- you@example.com     # creates your sign-in for /admin, asks for a password
npm run build && npm run start       # the production site
npm run test:e2e                     # browser tests, after a build
```

It works without any setup: the database is a file in `data/`, payments use a built-in simulator, and emails are kept in the admin instead of being sent. Set `PW_CHANNEL=msedge` (or `chrome`) to run the tests in an installed browser.

## Going online

The site needs a **Node.js server**. It can't run on GitHub Pages or other static hosting, because orders and prices live in a database.

1. Copy `.env.example` to `.env.local` (or set the same names in your host's settings) and fill in `SITE_URL`.
2. Give it a database that lasts: either keep the `data/` folder on a disk that survives restarts and back it up, or connect a hosted libSQL (Turso) database, as on Vercel. Uploaded photos are kept in the database. See [Deployment](../technical-docs/deployment.md).
3. Add `SMTP_URL` and `MAIL_FROM` so confirmations are really sent.
4. Run `npm run admin -- you@example.com` on the server, sign in at `/admin` and follow the list on the Overview page.

The products, materials and measurements are examples. Replace the photos and texts with your own before selling anything.

## Payments: sandbox only

The code only talks to the providers' **sandbox** addresses, so no real money can be taken. A method without keys uses the simulator, which is clearly marked as a test payment. PayPal is charged in the site's currency, the others in taka at the rate set in the admin.

The gateway code has only been run against the simulator so far. Try each method with your own sandbox keys before relying on it.

## Project structure

```
src/
  app/(site)/          home, shop, lookbook, our-story, insight, services, faq, shipping, contact, cart, checkout, wishlist, account, policies
  app/admin/, app/api/  the owner's area and the server routes
  components/
    home/ shop/ product/ story/ cart/ checkout/ contact/
    site/              header, footer, bag, search
    ui/ shared/        buttons, headings, payment picker
  lib/                 starting products, browser state, helpers
  server/              database, records, payments, email, settings, policies
e2e/                   browser tests
```

## Notes

- The brand and its products are made up. No real payment is taken.
- Most photos come from [Unsplash](https://unsplash.com) and load from Unsplash's servers. The logo and the pictures in `public/images` are Mirelune's own.

---

Designed and built by [MD Farhan](https://github.com/FarhanKO).
