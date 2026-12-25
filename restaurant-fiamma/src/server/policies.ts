import type { Policy } from "./types";

/** Starting drafts. {{words}} are filled in from the business details. The owner edits these at /admin/policies. */
export const policies: Policy[] = [
  {
    key: "privacy",
    title: "Privacy policy",
    path: "/privacy/",
    body: `{{legal_name}} ("we") runs {{name}} and this website. This page explains what we collect, why, and the choices you have.

## What we collect
- Table bookings: your name, email, phone number, the time and size of your booking, and any dietary needs or notes you add.
- Orders: your name, email, phone number, what you ordered, and your address if we deliver to you.
- Event seats and gift cards: your name and email. For gift cards, also the name and email of the person you're sending it to.
- Messages: what you write in our forms, with your name and email.
- Newsletter: your email address.
- Reviews: the name, rating and text you choose to publish.

Dietary needs can say something about your health. We only use them to cook for you safely.

We don't see or store card numbers or wallet PINs. Those are entered on the payment provider's own page.

## Why we use it
- To hold your table, cook and deliver your order, and answer your questions.
- To send the newsletter if you asked for it.
- To keep the records that tax and consumer law require.
- To prevent fraud and abuse of the site.

## Who we share it with
Only the companies that help us run the restaurant: the payment provider you choose (PayPal, SSLCommerz, bKash or Nagad), and our hosting and email providers. We don't sell your information.

## Cookies and saved data
We don't use advertising or tracking cookies. Your browser stores your current order and the references to your bookings so they're there when you come back. Clearing your browser data removes them. Photos may load from Unsplash, which then sees your IP address.

## How long we keep it
Order and payment records are kept for as long as the law requires. Bookings and messages are deleted when they're no longer needed. Newsletter addresses are kept until you unsubscribe.

## Your choices
You can ask for a copy of your information, ask us to correct or delete it, or unsubscribe at any time. Write to {{email}}.

## Contact
{{legal_name}}
{{address}}
{{email}}`,
  },
  {
    key: "terms",
    title: "Booking and order terms",
    path: "/terms/",
    body: `These terms apply when you book a table, order food, buy event seats or buy a gift card from {{name}}, run by {{legal_name}}.

## Table bookings
Your table is confirmed when you see a booking reference. We hold it for 15 minutes after the booked time. Tables are booked for two hours.

## Food orders
Your order is accepted when you see an order number. Pickup and delivery times are estimates. Please check that you have the right order when you receive it.

## Allergies
Our kitchen handles gluten, nuts, dairy, eggs, fish and shellfish. We take care, but we can't promise that any dish is free from traces. Always tell us about an allergy before you order.

## Alcohol
We only serve alcohol to people of legal drinking age and may ask for proof of age.

## Events
Event seats are confirmed when payment is complete. If we have to cancel an event, we'll offer another date or a full refund.

## Gift cards
Gift cards are valid for three years from the day they're bought. They can be used in the restaurant, for online orders and for event seats. They can't be exchanged for cash unless the law requires it. Keep the code safe: anyone who has it can use it.

## Prices and payment
Prices are in US dollars. Tax, delivery and any tip are shown before you pay. Payments made through bKash, Nagad, SSLCommerz or by card are charged in Bangladeshi taka at the rate shown at checkout.

## Reviews
Reviews must be honest and about your own visit or order. We check them before publishing and may decline abusive or misleading ones.

## Contact
{{legal_name}}
{{address}}
{{email}}`,
  },
  {
    key: "refunds",
    title: "Cancellations and refunds",
    path: "/refunds/",
    body: `Plans change. Here's how cancelling works.

## Tables
You can cancel online for free until 2 pm on the day, or until your table's time if that's earlier. After that, please call {{phone}}.

## Food orders
You can cancel online until the kitchen starts on your order, and we'll refund you in full. If something is wrong with your order, contact us the same day and we'll replace it or refund it.

## Event seats
You can cancel online up to two days before the event for a full refund. After that we can't refund seats, but you can give them to someone else.

## Gift cards
Unused gift cards can be refunded to the buyer within 14 days of purchase. Write to {{email}}.

## How refunds are paid
We refund the original payment method, normally within 10 business days. Money paid from a gift card goes back onto that card.`,
  },
];
