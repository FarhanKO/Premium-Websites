# Architecture

Each website is one Next.js application. It serves the pages, the API and the admin area, and talks to its own database. There is no separate backend to run.

```mermaid
flowchart LR
  V[Visitor] --> P[Pages]
  O[Owner] --> A[Admin area]
  P --> API[API routes]
  A --> S[Server core]
  API --> S
  P --> S
  S --> D[(Database)]
  S --> M[Mail server]
  S --> G[Payment gateways]
```

## Layers

| Layer | Folder | Job |
| --- | --- | --- |
| Pages | `src/app/(site)` | Read content from the database and render it on the server |
| Interface | `src/components` | Animation, 3D, forms, cart and booking steps in the browser |
| API | `src/app/api` | Receive JSON, check it, call the server core |
| Admin | `src/app/admin` | The owner's screens, using server actions |
| Server core | `src/server` | Rules, prices, stock, payments, email and storage |

Files in `src/server` import `server-only`, so the build fails if browser code ever tries to load them.

## One core, three businesses

The core doesn't know what a hotel or a lamp is. `src/server/app.ts` tells it:

- **catalog:** what the owner can edit, such as rooms, dishes or products, and which fields each has
- **records:** what customers create, such as stays, orders or tickets, and the steps each goes through
- **drafts:** how to check and price each request
- **settings** and **policies:** business details and legal texts

The admin area is generated from that description, so a new kind of item gets its list, form and validation without new screens.

## How a booking travels

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Server
  participant D as Database
  participant G as Gateway
  B->>S: What was chosen
  S->>D: Read current prices and rules
  S->>D: Save the booking and hold the room, seat or stock
  S->>G: Open a payment
  S-->>B: Payment page address
  B->>G: Customer pays
  G-->>S: Customer returns
  S->>G: Ask what really happened
  S->>D: Mark as paid and confirm
  S-->>B: Confirmation page
```

1. The browser sends what was chosen. The server works out the price itself.
2. The booking and its hold are saved in one database transaction. If anything is sold out, nothing is saved.
3. An unpaid booking keeps its hold for 30 minutes. A job that runs every minute releases expired ones.
4. If payment arrives after the hold ran out, the server tries to take the items again. If they are gone, the booking is marked "needs review" for the owner.

Bookings that need no payment skip the gateway and are confirmed at once.
