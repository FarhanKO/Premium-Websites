import { img } from "./media";

export type RoomKind = "Room" | "Suite" | "Pavilion";
export type View = "Garden" | "Sea" | "Cliff";

export type Room = {
  slug: string;
  name: string;
  /** what the house calls it in French; shown as a small caption */
  french: string;
  kind: RoomKind;
  view: View;
  size: number;
  /** guests the room sleeps, children included */
  sleeps: number;
  maxAdults: number;
  beds: string;
  /** keys of this category in the house */
  keys: number;
  /** nightly rate in euros, breakfast included, before season and day adjustments */
  rate: number;
  floor: string;
  summary: string;
  story: string;
  highlights: string[];
  amenities: string[];
  images: { src: string; alt: string }[];
  /** which drawn floor plan to show, if any */
  plan?: "garden" | "sea" | "junior" | "belle" | "pavilion" | "solenne";
};

export const rooms: Room[] = [
  {
    slug: "chambre-jardin",
    name: "Garden Room",
    french: "Chambre Jardin",
    kind: "Room",
    view: "Garden",
    size: 36,
    sleeps: 3,
    maxAdults: 2,
    beds: "King or twin",
    keys: 12,
    rate: 890,
    floor: "Ground & first floor, west wing",
    summary: "Panelled walls, tall French windows and the scent of the citrus walk below.",
    story:
      "Our garden rooms open onto the oldest part of the grounds, where the 1912 citrus walk still runs between clipped myrtle. Mornings are quiet here: light comes through linen sheers, and breakfast can be laid on the small stone terrace outside.",
    highlights: ["Private stone terrace on the ground floor", "Hand-loomed linen from Lyon", "Bathroom in Carrara marble"],
    amenities: ["King bed (or two singles)", "Rain shower", "Nespresso & loose-leaf teas", "Bose sound", "Air conditioning", "Daily fruit from the potager"],
    images: [
      { src: img.whiteRoom, alt: "A white panelled bedroom with tall windows and crisp linen" },
      { src: img.pillows, alt: "Morning shadow falling across white pillows" },
      { src: img.marbleBath, alt: "A marble bathroom with brass fittings" },
      { src: img.terracedGarden, alt: "Terraced gardens with cypress and dry-stone walls" },
    ],
    plan: "garden",
  },
  {
    slug: "chambre-mer",
    name: "Sea View Room",
    french: "Chambre Mer",
    kind: "Room",
    view: "Sea",
    size: 42,
    sleeps: 3,
    maxAdults: 2,
    beds: "King",
    keys: 14,
    rate: 1150,
    floor: "First to third floor, south façade",
    summary: "A wrought-iron balcony, the Baie des Anges, and nothing between you and Corsica.",
    story:
      "Every Sea View Room sits on the south façade, behind the original wrought-iron balconies. Leave the windows open at night and you fall asleep to the sea against the rocks fifty metres below.",
    highlights: ["Juliet or full balcony over the bay", "Deep soaking bath", "Turn-down with house orange-blossom water"],
    amenities: ["King bed", "Soaking bath & separate shower", "Balcony seating", "Minibar curated by Bar 1912", "Bose sound", "Air conditioning"],
    images: [
      { src: img.openWindowSea, alt: "French windows open onto the sea and pine-covered hills" },
      { src: img.creamRoom, alt: "A cream bedroom with velvet headboard and silk drapes" },
      { src: img.balustrade, alt: "A white stone balustrade above the sea" },
      { src: img.palmBath, alt: "A freestanding bathtub beside a palm" },
    ],
    plan: "sea",
  },
  {
    slug: "junior-suite-riviera",
    name: "Junior Suite Riviera",
    french: "Junior Suite Riviera",
    kind: "Suite",
    view: "Sea",
    size: 64,
    sleeps: 3,
    maxAdults: 3,
    beds: "King, sofa bed in the salon",
    keys: 8,
    rate: 1690,
    floor: "Second and third floor, corner bays",
    summary: "A corner salon with two aspects — the bay to the west, the cape's lighthouse to the east.",
    story:
      "The corner bays were the house's first suites. Each keeps its plaster lattice ceiling and a salon where the afternoon arrives twice, once through each window. A dressing room separates the bedroom from a bathroom with twin basins.",
    highlights: ["Dual-aspect corner salon", "Restored plaster lattice ceiling", "Walk-in dressing room"],
    amenities: ["King bed", "Salon with sofa bed", "Twin basins & rain shower", "Dressing room", "Balcony", "Complimentary pressing of two garments"],
    images: [
      { src: img.latticeRoom, alt: "A bedroom under a white lattice ceiling" },
      { src: img.louisChairs, alt: "Two Louis XVI chairs in blue silk against old panelling" },
      { src: img.balconyIron, alt: "A wrought-iron balcony table overlooking the harbour" },
      { src: img.robes, alt: "Two white robes on brass hooks" },
    ],
    plan: "junior",
  },
  {
    slug: "suite-belle-epoque",
    name: "Belle Époque Suite",
    french: "Suite Belle Époque",
    kind: "Suite",
    view: "Sea",
    size: 96,
    sleeps: 4,
    maxAdults: 3,
    beds: "Four-poster king",
    keys: 5,
    rate: 2650,
    floor: "Piano nobile, centre of the south façade",
    summary: "The grand floor: a four-poster, a crystal chandelier and two balconies over the sea.",
    story:
      "On the piano nobile the ceilings rise to four metres. These five suites were restored by hand over two winters — gilding, parquet de Versailles, silk walls in the house's pale celadon — and furnished with pieces found in the attics during the works.",
    highlights: ["Two balconies on the central façade", "Four-poster bed in sycamore and linen", "Marble bathroom with a bath facing the sea"],
    amenities: ["Four-poster king", "Separate salon & dining for four", "Bath with sea view", "Butler on request", "Bang & Olufsen sound", "Welcome champagne"],
    images: [
      { src: img.fourPoster, alt: "A pale four-poster bed under tall windows" },
      { src: img.chandelier, alt: "A crystal chandelier against gilded panelling" },
      { src: img.archBath, alt: "An arched bathroom window open to the sea" },
      { src: img.breakfastBed, alt: "Breakfast served on white linen in bed" },
    ],
    plan: "belle",
  },
  {
    slug: "pavillon-des-falaises",
    name: "Cliff Pavilion",
    french: "Pavillon des Falaises",
    kind: "Pavilion",
    view: "Cliff",
    size: 128,
    sleeps: 4,
    maxAdults: 4,
    beds: "King, plus a twin room",
    keys: 2,
    rate: 4200,
    floor: "Standalone, on the cliff path",
    summary: "A white pavilion on the rocks with its own plunge pool cut to the line of the horizon.",
    story:
      "Built in 1931 as the owner's summer studio, the two pavilions stand apart on the cliff path, a few minutes from the main house. Each has a garden of rosemary and olive, a plunge pool that seems to pour into the sea, and a terrace where dinner can be served by candle.",
    highlights: ["Private heated plunge pool", "Garden of olive and rosemary", "Dedicated house attendant"],
    amenities: ["King bed & second twin room", "Plunge pool & outdoor shower", "Kitchenette for private chef", "Outdoor dining for six", "Golf buggy to the main house", "In-pavilion spa treatments"],
    images: [
      { src: img.cliffPool, alt: "A plunge pool on the cliff edge above the sea" },
      { src: img.whiteTerrace, alt: "A white terrace with a view across the water" },
      { src: img.sheers, alt: "White sheers lifted by the breeze" },
      { src: img.sunlitBed, alt: "A bed in bright morning light" },
    ],
    plan: "pavilion",
  },
  {
    slug: "suite-solenne",
    name: "Suite Solenne",
    french: "Suite Solenne",
    kind: "Suite",
    view: "Sea",
    size: 240,
    sleeps: 6,
    maxAdults: 4,
    beds: "Two kings, one twin",
    keys: 1,
    rate: 9800,
    floor: "The whole top floor",
    summary: "The house's crown: the entire top floor, an arched loggia and a roof terrace for sunset.",
    story:
      "Under the copper roof runs a single suite: three bedrooms, a long salon with seven arched windows, a library, and a staircase to a private roof terrace with a dining table, a bar and the best sunset on the coast. A butler, a house car and the Riva are yours for the stay.",
    highlights: ["Private roof terrace with outdoor dining", "Butler, house car and Riva at your disposal", "Seven arched windows onto the bay"],
    amenities: ["Three bedrooms", "Library & long salon", "Private roof terrace", "Butler service", "Daily spa ritual for two", "Airport transfer included"],
    images: [
      { src: img.salon, alt: "A grand salon with tall arched windows onto palms" },
      { src: img.chandelierRoom, alt: "A white bedroom under a gilded chandelier" },
      { src: img.archBath, alt: "An arched window open to the sea" },
      { src: img.duskPool, alt: "The roof terrace pool at dusk" },
    ],
    plan: "solenne",
  },
];

