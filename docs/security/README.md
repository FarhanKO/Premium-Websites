# Security

## What is in place

| Risk | Protection |
| --- | --- |
| Changed prices | The browser sends only what was chosen. Prices, discounts, tax and fees are worked out on the server |
| SQL injection | Every value is passed as a parameter, never joined into a query |
| Requests from other sites | JSON routes and uploads reject other origins |
| Oversized or broken input | Size limit, type checks and length limits on every field |
| Harmful uploads | Admins only, up to 8 MB. The file's real type is read from its contents and it gets a new name |
| Spam and guessing | Rate limits on checkout, payment, lookup, cancelling, messages, reviews, sign-up and sign-in |
| Clickjacking | The site can't be placed in a frame |
| Leaked private links | Order and booking pages send no referrer to other sites and aren't cached |
| Fake payments | Results are confirmed with the gateway. See [Payments](../payments) |
| Spreadsheet formulas in exports | Neutralised in the newsletter export |
| Fake reviews | Hidden until approved, and marked as verified only for real customers |

Sign-in is described in [Authentication](../authentication).

## Secrets

Keys and passwords come from environment variables. `.env.local` and `data/` are ignored by Git, and `.env.example` contains only names and explanations.

## Known limits

- Rate limits use the `X-Forwarded-For` header. The host must overwrite it, or a visitor could get around them.
- Only the lamp store sets a Content Security Policy, and it still allows inline scripts.
- Nagad's sandbox address uses plain HTTP. It is for test payments only.
- The code hasn't had an independent security review. Get one before taking real payments.
