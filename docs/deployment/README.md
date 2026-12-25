# Deployment

A website needs a host that runs **Node.js** and has a **disk that keeps its files**, such as Render, Railway or a VPS. Static hosts like GitHub Pages can't run it.

Each website is deployed separately, from its own folder.

| Setting on the host | Value |
| --- | --- |
| Root folder | `websites/<name>` |
| Build | `npm ci && npm run build` |
| Start | `npm run start` |
| Permanent disk | The website's `data` folder |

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
2. On the server, run `npm run admin -- you@example.com` and choose a password.
3. Sign in at `/admin` and follow the list on the Overview page: replace the sample details, then read and save each policy.
4. Make a test booking and check that the email arrives.
5. Set up regular backups of the `data` folder. See [Database](../database).

Run one copy of the website at a time. The database file and uploaded photos live on one disk.
