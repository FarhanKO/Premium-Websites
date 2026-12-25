import type { Policy } from "./types";

/** Starting drafts. {{words}} are filled in from the business details. The owner edits these at /admin/policies. */
export const policies: Policy[] = [
  {
    key: "privacy",
    title: "Privacy policy",
    path: "/privacy/",
    body: `{{legal_name}} ("we") runs the {{name}} online store. This page explains what we collect, why, and the choices you have.

## What we collect
- Orders: your name, email, delivery address, phone number if you give one, and what you bought.
- Messages: what you write in the contact form, with your name and email.
- Newsletter and restock alerts: your email address.
- Reviews: the name, rating and text you choose to publish.

We don't see or store card numbers or wallet PINs. Those are entered on the payment provider's own page.

## Why we use it
- To deliver your order and answer questions about it.
- To send the newsletter or alerts you asked for.
- To keep the records that tax and consumer law require.
- To prevent fraud and abuse of the site.

## Who we share it with
Only the companies that help us run the store: the payment provider you choose (PayPal, SSLCommerz, bKash or Nagad), the courier that delivers your order, and our hosting and email providers. We don't sell your information.

## Cookies and saved data
We don't use advertising or tracking cookies. Your browser stores your bag, wishlist and order references so they're there when you come back. Clearing your browser data removes them. Product photos may load from Unsplash, which then sees your IP address.

## How long we keep it
Order records are kept for as long as the law requires. Messages are deleted when they are no longer needed. Newsletter addresses are kept until you unsubscribe.

## Your choices
You can ask for a copy of your information, ask us to correct or delete it, or unsubscribe at any time. Write to {{email}}.

## Contact
{{legal_name}}
{{address}}
{{email}}`,
  },
  {
    key: "terms",
    title: "Terms of sale",
    path: "/terms/",
    body: `These terms apply when you buy from {{name}}, run by {{legal_name}}. By placing an order you agree to them.

## Orders
Your order is accepted when payment is confirmed and you see an order number. If something sells out before we can confirm it, we'll contact you and refund you in full.

## Prices and payment
Prices are in US dollars. Tax and shipping are shown before you pay. Payments made through bKash, Nagad, SSLCommerz or by card are charged in Bangladeshi taka at the rate shown at checkout.

## Delivery
Delivery times shown at checkout are estimates in business days. Tell us within 48 hours if a parcel arrives damaged, and keep the packaging.

## Using our products
Our products are cosmetics for external use. They aren't medicines and don't treat any condition. Read the ingredients on the product page before you buy if you have allergies, and try a small amount on your inner arm for 24 hours before first use. Keep products away from your eyes and out of reach of children. If your skin reacts, stop using the product, rinse with water and speak to a doctor if it doesn't settle.

## Shelf life
Each label shows how long the product keeps after opening. Store it closed, cool and out of direct sun.

## Reviews
Reviews must be honest and about a product you've used. We check them before publishing and may decline abusive or misleading ones.

## Contact
{{legal_name}}
{{address}}
{{email}}`,
  },
  {
    key: "refunds",
    title: "Returns and refunds",
    path: "/refunds/",
    body: `If something isn't right, we want to make it easy to sort out.

## Returns
You can return any unopened item within 30 days of delivery. Return shipping is free. For hygiene reasons we can't take back products that have been opened, unless they're faulty.

## How to start
Write to {{email}} with your order number. We'll reply with a return label and instructions.

## Refunds
We refund the original payment method once the item has been checked, normally within 10 business days of it reaching us. Your bank or wallet may take a few more days to show it.

## Cancelling an order
You can cancel an order free of charge until it has been shipped.

## Faulty or damaged items
Tell us within 48 hours if something arrives damaged. If a product is faulty, or changes smell, colour or texture before its date, write to us with a photo. We'll replace or refund it, opened or not. This is in addition to your legal rights.

## If your skin reacts
Stop using the product and write to us. We'll help you work out which ingredient may be the cause.`,
  },
];
