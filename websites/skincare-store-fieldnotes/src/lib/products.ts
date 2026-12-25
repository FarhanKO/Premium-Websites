export type Category = "face" | "body" | "sets";
export type Step = "cleanse" | "nourish" | "protect";

export type Scent = {
  id: string;
  name: string;
  /** Any CSS background value, so mixed scents can use a gradient. */
  swatch: string;
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  category: Category;
  /** Where it belongs in the three-step ritual. */
  steps: Step[];
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  badge?: "New" | "Bestseller" | "Small batch";
  images: string[];
  scents: Scent[];
  description: string;
  highlights: string[];
  size: string;
  goodFor: string;
  ingredients: string;
  howToUse: string;
  stock: number;
  /** Lower = newer. Used for the "Newest" sort. */
  drop: number;
};

const u = (id: string) => `https://images.unsplash.com/${id}`;

export const scents = {
  none: { id: "none", name: "Fragrance-free", swatch: "#e9e3d6" },
  chamomile: { id: "chamomile", name: "Wild chamomile", swatch: "radial-gradient(circle,#d9a93f 34%,#fbf8ee 38%)" },
  lavender: { id: "lavender", name: "Dried lavender", swatch: "#8f86a8" },
  olive: { id: "olive", name: "Olive leaf", swatch: "#7c8758" },
  rose: { id: "rose", name: "Garden rose", swatch: "#c78a83" },
  oat: { id: "oat", name: "Oat & honey", swatch: "#d2ad72" },
  cedar: { id: "cedar", name: "Cedar & moss", swatch: "linear-gradient(135deg,#8a6a4d 50%,#5b6b51 50%)" },
} satisfies Record<string, Scent>;

export const categories: { id: Category; name: string; plural: string; blurb: string }[] = [
  { id: "face", name: "Face", plural: "Face", blurb: "Gentle, plant-based care for morning and evening." },
  { id: "body", name: "Body", plural: "Body", blurb: "Balms, bars and washes for everything below the chin." },
  { id: "sets", name: "Ritual set", plural: "Ritual sets", blurb: "The pieces that work well together, already paired up." },
];

export const steps: { id: Step; name: string; title: string; description: string; glyph: string; art: string }[] = [
  {
    id: "cleanse",
    name: "Cleanse",
    title: "Make space.",
    description: "A gentle cleanse to leave the day behind and make room for what’s next.",
    glyph: "✳",
    art: "radial-gradient(circle at 50% 44%,#b9a77d,#697764 78%)",
  },
  {
    id: "nourish",
    name: "Nourish",
    title: "Give back.",
    description: "Thoughtful botanicals and a little hydration, right where you need it.",
    glyph: "❋",
    art: "radial-gradient(circle at 53% 42%,#d5b58f,#9f705e 78%)",
  },
  {
    id: "protect",
    name: "Protect",
    title: "Step softly.",
    description: "Seal in the good stuff, then take that fresh-faced feeling with you.",
    glyph: "✺",
    art: "radial-gradient(circle at 50% 44%,#b4c2a5,#697458 78%)",
  },
];

const S = scents;

