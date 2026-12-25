# Maison Solenne — five-star hotel website

A complete website for a fictional Belle Époque palace hotel on the French Riviera. Guests arrive on film — scrolling walks them from the gardens, through the doors and across the lobby to reception — browse rooms and suites, check live availability and reserve with a choice of rates, add transfers and extras, then manage the stay afterwards. They can also book a table, reserve a spa treatment and ask the concierge to arrange experiences. The owner runs it from an admin area. It is a portfolio piece that shows what an elegant, light-themed luxury hospitality site looks like end to end.

**Live website:** [solenne-hotel.vercel.app](https://solenne-hotel.vercel.app) (payments are in test mode)

![Maison Solenne homepage: a white Belle Époque palace hotel above the sea with a Bodoni headline and a booking bar](docs/hero.jpg)

## What's inside

| Area | Features |
| --- | --- |
| **Home** | A scroll-driven arrival on film: as you scroll, the camera moves up the drive past the flags and the fountain gardens to the portico, where the carved doors open onto the lobby. It plays every frame of a four-second move (96 frames, with a separate portrait crop for phones) drawn to a canvas, blending neighbouring frames while you move and settling on a clean frame when you stop, with two chapters of white type that change sides · booking bar with a two-month rate calendar · count-up house facts · full-bleed aerial film with three scroll chapters that change sides · a 3D ring of room photographs orbiting the heading (hover to see the room, click to open it) · room list that opens on hover · an arched window that widens to fill the screen · dining film with an ambient glow · spa film · horizontal rail of experiences · published guest reviews · offers · full-bleed footer with a giant white wordmark |
| **Rooms & Suites** | Six categories with type, view and party-size filters · staggered editorial grid with a second photograph on hover |
| **Room pages** | Full-bleed hero with the rate · the room's story · fact sheet · gallery with hover zoom · particulars and amenities · drawn floor plan · availability bar pre-set to that room · other rooms |
| **Reserve** | Five steps: dates (calendar priced per night, winter closure, minimum stay in high summer), room & rate (live availability with "last one" warnings, three rate plans with nightly averages), enhancements (transfers by car, Riva or helicopter, in-room extras, dinner), guest details, and payment: at the hotel, or now by card, PayPal, SSLCommerz, bKash or Nagad in sandbox mode · running folio with tourist tax · confirmation code, add-to-calendar (.ics) and print |
| **My stay** | Look up a reservation by reference and email · arrival time and notes for the concierge · add or remove extras with the folio recalculated · cancellation that applies the rate's policy and tells you what it would cost · everything booked in the browser listed in one place |
| **Admin** | Stays, tables, spa bookings, rooms, seasons, rate plans, extras, offers, restaurants, menus, treatments, page texts, reviews, messages, newsletter, emails, business details, policies |
| **Dining** | Four venues with hours and dress code, two of them with film · Le Belvédère's two tasting menus with wine pairing · table booking with a day strip, closed days, seats left, party size and .ics download |
| **Spa** | House facts · treatments by category with signature marks · booking with day, time, therapist preference and confirmation · FAQ |
| **Experiences** | Six concierge-arranged experiences, each with an inline request form · three offers that open the booking engine on the right rate |
| **The House** | History timeline that reveals as you scroll · photographs that tilt out of the page in 3D as they pass · a full-bleed portrait · journal |
| **Contact** | Concierge form · drawn map of the coast from Nice to Monaco · arrival by car, helicopter, sea and train · FAQ |
| **Everywhere** | Header that turns white over film and hides on scroll · full-screen menu with a photograph per section · smooth scrolling · toasts · keyboard and screen-reader friendly controls · reduced-motion support · Hotel JSON-LD · a 404 that "leads nowhere" |

## Design

- **Type:** Bodoni Moda (a high-contrast Didone with optical sizes) for display, Jost (geometric, Futura-like) for labels and text, set in tracked capitals.
- **Colour:** ivory, bone and stone with near-black ink and a single muted brass accent. Film and photography always run edge to edge with white type.
- **Shape:** square corners and hairline rules throughout, like a printed card.

## Stack

- **Next.js 16** (App Router, server-rendered) and **TypeScript**
- **Tailwind CSS v4** with design tokens for the ivory palette
- **Scroll-scrubbed film**: the arrival clip trimmed with ffmpeg and exported as WebP frame sequences for landscape and portrait screens, drawn to a canvas that loads coarse-to-fine
- **Three.js** via **React Three Fiber** and **drei** for the ring of room photographs: textured rounded tiles orbiting SDF text set in Bodoni
- **Motion** for UI animation, **Lenis** for smooth scroll
- **Zustand** for interface state and the list of bookings made in this browser
- **libSQL** (a SQLite file, or hosted) for bookings, orders, content and settings, **Nodemailer** for email
- **GitHub Actions** lints, type-checks, builds and tests this folder whenever it changes

## Where the components come from

| Library | How it's used |
| --- | --- |
| [Unlumen UI](https://ui.unlumen.com) | Installed from its shadcn registry into `src/components/unlumen-ui`: **Video Ambient** (dining and bar films glow onto the page), **Perspective Flow** (The House gallery), **Scroll Reveal Image** (the arched window), **Progressive Blur**, **Image Zoom** (room galleries), **Hover Expand** (room list), **Text Reveal**, **Count Up**, **Motion FAQs Accordion**. Local changes are marked `Solenne:` in the code. |
| [ThreeUI](https://threeui.com/browse) | **Gallery Heading** from the MIT-licensed community set was the reference for the ring of photographs orbiting the "Rooms & Suites" heading; the R3F scene is original code. |
| [Scrolltide](https://www.scrolltide.co/) | The **Rann Mahal** hospitality template — footage cut to frames and scrubbed by the scroll, with chapters of copy that change sides — set the pattern for the arrival hero and the aerial coast film. Original implementation. |
| [GetLayers](https://www.getlayers.ai/) | Direction for the cinematic, full-bleed treatment of film and photography with white type. Original implementations. |
| [Animmaster Lib](https://animmasterlib.dev/) | Reference for the clip-path menu reveal with a photograph per link, the line-by-line headline rise and the pinned horizontal rail. Original implementations. |

## Run it locally

```bash
cd hotel-maison-solenne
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
  app/                 routes: home, rooms, rooms/[slug], book, reservation, dining, spa, experiences, the-house, contact
  components/
    home/              homepage sections
    three/             the ring of room photographs (React Three Fiber)
    book/              booking flow, rate calendar, booking bar, folio
    reservation/       look-up and manage a stay
    rooms/             room grid, room page, floor plans
    dining/ spa/       venues, menus, table and treatment booking
    experiences/       concierge requests
    house/ contact/    history, gallery, journal, map, concierge form
    site/              header, menu, footer, page hero, crest, providers
    ui/                buttons, form fields, day strip
    unlumen-ui/        components from the Unlumen UI registry
    admin/ shared/     owner's screens, payment picker
  lib/                 rooms, rates, availability, dining, spa, experiences, stores, calendar files
  server/              database, records, payments, email, settings, policies
public/
  media/               re-encoded films and posters; arrival/ holds the scroll film as desktop and mobile frame sequences
  fonts/               Bodoni Moda for text inside the WebGL scenes
```

## Notes

- Maison Solenne, Cap Solenne and its people are made up. No real payment is taken.
- Rates follow the season (winter, spring & autumn, summer, high summer) and weekends; the house closes for a winter rest from 5 January to 12 February, and July–August asks for three nights. All of this can be changed in the admin. Free rooms come from the bookings in the database.
- Photographs come from [Unsplash](https://unsplash.com) and load through a custom `next/image` loader that requests right-sized images from Unsplash's CDN. Films come from [Pexels](https://www.pexels.com) and were trimmed and re-encoded. The arrival is seconds 1–5 of a clip supplied by the author; its frame sequences add about 12 MB, loaded progressively.
- Bodoni Moda is used under the SIL Open Font License 1.1.

---

Designed and built by [MD Farhan](https://github.com/FarhanKO).
