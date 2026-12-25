# Deployment

A website needs a host that runs **Node.js**, and a place to keep its database. There are two ways:

- **Vercel with a hosted database.** Nothing to look after, and every push to `main` updates the site.
- **A server with a disk that keeps its files,** such as Render, Railway or a VPS. The database is then a file on that disk.

Static hosts like GitHub Pages can't run it.

Each website is deployed separately, from its own folder.

| Setting on the host | Value |
| --- | --- |
| Root folder | `<name>` |
| Build | `npm ci && npm run build` |
| Start | `npm run start` |
| Permanent disk | The website's `data` folder (not needed with a hosted database) |

## On Vercel

1. Import the repository once per website, each time with that website's folder as the **Root Directory**.
2. In the project's **Storage** tab, create a Turso database and connect it. Vercel fills in `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, and the website uses them. Give every website its own database.
3. Set `SITE_URL` to the project's address and deploy again.
4. Keep the functions in the same region as the database, or every page gets slower.

Vercel has no always-on server. Unpaid holds are freed when someone next opens the site, and gift cards due on a later day go out with the first visitor that day.

## Settings

Set these on the host. `.env.example` lists them all.

| Name | Needed | For |
| --- | --- | --- |
| `SITE_URL` | Yes | The public address, used in payment and email links |
| `SMTP_URL`, `MAIL_FROM` | For email | Sending confirmations |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | No | A hosted database instead of a file |
| Gateway keys | No | Sandbox payments instead of the simulator |
| `PAYMENT_SIMULATOR` | No | `off` hides methods without keys |

## After the first start

1. Open the website once so the database is created.
2. On the server, or on your own computer with the hosted database's settings in `.env.local`, run `npm run admin -- you@example.com` and choose a password.
3. Sign in at `/admin` and follow the list on the Overview page: replace the sample details, then read and save each policy.
4. Make a test booking and check that the email arrives.
5. Set up regular backups of the database. See [Database](database.md).

With a database file, run one copy of the website at a time. With a hosted database, several can run together.