export const products: Product[] = [
  {
    slug: "dew-day-cleanser",
    name: "Dew Day Cleanser",
    tagline: "A soft gel for the start and end of the day",
    category: "face",
    steps: ["cleanse"],
    price: 28,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1645567455251-334ed4702f9b")],
    scents: [S.none, S.chamomile],
    description: "A low-foam gel that lifts away sunscreen, make-up and the day itself, then rinses clean without that tight feeling. It comes in a ribbed glass pump you can keep and refill.",
    highlights: ["Low foam, rinses clean", "Refillable glass pump", "Suits morning and evening"],
    size: "120 ml / 4 fl oz",
    goodFor: "All skin types, including dry",
    ingredients: "Water, glycerin, coco-glucoside, aloe leaf juice, chamomile flower extract, oat kernel extract, citric acid.",
    howToUse: "Massage one or two pumps over damp skin for a minute, then rinse with lukewarm water and pat dry.",
    stock: 46,
    drop: 7,
  },
  {
    slug: "meadow-face-oil",
    name: "Meadow Face Oil",
    tagline: "Six cold-pressed oils and nothing else",
    category: "face",
    steps: ["nourish", "protect"],
    price: 38,
    rating: 0,
    reviewCount: 0,
    badge: "Small batch",
    images: [u("photo-1793539267098-43390cb7ba2e"), u("photo-1793100123518-03651c9c40d0")],
    scents: [S.olive, S.rose],
    description: "A light, quick-sinking oil pressed from olives, seeds and rosehips. Three drops are enough for face and neck, so one small bottle lasts a season.",
    highlights: ["Six oils, no fillers", "Sinks in within a minute", "Amber glass keeps it fresh"],
    size: "30 ml / 1 fl oz",
    goodFor: "Dry, normal and combination skin",
    ingredients: "Olive fruit oil, sunflower seed oil, jojoba seed oil, rosehip seed oil, evening primrose oil, vitamin E (tocopherol).",
    howToUse: "Warm three drops between your palms and press into slightly damp skin, morning or night.",
    stock: 24,
    drop: 5,
  },
  {
    slug: "cloud-soft-cream",
    name: "Cloud Soft Cream",
    tagline: "Everyday moisture that feels like nothing at all",
    category: "face",
    steps: ["nourish", "protect"],
    price: 34,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1655717676040-26209d5b9884")],
    scents: [S.none, S.oat],
    description: "A whipped cream of oat milk, shea and squalane. Rich enough for winter mornings, light enough to wear under everything else.",
    highlights: ["Whipped, not greasy", "Sits well under make-up", "Recyclable glass jar"],
    size: "50 ml / 1.7 fl oz",
    goodFor: "Normal, dry and easily upset skin",
    ingredients: "Water, oat kernel milk, shea butter, squalane (olive), glycerin, cetearyl alcohol, vitamin E (tocopherol).",
    howToUse: "Smooth a hazelnut-sized amount over face and neck after cleansing or after an oil.",
    stock: 52,
    drop: 6,
  },
  {
    slug: "quiet-hands-balm",
    name: "Quiet Hands Balm",
    tagline: "For hands that do a lot",
    category: "body",
    steps: ["protect"],
    price: 22,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1612630711787-ee1db6be22ea"), u("photo-1612630711966-6cf62079234e")],
    scents: [S.lavender, S.cedar, S.none],
    description: "A firm balm that melts on contact and stays put through gardening, dishes and typing. Keep one by the sink and one by the bed.",
    highlights: ["A little goes far", "Works on elbows and heels too", "Oak lid, amber jar"],
    size: "60 ml / 2 fl oz",
    goodFor: "Dry hands, elbows and heels",
    ingredients: "Sunflower seed oil, beeswax, shea butter, calendula flower extract, lavender oil (scented versions), vitamin E (tocopherol).",
    howToUse: "Rub a small scoop between your palms until it melts, then work into hands and cuticles.",
    stock: 38,
    drop: 9,
  },
  {
    slug: "wildflower-face-mist",
    name: "Wildflower Face Mist",
    tagline: "A cool pause at any hour",
    category: "face",
    steps: ["nourish"],
    price: 26,
    rating: 0,
    reviewCount: 0,
    badge: "New",
    images: [u("photo-1794159574145-ae32afe2d2d6")],
    scents: [S.chamomile, S.rose],
    description: "Flower water in a very fine mist. Use it after cleansing so cream spreads further, or at your desk when the afternoon gets long.",
    highlights: ["Extra-fine spray", "Alcohol-free", "Good before oil or cream"],
    size: "100 ml / 3.4 fl oz",
    goodFor: "All skin types",
    ingredients: "Chamomile flower water, rose flower water, aloe leaf juice, glycerin, citric acid.",
    howToUse: "Close your eyes and mist from arm’s length. Follow with oil or cream while skin is still damp.",
    stock: 31,
    drop: 1,
  },
  {
    slug: "slow-sunday-set",
    name: "Slow Sunday Set",
    tagline: "The whole shelf, for an unhurried morning",
    category: "sets",
    steps: ["cleanse", "nourish", "protect"],
    price: 78,
    compareAt: 92,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1636740599648-ae84f705fc2e")],
    scents: [S.chamomile, S.none],
    description: "Everything for a slow start: cleanser, mist, face oil and cream in travel-friendly sizes, wrapped in a cotton pouch. A good first order and an easy gift.",
    highlights: ["Four pieces in one box", "Cotton pouch included", "Easy to give, easy to pack"],
    size: "Four pieces, 15–60 ml each",
    goodFor: "First orders and gifts",
    ingredients: "Contains Dew Day Cleanser, Wildflower Face Mist, Meadow Face Oil and Cloud Soft Cream. See each product for its full list.",
    howToUse: "Cleanse, mist, press in two drops of oil, then finish with cream.",
    stock: 18,
    drop: 4,
  },
  {
    slug: "night-garden-serum",
    name: "Night Garden Serum",
    tagline: "The last thing before the light goes out",
    category: "face",
    steps: ["nourish"],
    price: 42,
    rating: 0,
    reviewCount: 0,
    badge: "New",
    images: [u("photo-1793100123530-91653f4ef0a1"), u("photo-1793100123511-755a0499b1fb")],
    scents: [S.lavender, S.none],
    description: "A silky overnight serum with lavender water and squalane. It leaves skin soft by morning and makes the end of the day smell like a garden.",
    highlights: ["Made for evenings", "Silky, never sticky", "Layers under cream"],
    size: "30 ml / 1 fl oz",
    goodFor: "Normal and dry skin",
    ingredients: "Lavender flower water, squalane (olive), glycerin, sodium hyaluronate, marshmallow root extract, citric acid.",
    howToUse: "In the evening, smooth half a dropper over clean skin. Wait a minute, then add cream if you like.",
    stock: 7,
    drop: 2,
  },
  {
    slug: "first-light-drops",
    name: "First Light Drops",
    tagline: "A bright, weightless start",
    category: "face",
    steps: ["nourish"],
    price: 36,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1793539267095-5798946eea27"), u("photo-1793539267230-fb7484cb5806")],
    scents: [S.none],
    description: "A water-light serum for mornings, with sea-buckthorn and aloe. It sinks in while the kettle boils.",
    highlights: ["Water-light texture", "Fragrance-free", "Two drops are enough"],
    size: "30 ml / 1 fl oz",
    goodFor: "All skin types, including oily",
    ingredients: "Water, aloe leaf juice, glycerin, sea-buckthorn fruit extract, sodium hyaluronate, xanthan gum, citric acid.",
    howToUse: "Pat two drops over clean skin in the morning, before cream and sunscreen.",
    stock: 29,
    drop: 3,
  },
  {
    slug: "linen-soap-bar",
    name: "Linen Soap Bar",
    tagline: "Plain, white and wonderfully gentle",
    category: "body",
    steps: ["cleanse"],
    price: 12,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1618840152526-92682643af2d"), u("photo-1607006344152-62699f97b42c")],
    scents: [S.none, S.olive],
    description: "An olive-oil bar, cut by hand and cured for six weeks so it lasts longer in the dish. Good for hands, body and the occasional silk scarf.",
    highlights: ["Cured for six weeks", "Creamy, mild lather", "Paper wrap only"],
    size: "110 g / 3.9 oz",
    goodFor: "Hands and body, all skin types",
    ingredients: "Sodium olivate, sodium cocoate, water, glycerin, shea butter, olive leaf powder (Olive leaf version).",
    howToUse: "Lather in wet hands and rinse. Let it dry between uses and it will last around six weeks.",
    stock: 84,
    drop: 10,
  },
  {
    slug: "hedgerow-soap-quartet",
    name: "Hedgerow Soap Quartet",
    tagline: "Four bars, four corners of the garden",
    category: "sets",
    steps: ["cleanse"],
    price: 40,
    compareAt: 48,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1618840313409-66c0d92d6f26"), u("photo-1607006344380-b6775a0824a7")],
    scents: [S.cedar],
    description: "One plain bar, one with rose clay, one with poppy seed and one with charcoal and cedar. Every bar is cut by hand, so no two sets look quite the same.",
    highlights: ["Four hand-cut bars", "Coloured with clay and plants", "Boxed and ready to give"],
    size: "4 × 110 g / 3.9 oz",
    goodFor: "Sharing, or a very tidy bathroom",
    ingredients: "Sodium olivate, sodium cocoate, water, glycerin, shea butter, rose clay, poppy seeds, charcoal powder, cedarwood oil.",
    howToUse: "Lather in wet hands and rinse. The poppy seed bar gives a light scrub, so keep it for the body.",
    stock: 16,
    drop: 8,
  },
  {
    slug: "after-rain-body-oil",
    name: "After Rain Body Oil",
    tagline: "Best on skin that’s still a little wet",
    category: "body",
    steps: ["nourish", "protect"],
    price: 32,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1793100123514-0396f06a0474"), u("photo-1793100123550-1f5d5138df9a")],
    scents: [S.cedar, S.lavender],
    description: "A dry-touch oil for straight after the shower. It spreads easily over damp skin and leaves a soft finish that won’t mark your clothes.",
    highlights: ["Dry-touch finish", "Made for damp skin", "Dropper for tidy pouring"],
    size: "100 ml / 3.4 fl oz",
    goodFor: "Dry and normal skin",
    ingredients: "Sunflower seed oil, jojoba seed oil, apricot kernel oil, cedarwood oil or lavender oil, vitamin E (tocopherol).",
    howToUse: "Smooth a few drops at a time over damp arms and legs. Take care, floors can get slippery.",
    stock: 0,
    drop: 11,
  },
  {
    slug: "bathroom-shelf-trio",
    name: "Bathroom Shelf Trio",
    tagline: "Mist, oil and cream in matching dark glass",
    category: "sets",
    steps: ["nourish", "protect"],
    price: 88,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1672062519525-5c04bfaefea3"), u("photo-1624454002302-36b824d7bd0a")],
    scents: [S.rose, S.none],
    description: "Our three most repeated orders in full sizes and matching dark glass. Mist first, then oil, then cream, and you’re out the door.",
    highlights: ["Three full sizes", "Matching dark glass", "A complete daily routine"],
    size: "100 ml, 30 ml and 50 ml",
    goodFor: "Anyone who likes a tidy shelf",
    ingredients: "Contains Wildflower Face Mist, Meadow Face Oil and Cloud Soft Cream. See each product for its full list.",
    howToUse: "Mist clean skin, press in three drops of oil, then smooth over the cream.",
    stock: 21,
    drop: 12,
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCategory(id: Category) {
  return categories.find((c) => c.id === id)!;
}

export function getStep(id: Step) {
  return steps.find((s) => s.id === id)!;
}

export function relatedProducts(product: Product, limit = 4) {
  return products
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({
      p,
      score: (p.category === product.category ? 3 : 0) + p.steps.filter((s) => product.steps.includes(s)).length - (p.stock === 0 ? 4 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.p.drop - b.p.drop)
    .slice(0, limit)
    .map(({ p }) => p);
}

export const allScents: Scent[] = Object.values(scents);
