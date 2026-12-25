# Testing

Every website has browser tests that run against the production build with a separate, temporary database. They use the payment simulator and never send email.

| Website | Tests | Command |
| --- | --- | --- |
| Hotel | 40 | `npm test` |
| Restaurant | 31 | `npm test` |
| Lamp store | 37 | `npm run test:e2e` |
| Skincare store | 40 | `npm run test:e2e` |
| Handbag store | 48 | `npm run test:e2e` |

## What they cover

- **Selling the last one:** several buyers at the same moment, only one succeeds
- **Prices:** a changed price in the request is ignored
- **Payments:** approved, declined, tried again and cancelled
- **Cancelling:** stock comes back, and cancellation fees are right
- **Admin:** closed to visitors, and edits appear on the website
- **Pages:** no errors, no failed requests and no sideways scrolling on phones
- **Accessibility:** automated axe checks, keyboard use and focus

## Run them

```bash
npm install
npm run build
npm test
```

The first time, install the test browser with `npx playwright install chromium`, or use one you already have:

```bash
PW_CHANNEL=msedge npm test     # or chrome
```

`npm run lint` and `npm run typecheck` check the code without a browser.

On GitHub, all of this runs for a website whenever its folder changes.
