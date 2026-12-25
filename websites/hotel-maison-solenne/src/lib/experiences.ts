import { img } from "./media";

export type Experience = {
  id: string;
  name: string;
  place: string;
  duration: string;
  price: number;
  per: "guest" | "group";
  season: string;
  detail: string;
  image: string;
  imageAlt?: string;
};

export const experiences: Experience[] = [
  {
    id: "riva",
    name: "Sunset on the Aquarama",
    place: "Cap Solenne to Cap Ferrat",
    duration: "2 hours",
    price: 1400,
    per: "group",
    season: "April – October",
    detail: "Our 1968 Riva Aquarama takes up to six around the cape at golden hour, with a bottle of Bellet rosé and a swim stop in the Anse des Fossettes.",
    image: img.riva,
    imageAlt: "A wooden motorboat in clear turquoise water",
  },
  {
    id: "grasse",
    name: "Your own fragrance in Grasse",
    place: "A perfumer's atelier, Grasse",
    duration: "Half day",
    price: 690,
    per: "guest",
    season: "All year",
    detail: "A master perfumer guides you through two hundred raw materials and blends a 50 ml eau de parfum you take home in a numbered flacon.",
    image: img.perfume,
    imageAlt: "Glass perfume bottles in warm light",
  },
  {
    id: "vines",
    name: "Lunch among the vines",
    place: "A Bellet estate above Nice",
    duration: "5 hours",
    price: 480,
    per: "guest",
    season: "May – October",
    detail: "A cellar visit with the winemaker, then lunch under the pergola: six wines from one of France's smallest appellations, grown on the hills behind Nice.",
    image: img.vineyard,
    imageAlt: "Vines at sunset on a hillside",
  },
  {
    id: "lavender",
    name: "Valensole in bloom",
    place: "The Valensole plateau",
    duration: "Full day",
    price: 1900,
    per: "group",
    season: "Late June – mid July",
    detail: "Leave before dawn by helicopter to walk the lavender at first light, followed by breakfast at a farmhouse and a stop in Moustiers on the way home.",
    image: img.lavender,
    imageAlt: "Rows of purple lavender running to the horizon",
  },
  {
    id: "tennis",
    name: "Clay with the house pro",
    place: "The house court",
    duration: "1 hour",
    price: 160,
    per: "guest",
    season: "All year",
    detail: "A private lesson or a hit on our ochre clay court in the pines, with rackets, balls and freshly pressed lemonade.",
    image: img.tennis,
    imageAlt: "A clay tennis court seen from above",
  },
  {
    id: "monaco",
    name: "An evening in Monaco",
    place: "Monte-Carlo",
    duration: "Evening",
    price: 950,
    per: "group",
    season: "All year",
    detail: "A house car with chauffeur for the night: dinner reservations on the Place du Casino, the opera if it is in season, and the corniche home after midnight.",
    image: img.motorboat,
    imageAlt: "A small boat on calm water with mountains behind",
  },
];

export type Offer = {
  id: string;
  name: string;
  tagline: string;
  detail: string;
  image: string;
  imageAlt?: string;
  terms: string;
  /** the rate it opens with */
  plan: string;
  /** from this many nights on, that night is free */
  freeNight?: number;
  /** arrival months it applies to, 1–12; empty for all year */
  months?: (number | string)[];
};

export const offers: Offer[] = [
  {
    id: "long-summer",
    name: "The Long Summer",
    tagline: "Your fourth night is ours",
    detail: "Stay four nights or more in June or September and the fourth is on the house, with a cliff cabana for one afternoon.",
    image: img.infinityPool,
    imageAlt: "An infinity pool meeting the sea",
    terms: "June and September arrivals. Flexible rate.",
    plan: "flexible",
    freeNight: 4,
    months: [6, 9],
  },
  {
    id: "art-de-vivre",
    name: "L'Art de Vivre",
    tagline: "Everything, arranged",
    detail: "Breakfast, one tasting dinner at Le Belvédère, a spa ritual each and a car from Nice airport — so the only decision left is which side of the pool.",
    image: img.tableSet,
    imageAlt: "A table set with wine glasses and plates",
    terms: "All rooms and suites. Two nights minimum.",
    plan: "solenne",
  },
  {
    id: "winter-light",
    name: "Winter Light",
    tagline: "The coast, without the crowds",
    detail: "From November to March the Riviera belongs to those who stay: our quiet-season rates, with a further 15% off when you pay at booking.",
    image: img.windowShadow,
    imageAlt: "Winter sun drawing a window on a pale wall",
    terms: "November – March, excluding the winter closure.",
    plan: "advance",
  },
];

export function getExperience(id: string) {
  return experiences.find((e) => e.id === id);
}
