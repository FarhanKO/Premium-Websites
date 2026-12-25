import type { Policy } from "./types";

/** Starting drafts. {{words}} are filled in from the business details. The owner edits these at /admin/policies. */
export const policies: Policy[] = [
  {
    key: "privacy",
    title: "Privacy policy",
    path: "/privacy/",
    body: `{{legal_name}} ("we") runs {{name}} and this website. This page explains what we collect, why, and the choices you have.

## What we collect
- Stays: your name, email, phone number, country, dates, the number of guests, your arrival time, and any occasion or request you tell us about.
- Tables and spa treatments: your name, email, phone number, the time of your booking and any notes you add.
- Messages: what you write in our forms, with your name and email.
- Newsletter: your email address.
- Reviews: the name, rating and text you choose to publish.

Notes about allergies, access needs or pregnancy can say something about your health. We only use them to look after you during your visit.

We don't see or store card numbers or wallet PINs. Those are entered on the payment provider's own page.

## Why we use it
- To hold your booking, prepare for your visit and answer your questions.
- To send the newsletter if you asked for it.
- To keep the records that tax, consumer and hotel registration law require.
- To prevent fraud and abuse of the site.

## Who we share it with
Only the companies that help us run the hotel: the payment provider you choose (PayPal, SSLCommerz, bKash or Nagad), and our hosting and email providers. If we arrange something for you with someone else, such as a driver, we give them only what they need. We don't sell your information.

## Cookies and saved data
We don't use advertising or tracking cookies. Your browser stores the references to your bookings so they're there when you come back. Clearing your browser data removes them. Photos may load from Unsplash, which then sees your IP address.

## How long we keep it
Booking and payment records are kept for as long as the law requires. Messages are deleted when they're no longer needed. Newsletter addresses are kept until you unsubscribe.

## Your choices
You can ask for a copy of your information, ask us to correct or delete it, or unsubscribe at any time. Write to {{email}}. You can also complain to your data protection authority.

## Contact
{{legal_name}}
{{address}}
{{email}}`,
  },
  {
    key: "terms",
    title: "Terms of stay",
    path: "/terms/",
    body: `These terms apply when you book a room, a table or a spa treatment at {{name}}, run by {{legal_name}}.

## Your booking
Your booking is confirmed when you see a booking reference. If you pay online, it's confirmed once the payment is complete. Until then we hold the room for 30 minutes.

## Arrival and departure
Rooms are ready from {{check_in}} on the day you arrive. Please leave them by {{check_out}} on the day you go. Guests may be asked for identification and a payment card at check-in.

## Prices and payment
Room rates are per room, per night, in euros. The tourist tax is shown separately before you book. Depending on the rate, you pay when you book or at the hotel. Payments made through bKash, Nagad, SSLCommerz or by card are charged in Bangladeshi taka at the rate shown at checkout.

## Extras
Extras you add after booking are paid at the hotel.

## Guests
The number of guests can't be more than the room sleeps. The person who books must be at least 18 and is responsible for everyone in the booking.

## During your stay
Please respect the quiet of the house, and of other guests, between 22:00 and 08:00. Smoking isn't allowed indoors. We may charge for damage to the room beyond normal wear.

## Tables and treatments
Tables are kept for 15 minutes after the booked time, and for two hours in all. Please arrive before your treatment starts: a late start may mean a shorter treatment.

## If something goes wrong
If we can't provide the room you booked, we'll offer you another of the same standard or better, or a full refund.

## Reviews
Reviews must be honest and about your own visit. We check them before publishing and may decline abusive or misleading ones.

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

## Stays
The cancellation terms depend on the rate you chose. They're shown before you book, in your confirmation and on your booking page.

- Rates with free cancellation: you can cancel online for free until the day given in your terms. After that, the nights given in your terms are charged.
- Rates paid in full at booking: these can't be refunded.

You can cancel online until the day before you arrive. The page shows what it will cost, if anything, before you confirm.

## Tables
You can cancel online until {{table_cancel_hours}} hours before. After that, please call {{phone}}.

## Spa treatments
You can cancel online until {{spa_cancel_hours}} hours before, for free. After that, the treatment is charged in full.

## If we cancel
If we have to cancel your booking, we refund everything you've paid.

## How refunds are paid
We refund the original payment method, normally within 10 business days.`,
  },
];
