# Websites

One folder per website. Each is a complete project that can be installed, run and put online without the others.

| Folder | Business | Customers can | Design |
| --- | --- | --- | --- |
| [hotel-maison-solenne](hotel-maison-solenne) | Five-star hotel | Book rooms, tables and spa treatments, add extras, manage or cancel a stay | Ivory, Bodoni type, full-screen film |
| [restaurant-fiamma](restaurant-fiamma) | Italian restaurant | Book tables and events, order food, buy gift cards, track an order | Warm paper, tomato red, poster type |
| [lamp-store-lanterne](lamp-store-lanterne) | Lighting store | Browse, configure lamps in 3D, buy, follow orders, leave reviews | Dark, cinematic, lit by the products |
| [skincare-store-fieldnotes](skincare-store-fieldnotes) | Skincare store | Browse by range, scent or step, build a ritual, buy, follow orders, leave reviews | Warm paper, forest green, editorial type |

## What is shared and what isn't

The four websites have the same server core: database access, records, payments, email, sign-in and rate limits. The files are copied into each project so that every website stands on its own.

What differs is the business itself, in `src/server/app.ts` (products, bookings, prices, settings) and `src/server/policies.ts`, together with the whole front end.

## Inside each folder

```
docs/          homepage picture
e2e/           browser tests
public/        images, film and fonts, where a website has its own
scripts/       admin account and test server
src/app/       pages and API routes
src/components/  interface
src/lib/       data types, browser state, helpers
src/server/    database, payments, email, sign-in
.env.example   every setting, with where to get it
```
