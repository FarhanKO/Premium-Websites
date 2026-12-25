import { HOME_COUNTRY, shippingMethods, site, type ShippingMethod } from "./site";
import { formatPrice } from "./utils";

// Answers that mention prices or times are built from the live settings, so
// they can't disagree with the checkout.
export const days = (m: ShippingMethod) => (m.minDays === m.maxDays ? `${m.minDays} business ${m.minDays === 1 ? "day" : "days"}` : `${m.minDays}–${m.maxDays} business days`);
const list = (zone: ShippingMethod["zone"]) =>
  shippingMethods
    .filter((m) => m.zone === zone)
    .map((m) => `${m.name}: ${days(m)}, ${formatPrice(m.price)}.`)
    .join(" ");

export const orderFaqs = () => [
  { question: "When will my order ship?", answer: "We do our best to ship every order within 2 business days. You’ll get an email with tracking details as soon as it’s on its way." },
  { question: "Can I edit my order?", answer: "We can’t change an order once it has been placed. You can cancel it free of charge until it ships, and order again." },
  { question: "Can I cancel my order?", answer: "Yes. You can cancel for a full refund up until your order has been shipped. Open “Your orders”, find the order and choose Cancel, or write to us." },
  { question: "What does shipping cost?", answer: `In ${HOME_COUNTRY}: ${list("home")} Other countries: ${list("abroad")} Standard and international shipping are free on orders over ${formatPrice(site.freeShippingThreshold)}.` },
  { question: "What is your return policy?", answer: `Orders delivered in ${HOME_COUNTRY} can be returned within 6 days if they’re unworn and complete, with a 300 taka handling fee. We can’t accept returns from abroad. If something is faulty or wrong, we’ll put it right wherever you are.` },
  { question: "How can I pay?", answer: "By card, PayPal, SSLCommerz, bKash or Nagad. This website runs in test mode, so no real money is taken." },
];

export const careFaqs = [
  { question: "How do I care for my leather bag?", answer: "For daily cleaning, wipe with a soft, dry cloth and avoid water. For a deeper clean, use a leather conditioner. Store your bag in its dust bag, away from strong sun and heat." },
  { question: "How should I clean my silk garments?", answer: "We recommend dry cleaning to keep the texture and sheen. If you wash by hand, use cold water and a gentle detergent. Don’t wring. Lay flat to dry on a towel." },
  { question: "How do I keep gold jewellery bright?", answer: "Put it on last, after perfume and cream, and take it off before water. Wipe with a soft cloth and keep it in its pouch." },
];

export const moreFaqs = [
  { question: "Do you have a physical store?", answer: "Mirelune is online only for now. It lets us focus on making high-quality pieces and sending them straight to you." },
  { question: "What sizes do you offer?", answer: "Our clothing runs from XS to XL. Each product page says how the piece fits and whether to size up or down." },
  { question: "Will a sold-out piece come back?", answer: "Often, yes. Leave your email on its page and we’ll write to you once, when it’s back." },
];

export const shippingFaqs = () => [
  { question: "Will I pay import duties?", answer: `For orders outside ${HOME_COUNTRY}, the total doesn’t include import duties or taxes. We recommend checking your local customs rules before you order. If there’s something to pay, the courier will contact you before delivery.` },
  { question: "My order hasn’t arrived", answer: "If it’s past the estimated date, write to us with your order number. We’ll open an investigation with the courier, which can take up to 10 business days." },
  { question: "My order arrived damaged", answer: "We check every piece before it leaves. If something was damaged on the way, send us photos within 1 day of delivery and we’ll replace or refund it." },
];
