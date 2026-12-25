# Database

Each website has its own database. By default it is a SQLite file, `data/app.db`, created on first run together with its tables and starting content. Setting `DATABASE_URL` and `DATABASE_AUTH_TOKEN` uses a hosted libSQL database instead.

The code is in `src/server/db.ts`.

## Tables

| Table | Holds |
| --- | --- |
| `catalog` | Everything the owner can edit: rooms, dishes, products, opening hours, discount codes |
| `records` | Everything customers create: stays, tables, orders, tickets, gift cards |
| `holds` | Rooms, seats and time slots taken by a record |
| `payments` | Every payment attempt and its result |
| `messages` | Contact forms and enquiries |
| `subscribers` | Newsletter and back-in-stock lists |
| `reviews` | Customer reviews, hidden until approved |
| `emails` | A copy of every email, and whether it was delivered |
| `settings` | Business details and policy texts |
| `admins` | Owner accounts, with hashed passwords |
| `sessions` | Admin sign-ins, stored as hashes |
| `attempts` | Recent requests, used for rate limits |

```mermaid
erDiagram
  records ||--o{ holds : takes
  records ||--o{ payments : "is paid by"
  admins ||--o{ sessions : opens
```

`catalog` and `records` keep their details as JSON next to the columns that are searched and sorted. That is why one schema can serve a hotel, a restaurant and a store.

## How double bookings are prevented

- **Stock** is reduced with one statement that only succeeds if enough is left.
- **Rooms, tables and seats** are counted and taken inside a write transaction.
- **Write transactions run one at a time,** so two buyers can't both take the last one.

The tests send simultaneous requests for the last item and check that exactly one succeeds.

Cancelling a record, or letting it expire, gives everything back once and only once.

## Money

Amounts in `records` and `payments` are whole numbers in the smallest unit (cents), which avoids rounding errors.

## Backups

Back up the whole `data/` folder. It holds the database, which includes the uploaded photos. The database uses SQLite's write-ahead log, so stop the site before copying, or use SQLite's own backup command, to be sure the copy is complete.
