# Premium Websites

Four complete websites: a hotel, a restaurant and two online stores. Each one has its own design, and each one works from end to end. Visitors can book, order and pay in test mode, and the owner runs everything from a private admin area.

The businesses are fictional. The bookings, stock, payments flow and admin are real, working software.

## The websites

| | |
| --- | --- |
| [![Maison Solenne homepage](websites/hotel-maison-solenne/docs/hero.jpg)](websites/hotel-maison-solenne) | **[Hotel: Maison Solenne](websites/hotel-maison-solenne)**<br>A five-star palace hotel on the French Riviera. Room booking with live availability and three rates, table and spa reservations, and a scroll-driven arrival on film. |
| [![Fiamma homepage](websites/restaurant-fiamma/docs/hero.jpg)](websites/restaurant-fiamma) | **[Restaurant: Fiamma](websites/restaurant-fiamma)**<br>A wood-fired Italian restaurant. Table booking, online ordering for pickup and delivery, ticketed events, gift cards and live order tracking. |
| [![Lanterne homepage](websites/lamp-store-lanterne/docs/hero.jpg)](websites/lamp-store-lanterne) | **[Online store: Lanterne](websites/lamp-store-lanterne)**<br>A lighting brand. 3D lamps you can configure, shop by room, search and filters, cart, checkout, discount codes and real stock counts. |
| [![Fieldnotes homepage](websites/skincare-store-fieldnotes/docs/hero.jpg)](websites/skincare-store-fieldnotes) | **[Online store: Fieldnotes](websites/skincare-store-fieldnotes)**<br>A botanical skincare brand. A three-step ritual builder, scents, full ingredient lists, search and filters, cart, checkout and verified reviews. |

## What every website includes

- **Bookings and orders** that are priced and checked on the server, so the last room, table or product can't be sold twice
- **Payments in sandbox mode:** card, PayPal, SSLCommerz, bKash and Nagad
- **An admin area** for bookings, prices, content, reviews, messages, business details and policies
- **Email confirmations** to the customer and the business
- **Privacy, terms and refund pages** the owner can edit
- **Phone, keyboard and screen-reader support,** checked by automated tests

## Documentation

| Topic | What it covers |
| --- | --- |
| [Architecture](docs/architecture) | How a website is put together, and how a booking travels through it |
| [Stack](docs/stack) | The tools used and why |
| [Database](docs/database) | Tables, and how double bookings are prevented |
| [Payments](docs/payments) | The five payment methods and how a payment is verified |
| [Authentication](docs/authentication) | Admin sign-in, and how customers open their own orders |
| [Security](docs/security) | What is protected, how, and the known limits |
| [Email](docs/email) | Which emails are sent, and when |
| [Testing](docs/testing) | What the automated tests cover and how to run them |
| [Deployment](docs/deployment) | Putting a website online |

## Try one

You need [Node.js](https://nodejs.org) 20.12 or newer.

```bash
cd websites/restaurant-fiamma
npm install
npm run dev
```

Open http://localhost:3000. No other setup is needed: the database is created on first run and payments use a built-in simulator.

## Status

Portfolio project. Payments are sandbox only, so no real money can be taken.

Designed and built by [MD Farhan](https://github.com/FarhanKO).
