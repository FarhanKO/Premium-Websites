# Premium Websites

Five complete websites: a hotel, a restaurant and three online stores. Each one has its own design, and each one works from end to end. Visitors can book, order and pay in test mode, and the owner runs everything from a private admin area.

The businesses are fictional. The bookings, stock, payments flow and admin are real, working software.

## The websites

| | |
| --- | --- |
| [![Maison Solenne homepage](hotel-maison-solenne/docs/hero.jpg)](hotel-maison-solenne) | **[Hotel: Maison Solenne](hotel-maison-solenne)**<br>A five-star palace hotel on the French Riviera. Room booking with live availability and three rates, table and spa reservations, and a scroll-driven arrival on film.<br>**Live:** [solenne-hotel.vercel.app](https://solenne-hotel.vercel.app) |
| [![Fiamma homepage](restaurant-fiamma/docs/hero.jpg)](restaurant-fiamma) | **[Restaurant: Fiamma](restaurant-fiamma)**<br>A wood-fired Italian restaurant. Table booking, online ordering for pickup and delivery, ticketed events, gift cards and live order tracking.<br>**Live:** [fiamma-kitchen.vercel.app](https://fiamma-kitchen.vercel.app) |
| [![Lanterne homepage](lamp-store-lanterne/docs/hero.jpg)](lamp-store-lanterne) | **[Online store: Lanterne](lamp-store-lanterne)**<br>A lighting brand. 3D lamps you can configure, shop by room, search and filters, cart, checkout, discount codes and real stock counts.<br>**Live:** [lanterne-lamps.vercel.app](https://lanterne-lamps.vercel.app) |
| [![Fieldnotes homepage](skincare-store-fieldnotes/docs/hero.jpg)](skincare-store-fieldnotes) | **[Online store: Fieldnotes](skincare-store-fieldnotes)**<br>A botanical skincare brand. A three-step ritual builder, scents, full ingredient lists, search and filters, cart, checkout and verified reviews.<br>**Live:** [fieldnotes-skincare.vercel.app](https://fieldnotes-skincare.vercel.app) |
| [![Mirelune homepage](handbag-store-mirelune/docs/hero.jpg)](handbag-store-mirelune) | **[Online store: Mirelune](handbag-store-mirelune)**<br>A leather handbag brand. A lookbook with complete looks, bags, clothes and jewellery by colour, size and occasion, cart, checkout and verified reviews.<br>**Live:** [mirelune-store.vercel.app](https://mirelune-store.vercel.app) |

## What every website includes

- **Bookings and orders** that are priced and checked on the server, so the last room, table or product can't be sold twice
- **Payments in sandbox mode:** card, PayPal, SSLCommerz, bKash and Nagad
- **An admin area** for bookings, prices, content, reviews, messages, business details and policies
- **Email confirmations** to the customer and the business
- **Privacy, terms and refund pages** the owner can edit
- **Phone, keyboard and screen-reader support,** checked by automated tests

## How the folders are organised

One folder per website. Each is a complete project that can be installed, run and put online without the others.

```
handbag-store-mirelune/
hotel-maison-solenne/
lamp-store-lanterne/
restaurant-fiamma/
skincare-store-fieldnotes/
technical-docs/              what the websites have in common
```

Inside each website:

```
docs/            homepage picture
e2e/             browser tests
public/          images, film and fonts, where a website has its own
scripts/         admin account and test server
src/app/         pages and API routes
src/components/  interface
src/lib/         data types, browser state, helpers
src/server/      database, payments, email, sign-in
.env.example     every setting, with where to get it
```

The five websites have the same server core: database access, records, payments, email, sign-in and rate limits. The files are copied into each project so that every website stands on its own. What differs is the business itself, in `src/server/app.ts` and `src/server/policies.ts`, together with the whole front end.

## Documentation

| Topic | What it covers |
| --- | --- |
| [Architecture](technical-docs/architecture.md) | How a website is put together, and how a booking travels through it |
| [Stack](technical-docs/stack.md) | The tools used and why |
| [Database](technical-docs/database.md) | Tables, and how double bookings are prevented |
| [Payments](technical-docs/payments.md) | The five payment methods and how a payment is verified |
| [Authentication](technical-docs/authentication.md) | Admin sign-in, and how customers open their own orders |
| [Security](technical-docs/security.md) | What is protected, how, and the known limits |
| [Email](technical-docs/email.md) | Which emails are sent, and when |
| [Testing](technical-docs/testing.md) | What the automated tests cover and how to run them |
| [Deployment](technical-docs/deployment.md) | Putting a website online |

## Try one

You need [Node.js](https://nodejs.org) 20.12 or newer.

```bash
cd restaurant-fiamma      # or any other website's folder
npm install
npm run dev
```

Open http://localhost:3000. No other setup is needed: the database is created on first run and payments use a built-in simulator.

## Status

Portfolio project. Payments are sandbox only, so no real money can be taken.

Designed and built by [MD Farhan](https://github.com/FarhanKO).
