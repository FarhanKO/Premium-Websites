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
Delivery times shown at checkout are estimates in business days. For orders outside Bangladesh, the total doesn't include import duties or taxes. If your country charges them, the courier will contact you before delivery.

## Our products
Leather is a natural material. Small marks and differences in tone are part of it and aren't faults. Colours can look slightly different on your screen.

## Reviews
Reviews must be honest and about a product you've bought or used. We check them before publishing and may decline abusive or misleading ones.

## Contact
{{legal_name}}
{{address}}
{{email}}`,
  },
  {
    key: "refunds",
    title: "Returns and refunds",
    path: "/refunds/",
    body: `We spend months making each piece the best it can be, in the hope you'll love it. In case you don't, this is how returns, refunds and order changes work.

## Returns in Bangladesh
You can return a piece within 6 days of delivery. Write to {{email}} with your order number first. We'll send you the instructions once your request is approved.

A handling fee of 300 taka applies to each return. There's no fee if we sent you a faulty or incorrect piece.

## International orders
We can't accept returns or exchanges from outside Bangladesh, so we check every international order three times before it leaves. This doesn't affect your rights if a piece is faulty.

## What we can accept
- The piece is new and unused.
- All tags, packaging, accessories and dust bags are included.
- It shows no signs of wear and hasn't been altered. If it has, we may refund a smaller amount or send it back to you at your cost.

## Refunds
Please allow 5 business days after a return reaches us for it to be checked and refunded to your original payment method. Your bank or wallet may take a few more days to show it. Original shipping and duties aren't refunded. If you used a discount code, we refund what you paid.

## Changing or cancelling an order
You can cancel free of charge until your order has been shipped, from your order page or by writing to us. We can't change an order once it's placed, but you can cancel it and order again.

## Something wrong with your order
We're sorry. Write to {{email}} with photos within 1 day of delivery so we can put it right quickly. We'll cover the cost of returning a faulty or incorrect piece. This is in addition to your legal rights.`,
  },
];