export function getRoom(slug: string) {
  return rooms.find((r) => r.slug === slug);
}

/** The largest group any one room takes. */
export const partyLimits = () => ({
  adults: Math.max(1, ...rooms.map((r) => r.maxAdults)),
  children: Math.max(0, ...rooms.map((r) => r.sleeps - 1)),
});

/** How many rooms the hotel has in all. */
export const totalKeys = () => rooms.reduce((n, r) => n + r.keys, 0);

/* ------------------------------------------------------------- rate plans */

export type RatePlan = {
  id: string;
  name: string;
  description: string;
  /** percent of the nightly room rate */
  percent: number;
  /** fixed supplement per night, for inclusions */
  perNight?: number;
  /** what the supplement is called on the bill */
  supplementLabel?: string;
  minNights?: number;
  refundable: boolean;
  /** refundable rates: free to cancel until this many days before arrival */
  freeDays?: number;
  /** refundable rates: nights charged after that */
  lateNights?: number;
  /** whether guests may settle at the hotel instead of paying now */
  payAtHotel?: boolean;
  policyNote?: string;
};

export const ratePlans: RatePlan[] = [
  {
    id: "flexible",
    name: "Flexible",
    description: "Breakfast on La Terrasse, free cancellation.",
    percent: 100,
    refundable: true,
    freeDays: 14,
    lateNights: 1,
    payAtHotel: true,
  },
  {
    id: "advance",
    name: "Advance purchase",
    description: "Breakfast included. 15% less, paid at booking.",
    percent: 85,
    refundable: false,
    payAtHotel: false,
    policyNote: "Your dates can be moved once, up to 30 days before arrival. Write to us to arrange it.",
  },
  {
    id: "solenne",
    name: "L'Art de Vivre",
    description: "Breakfast, dinner at Le Belvédère once per stay, a spa ritual and arrival by car.",
    percent: 100,
    perNight: 420,
    supplementLabel: "Dinner, spa & transfer",
    minNights: 2,
    refundable: true,
    freeDays: 21,
    lateNights: 2,
    payAtHotel: true,
  },
];

