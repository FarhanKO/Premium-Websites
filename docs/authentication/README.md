# Authentication

There are two kinds of access: the owner signs in, and customers open their own bookings without an account.

## The owner

The account is created on the server, not on the website, so there is no public sign-up page to attack:

```bash
npm run admin -- you@example.com
```

Running it again resets the password and signs out every open session.

| Part | How it works |
| --- | --- |
| Password | At least 12 characters, stored with scrypt and a random salt |
| Session | A random token in a cookie, valid for 12 hours. Only its hash is stored |
| Cookie | Hidden from scripts (`HttpOnly`), `SameSite=Lax`, and `Secure` when `SITE_URL` is https |
| Guessing | 10 tries per address and 20 per account in 15 minutes |
| Unknown emails | Take as long as wrong passwords, so accounts can't be discovered |

Every admin page, action and file route checks the session itself.

The code is in `src/server/auth.ts` and `scripts/create-admin.mjs`.

## Customers

No account is needed. A booking or order can be opened in two ways:

- **With the private link** shown after booking and sent by email. It contains a random key, compared in constant time. The reference alone is never enough.
- **With the reference and the email address** used for the booking. Tries are limited.

Order history on the website lists what was booked in that browser.

## Not included

Two-factor sign-in, several admin roles, and password reset by email.
