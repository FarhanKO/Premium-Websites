# Payments

**Sandbox only.** The gateway addresses in the code are the test ones, so live keys don't work and no real money can be taken.

| Method | Gateway | Currency charged |
| --- | --- | --- |
| Card | SSLCommerz | BDT |
| SSLCommerz | SSLCommerz | BDT |
| bKash | bKash tokenized checkout | BDT |
| Nagad | Nagad | BDT |
| PayPal | PayPal Orders v2 | The website's currency |

For taka payments the total is converted with an exchange rate the owner sets in the admin area.

Card details are entered on the gateway's page. They never reach the website.

## Without keys

A method with no keys uses a built-in simulator: a plain page, clearly marked "Test payment", with buttons to approve, decline or cancel. Setting `PAYMENT_SIMULATOR=off` hides methods that have no keys.

## How a payment is verified

```mermaid
flowchart TD
  A[Customer returns from the gateway] --> B[Server asks the gateway for the result]
  B --> C{Paid, with the right amount and reference?}
  C -->|Yes| D[Mark as paid and confirm]
  C -->|No| E[Mark as failed, customer can try again]
  B -->|No answer| F[Leave as pending]
```

- What the browser says on return is only a hint. Payment is accepted only after the server has asked the gateway directly.
- The amount must match. A receipt from another order is refused.
- Repeated callbacks change nothing.
- SSLCommerz also notifies the server directly, in case the customer closes the page.
- If an order is paid twice, for example from two tabs, it is flagged for the owner.

Refunds are made in the gateway's own dashboard and then marked in the admin area.

## Code

Each gateway is one file in `src/server/payments/` with two functions, `start` and `confirm`. Adding a method means adding one more file and listing it in `index.ts`.

## Current state

The full flow is tested with the simulator. The gateway connections are written but have not yet been run with sandbox accounts.