/** The cancellation terms in words, from the same numbers the booking engine uses. */
export function policyText(p: RatePlan) {
  const late = p.lateNights ?? 1;
  const rule = p.refundable
    ? `Free cancellation until ${p.freeDays ?? 0} days before arrival; afterwards ${late === 1 ? "the first night is" : `${late} nights are`} charged.`
    : "Paid in full at booking and non-refundable.";
  return [rule, p.policyNote].filter(Boolean).join(" ");
}

export function getRatePlan(id: string) {
  return ratePlans.find((p) => p.id === id);
}

/* ---------------------------------------------------------------- extras */

export type Extra = {
  id: string;
  name: string;
  detail: string;
  price: number;
  unit: "stay" | "night" | "person";
  group: "Arrival" | "In your room" | "During your stay";
};

export const extras: Extra[] = [
  { id: "car", name: "Car from Nice airport", detail: "Mercedes S-Class, water and the day's papers.", price: 190, unit: "stay", group: "Arrival" },
  { id: "riva", name: "Arrive by Riva", detail: "Our 1968 Aquarama meets you at the port of Nice.", price: 680, unit: "stay", group: "Arrival" },
  { id: "heli", name: "Helicopter transfer", detail: "Nine minutes from NCE to the north lawn.", price: 1450, unit: "stay", group: "Arrival" },
  { id: "flowers", name: "Champagne & peonies", detail: "Ruinart Blanc de Blancs and flowers from the market.", price: 260, unit: "stay", group: "In your room" },
  { id: "pillow", name: "Pillow menu & sleep ritual", detail: "Chosen pillow, lavender mist, a warm infusion.", price: 45, unit: "night", group: "In your room" },
  { id: "late", name: "Late departure until 18:00", detail: "Keep the room for the afternoon.", price: 350, unit: "stay", group: "During your stay" },
  { id: "cabana", name: "Cliff cabana", detail: "A shaded cabana on the pool deck with lunch service.", price: 180, unit: "night", group: "During your stay" },
  { id: "dinner", name: "Dinner at Le Belvédère", detail: "Menu Falaise, seven courses, per guest.", price: 290, unit: "person", group: "During your stay" },
];

export function getExtra(id: string) {
  return extras.find((e) => e.id === id);
}

