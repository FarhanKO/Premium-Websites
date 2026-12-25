# Fieldnotes — botanical skincare store

A complete online store for a fictional plant-based skincare brand. Customers can browse, build a three-step ritual, pay in test mode and follow their orders. The owner runs it all from a private admin area.

**Live website:** [fieldnotes-skincare.vercel.app](https://fieldnotes-skincare.vercel.app) (payments are in test mode)

![Fieldnotes homepage with an amber dropper bottle in soft light](docs/hero.jpg)

## What's inside

| Area | Features |
| --- | --- |
| **Home** | Editorial opening · the daily edit, filtered by range · the brand's note · the three ritual steps · questions and answers. A customer is only quoted once a real review has been published |
| **Shop** | Price range slider with a live histogram · filters for range, ritual step, scent, in stock and on sale · search · sorting · filtered views can be shared by link · filter sheet on phones |
| **Our rituals** | Pick one product each for cleanse, nourish and protect, see the running total, and add the whole ritual to the bag at once |
| **Product** | Photo gallery · scent and quantity · full ingredients, how to use it and good-to-know notes · delivery estimate · low-stock and sold-out states · reviews · related products |
| **Bag** | Slide-over bag and full page · free-shipping progress · discount codes (`GARDEN10`, `SLOW15`, `FREESHIP`) |
| **Checkout** | Information → delivery → payment · three delivery methods · card, PayPal, SSLCommerz, bKash and Nagad in sandbox mode · stock and prices checked on the server |
| **Account** | Wishlist, and orders found by reference and email |
| **Our story, Contact** | How things are made and what the brand holds to · validated contact form, opening hours and address |
| **Admin** | Orders, stock, products and prices, discount codes, reviews, messages, newsletter, emails, business details, policies |
| **Everywhere** | Product search with Ctrl K or `/` · keyboard and screen-reader support · reduced motion · made for phones down to 320 pixels wide |

## Design

Warm paper, deep forest green and a touch of clay. Headlines are set in Bodoni Moda, with one line in italics, and everything else in Manrope. Corners are square, and small botanical marks replace icons where a picture isn't needed.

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
cd skincare-store-fieldnotes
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

Selling real skincare also needs checked ingredient lists, safety assessments and labels that follow your country's cosmetics rules. The products and ingredients here are examples.

## Payments: sandbox only

The code only talks to the providers' **sandbox** addresses, so no real money can be taken. A method without keys uses the simulator, which is clearly marked as a test payment. PayPal is charged in the site's currency, the others in taka at the rate set in the admin.

The gateway code has only been run against the simulator so far. Try each method with your own sandbox keys before relying on it.

## Project structure

```
src/
  app/(site)/          home, shop, rituals, cart, checkout, wishlist, account, about, contact, policies
  app/admin/, app/api/  the owner's area and the server routes
  components/
    home/ shop/ product/ rituals/ cart/ checkout/ contact/
    site/              header, footer, bag, search
    ui/ shared/        buttons, headings, payment picker
  lib/                 starting products, browser state, helpers
  server/              database, records, payments, email, settings, policies
e2e/                   browser tests
```

## Notes

- The brand and its products are made up. No real payment is taken.
- Photos come from [Unsplash](https://unsplash.com) and load from Unsplash's servers.

---

Designed and built by [MD Farhan](https://github.com/FarhanKO).
