export type Category = "bags" | "clothes" | "jewellery" | "accessories";
export type Occasion = "everyday" | "work" | "evening" | "travel";

/** One choice on the product page. Bags and jewellery come in colours, clothes in sizes. */
export type Option = {
  id: string;
  name: string;
  group: "Colour" | "Size";
  /** Any CSS background value. Colours only. */
  swatch?: string;
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  category: Category;
  occasions: Occasion[];
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  badge?: "New" | "Bestseller" | "Limited";
  images: string[];
  options: Option[];
  description: string;
  highlights: string[];
  /** Measurements for bags and jewellery, the size range for clothes. */
  size: string;
  /** What a bag holds, or how a garment fits. */
  fit: string;
  materials: string;
  care: string;
  stock: number;
  /** Lower = newer. Used for the "Newest" sort. */
  drop: number;
};

const u = (id: string) => `https://images.unsplash.com/${id}`;
const colour = (id: string, name: string, swatch: string): Option => ({ id, name, group: "Colour", swatch });
const size = (id: string): Option => ({ id: id.toLowerCase(), name: id, group: "Size" });

export const options = {
  burgundy: colour("burgundy", "Burgundy", "#6b2430"),
  chestnut: colour("chestnut", "Chestnut", "#8c4a35"),
  cognac: colour("cognac", "Cognac", "#b5682f"),
  mahogany: colour("mahogany", "Mahogany", "#5a2c22"),
  sand: colour("sand", "Sand", "#a5936c"),
  ivory: colour("ivory", "Ivory", "#ece4d6"),
  black: colour("black", "Black", "#1d1b1b"),
  scarlet: colour("scarlet", "Scarlet", "#b8202c"),
  oat: colour("oat", "Oat", "#cdb08c"),
  gold: colour("gold", "Gold", "#d3ab55"),
  xs: size("XS"),
  s: size("S"),
  m: size("M"),
  l: size("L"),
  xl: size("XL"),
  eu37: size("37"),
  eu38: size("38"),
  eu39: size("39"),
  eu40: size("40"),
} satisfies Record<string, Option>;

export const allOptions: Option[] = Object.values(options);

export const categories: { id: Category; name: string; plural: string; blurb: string }[] = [
  { id: "bags", name: "Bag", plural: "Bags", blurb: "Full-grain leather, cut and stitched in small numbers, made to be carried for years." },
  { id: "clothes", name: "Clothes", plural: "Clothes", blurb: "Quiet, well-cut pieces that let the bag do the talking." },
  { id: "jewellery", name: "Jewellery", plural: "Jewellery", blurb: "Small gold pieces, light enough to forget you’re wearing them." },
  { id: "accessories", name: "Accessory", plural: "Accessories", blurb: "The finishing touches, from soft knits to suede boots." },
];

export const occasions: { id: Occasion; name: string }[] = [
  { id: "everyday", name: "Every day" },
  { id: "work", name: "Work" },
  { id: "evening", name: "Evening" },
  { id: "travel", name: "Travel" },
];

const O = options;
const LEATHER_CARE = "Wipe with a soft, dry cloth and keep away from water, strong sun and heat. Use a leather conditioner now and then, and store it in its dust bag.";
const JEWELLERY_CARE = "Put jewellery on last, after perfume and cream. Take it off before water, wipe with a soft cloth and keep it in its pouch.";
const SIZES = [O.xs, O.s, O.m, O.l, O.xl];

export const products: Product[] = [
  {
    slug: "aurora-leather-tote",
    name: "Aurora Leather Tote",
    tagline: "The everyday carry-all",
    category: "bags",
    occasions: ["everyday", "work"],
    price: 350,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1624687943971-e86af76d57de"), u("photo-1637759292654-a12cb2be085e")],
    options: [O.cognac],
    description: "A soft, open tote in pull-up leather that marks and deepens as you use it. Room for a laptop, a book and whatever the day adds.",
    highlights: ["Full-grain leather that ages well", "Fits a 14-inch laptop", "Long handles that sit on the shoulder"],
    size: "36 × 34 × 12 cm",
    fit: "14-inch laptop, A4 folder, water bottle, wallet and keys",
    materials: "Full-grain pull-up leather, unlined, with solid brass rivets",
    care: LEATHER_CARE,
    stock: 14,
    drop: 4,
  },
  {
    slug: "luna-crossbody",
    name: "Luna Crossbody",
    tagline: "Small, soft and hands-free",
    category: "bags",
    occasions: ["everyday", "travel"],
    price: 220,
    rating: 0,
    reviewCount: 0,
    badge: "New",
    images: [u("photo-1718622795525-2295971921ba")],
    options: [O.cognac],
    description: "A rounded little barrel on a slim strap. It keeps your phone, cards and keys close, and leaves your hands free.",
    highlights: ["Adjustable, removable strap", "Smooth top zip", "Weighs under 400 g"],
    size: "22 × 11 × 11 cm",
    fit: "Phone, card holder, keys, lipstick and sunglasses",
    materials: "Full-grain leather, cotton lining, tarnish-resistant zip",
    care: LEATHER_CARE,
    stock: 22,
    drop: 1,
  },
  {
    slug: "celeste-evening-clutch",
    name: "Celeste Evening Clutch",
    tagline: "For the nights you travel light",
    category: "bags",
    occasions: ["evening", "work"],
    price: 180,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1749294435694-ce3c586591e6"), u("photo-1749294435697-386a322bab8d"), u("photo-1749294435693-4f39ec7e0ab2")],
    options: [O.mahogany],
    description: "A slim clutch in deep mahogany with a hand strap across the back. Neat enough for dinner, and large enough for a tablet the next morning.",
    highlights: ["Hidden hand strap", "Full-width zip", "Stands up on its own"],
    size: "28 × 19 × 4 cm",
    fit: "Phone, passport, small tablet, cards and make-up",
    materials: "Pebbled full-grain leather, suede lining, tarnish-resistant zip",
    care: LEATHER_CARE,
    stock: 18,
    drop: 5,
  },
  {
    slug: "orion-leather-backpack",
    name: "Orion Leather Backpack",
    tagline: "Structure for the long days",
    category: "bags",
    occasions: ["work", "travel"],
    price: 450,
    rating: 0,
    reviewCount: 0,
    badge: "Limited",
    images: [u("photo-1622560480654-d96214fdc887"), u("photo-1622560482379-c9813322e95a"), u("photo-1622560480605-d83c853bc5c3")],
    options: [O.burgundy, O.chestnut],
    description: "A proper backpack that still looks right with a coat. It has a padded sleeve, two side pockets and a front pocket you can reach without looking.",
    highlights: ["Padded 15-inch laptop sleeve", "Wide, shaped shoulder straps", "Made in numbered runs of 60"],
    size: "42 × 30 × 15 cm",
    fit: "15-inch laptop, change of clothes, bottle and charger",
    materials: "Waxed full-grain leather, twill lining, metal zips",
    care: LEATHER_CARE,
    stock: 6,
    drop: 2,
  },
  {
    slug: "solstice-satchel",
    name: "Solstice Satchel",
    tagline: "A little formal, never stiff",
    category: "bags",
    occasions: ["work", "everyday"],
    price: 310,
    compareAt: 360,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1691480150204-66dd1eb77391")],
    options: [O.cognac],
    description: "Two handles, a long strap and twin buckles that hold everything where you left it. The shape stays crisp, even half empty.",
    highlights: ["Carry by hand or on the shoulder", "Feet on the base", "Three inside pockets"],
    size: "34 × 26 × 13 cm",
    fit: "13-inch laptop, notebook, purse and umbrella",
    materials: "Polished full-grain leather, cotton lining, brass-tone buckles",
    care: LEATHER_CARE,
    stock: 11,
    drop: 8,
  },
  {
    slug: "vesper-half-moon-bag",
    name: "Vesper Half-Moon Bag",
    tagline: "Curved, compact, after dark",
    category: "bags",
    occasions: ["evening", "everyday"],
    price: 265,
    rating: 0,
    reviewCount: 0,
    badge: "New",
    images: [u("photo-1765114459508-2666016760af")],
    options: [O.black],
    description: "A half-moon in smooth black leather with a clasp that closes with a quiet click. Wear it long over a blazer or short under the arm.",
    highlights: ["Adjustable strap", "Magnetic clasp", "One zipped inside pocket"],
    size: "21 × 18 × 7 cm",
    fit: "Phone, card holder, keys and a small fragrance",
    materials: "Smooth full-grain leather, suede lining, gold-tone clasp",
    care: LEATHER_CARE,
    stock: 9,
    drop: 3,
  },
  {
    slug: "marlowe-top-handle",
    name: "Marlowe Top-Handle",
    tagline: "Made to look like it was handed down",
    category: "bags",
    occasions: ["everyday", "work"],
    price: 290,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1711548244653-72219aa9ac27")],
    options: [O.sand],
    description: "Undyed edges, a rounded flap and a turn-lock that feels like an old suitcase. The leather is brushed by hand, so no two look the same.",
    highlights: ["Brushed by hand", "Top handle and long strap", "Gusset opens wide"],
    size: "27 × 20 × 11 cm",
    fit: "Purse, phone, sunglasses and a paperback",
    materials: "Hand-brushed full-grain leather, cotton lining, brass-tone lock",
    care: LEATHER_CARE,
    stock: 13,
    drop: 10,
  },
  {
    slug: "perle-pleated-bag",
    name: "Perle Pleated Bag",
    tagline: "A small sculpture with a handle",
    category: "bags",
    occasions: ["evening"],
    price: 240,
    rating: 0,
    reviewCount: 0,
    badge: "Limited",
    images: [u("photo-1761646238176-b480909e6ba6")],
    options: [O.ivory],
    description: "Soft pleats gathered into a slim gold frame. We made very few, and they went quickly. Leave your email and we’ll tell you when the next run is ready.",
    highlights: ["Pleated by hand", "Slim gold-tone frame", "Made in very small numbers"],
    size: "20 × 16 × 14 cm",
    fit: "Phone, cards, keys and lipstick",
    materials: "Soft nappa leather, satin lining, gold-tone frame",
    care: LEATHER_CARE,
    stock: 0,
    drop: 9,
  },
  {
    slug: "structured-leather-weekender",
    name: "Structured Leather Weekender",
    tagline: "Two days away, nothing left behind",
    category: "bags",
    occasions: ["travel"],
    price: 480,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1479219136056-56bb6495a005")],
    options: [O.burgundy],
    description: "A roomy holdall in rich burgundy leather, with two buckled pockets at the front for the things you need on the way.",
    highlights: ["Fits most cabin limits", "Two buckled outside pockets", "Removable shoulder strap"],
    size: "50 × 28 × 24 cm",
    fit: "Two or three days of clothes, shoes and a wash bag",
    materials: "Full-grain leather, canvas lining, brass-tone hardware",
    care: LEATHER_CARE,
    stock: 7,
    drop: 12,
  },
  {
    slug: "nova-continental-wallet",
    name: "Nova Continental Wallet",
    tagline: "A place for every card",
    category: "bags",
    occasions: ["everyday", "travel"],
    price: 120,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1789110854494-196f41b1197c"), u("photo-1789110855208-f346356650df")],
    options: [O.black, O.scarlet],
    description: "A zip-around wallet with twelve card slots and a phone pocket on the outside. On short errands, it can be the only thing you take.",
    highlights: ["Twelve card slots", "Outside phone pocket", "Zip coin section"],
    size: "19 × 11 × 3 cm",
    fit: "12 cards, notes, coins, passport and phone",
    materials: "Full-grain leather, twill lining, tarnish-resistant zip",
    care: LEATHER_CARE,
    stock: 40,
    drop: 11,
  },
  {
    slug: "ivory-silk-blouse",
    name: "Ivory Silk Blouse",
    tagline: "The one that goes with everything",
    category: "clothes",
    occasions: ["work", "evening"],
    price: 185,
    rating: 0,
    reviewCount: 0,
    badge: "New",
    images: [u("photo-1704775988639-e9fe3b7d94fd")],
    options: SIZES,
    description: "A timeless blouse in pure silk with a soft drape and mother-of-pearl buttons. Tuck it into trousers for work, or into denim for the weekend.",
    highlights: ["Pure mulberry silk", "Mother-of-pearl buttons", "Loose through the sleeve"],
    size: "XS to XL",
    fit: "Relaxed fit. Take your usual size, or one down for a closer cut.",
    materials: "100% silk, mother-of-pearl buttons",
    care: "Dry clean. If you wash by hand, use cold water and a gentle detergent, don’t wring, and dry flat on a towel.",
    stock: 30,
    drop: 6,
  },
  {
    slug: "tailored-wool-trousers",
    name: "Tailored Wool Trousers",
    tagline: "High waist, wide leg, no fuss",
    category: "clothes",
    occasions: ["work", "evening"],
    price: 250,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1604136172384-b2e9c43271ec")],
    options: SIZES,
    description: "Expertly tailored in fine wool, with a high waist and a wide leg that moves when you do.",
    highlights: ["Fine wool that resists creases", "High waist with a flat front", "Deep side pockets"],
    size: "XS to XL",
    fit: "Close at the waist, wide through the leg. True to size.",
    materials: "100% wool, viscose lining to the knee",
    care: "Dry clean, or steam to refresh between wears.",
    stock: 25,
    drop: 14,
  },
  {
    slug: "flowing-linen-maxi-dress",
    name: "Flowing Linen Maxi Dress",
    tagline: "For slow days near the water",
    category: "clothes",
    occasions: ["everyday", "travel"],
    price: 275,
    rating: 0,
    reviewCount: 0,
    badge: "New",
    images: [u("photo-1789145508216-ade0a26d518a")],
    options: SIZES,
    description: "Effortless in washed linen, with a gathered neckline you can wear on or off the shoulder and a tiered skirt that catches the wind.",
    highlights: ["Washed linen, soft from day one", "On or off the shoulder", "Tiered skirt"],
    size: "XS to XL",
    fit: "Easy fit with a stretch waist. True to size.",
    materials: "100% linen",
    care: "Machine wash cold on gentle and dry in the shade. Iron while damp, or don’t.",
    stock: 15,
    drop: 7,
  },
  {
    slug: "soft-cashmere-sweater",
    name: "Soft Cashmere Sweater",
    tagline: "Warmth without the weight",
    category: "clothes",
    occasions: ["everyday"],
    price: 320,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: [u("photo-1667586680656-6b8e381cddb5")],
    options: SIZES,
    description: "A crew neck in soft Mongolian cashmere, knitted a little loose so it slips on over anything.",
    highlights: ["Mongolian cashmere", "Ribbed cuffs and hem", "Gets softer with wear"],
    size: "XS to XL",
    fit: "Relaxed fit. Take one size down for a neater shape.",
    materials: "100% cashmere",
    care: "Hand wash cold with wool detergent, press in a towel and dry flat.",
    stock: 40,
    drop: 15,
  },
  {
    slug: "classic-trench-coat",
    name: "Classic Trench Coat",
    tagline: "The coat you stop thinking about",
    category: "clothes",
    occasions: ["everyday", "work", "travel"],
    price: 550,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1617733401065-c7bdf0b33417")],
    options: SIZES,
    description: "A modern take on the trench in water-resistant cotton gabardine, double-breasted, with a belt that gives it a waist.",
    highlights: ["Water-resistant gabardine", "Double-breasted front", "Belt at the waist"],
    size: "XS to XL",
    fit: "Roomy enough for a sweater underneath. True to size.",
    materials: "100% cotton gabardine, viscose lining",
    care: "Dry clean. Brush off dry mud, never rub it.",
    stock: 20,
    drop: 16,
  },
  {
    slug: "high-waisted-straight-denim",
    name: "High-Waisted Straight Denim",
    tagline: "Straight leg, soft from the start",
    category: "clothes",
    occasions: ["everyday", "travel"],
    price: 160,
    compareAt: 190,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1602293589930-45aad59ba3ab")],
    options: SIZES,
    description: "Organic cotton jeans with a flattering high rise and a classic straight leg, washed until they feel like old favourites.",
    highlights: ["Organic cotton", "High rise", "Classic straight leg"],
    size: "XS to XL",
    fit: "Snug at the waist, straight from the hip. Go up if you’re between sizes.",
    materials: "99% organic cotton, 1% elastane",
    care: "Wash cold and inside out, not too often. Hang to dry.",
    stock: 50,
    drop: 18,
  },
  {
    slug: "minimalist-gold-hoops",
    name: "Minimalist Gold Hoops",
    tagline: "The pair you never take off",
    category: "jewellery",
    occasions: ["everyday", "work", "evening"],
    price: 95,
    rating: 0,
    reviewCount: 0,
    badge: "Bestseller",
    images: ["/images/craft-jewelry-detail-1080.webp"],
    options: [O.gold],
    description: "Subtle hoops with a soft shine, light enough for every day and just bold enough for the evening.",
    highlights: ["14k gold plated", "Nickel-free posts", "Weigh 3 g each"],
    size: "18 mm across",
    fit: "Pierced ears, with a hinged click closure",
    materials: "14k gold plate over sterling silver",
    care: JEWELLERY_CARE,
    stock: 60,
    drop: 13,
  },
  {
    slug: "petit-coeur-necklace",
    name: "Petit Cœur Necklace",
    tagline: "A small heart on a fine chain",
    category: "jewellery",
    occasions: ["everyday", "evening"],
    price: 110,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1708222169031-590f016d7451")],
    options: [O.gold],
    description: "A rounded gold heart that slides freely on its chain. Easy to give, and hard to give away.",
    highlights: ["14k gold plated", "Adjusts from 40 to 45 cm", "Comes in a gift pouch"],
    size: "40–45 cm chain, 9 mm heart",
    fit: "Sits at the collarbone, or just below on the longer loop",
    materials: "14k gold plate over sterling silver",
    care: JEWELLERY_CARE,
    stock: 35,
    drop: 17,
  },
  {
    slug: "ligne-herringbone-chain",
    name: "Ligne Herringbone Chain",
    tagline: "One clean line of gold",
    category: "jewellery",
    occasions: ["evening", "work"],
    price: 140,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1616837874254-8d5aaa63e273")],
    options: [O.gold],
    description: "A flat herringbone chain that lies close to the skin and catches the light as you turn.",
    highlights: ["Lies completely flat", "14k gold plated", "Lobster clasp"],
    size: "42 cm, 4 mm wide",
    fit: "Sits at the base of the neck",
    materials: "14k gold plate over sterling silver",
    care: `${JEWELLERY_CARE} Lay it flat, because a herringbone chain can kink.`,
    stock: 24,
    drop: 19,
  },
  {
    slug: "chunky-knit-wrap",
    name: "Chunky Knit Wrap",
    tagline: "A blanket that passes for a scarf",
    category: "accessories",
    occasions: ["everyday", "travel"],
    price: 150,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1678801868975-32786ae5aeeb")],
    options: [O.oat],
    description: "An oversized wrap in a soft wool and alpaca blend. Wear it round your neck, over your shoulders, or across your knees on a long flight.",
    highlights: ["Wool and alpaca blend", "Knitted by hand", "Big enough for two"],
    size: "190 × 55 cm",
    fit: "One size",
    materials: "70% wool, 30% alpaca",
    care: "Hand wash cold, press in a towel and dry flat. Don’t hang it.",
    stock: 16,
    drop: 20,
  },
  {
    slug: "suede-ankle-boots",
    name: "Suede Ankle Boots",
    tagline: "Small heel, long life",
    category: "accessories",
    occasions: ["everyday", "work", "evening"],
    price: 380,
    rating: 0,
    reviewCount: 0,
    images: [u("photo-1574413230119-f302e1c9035d")],
    options: [O.eu37, O.eu38, O.eu39, O.eu40],
    description: "Supple black suede with a pointed toe and a heel you can walk in all day.",
    highlights: ["Soft suede upper", "6 cm heel", "Side zip"],
    size: "EU 37 to 40",
    fit: "True to size. Take the larger one if you’re between sizes.",
    materials: "Suede upper, leather lining, rubber-tipped heel",
    care: "Brush with a suede brush and use a protector spray before the first wear. Keep dry.",
    stock: 22,
    drop: 21,
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCategory(id: Category) {
  return categories.find((c) => c.id === id)!;
}

export function getOccasion(id: Occasion) {
  return occasions.find((o) => o.id === id)!;
}

/** Clothes and boots can't go in the bag until someone picks a size. */
export const needsSize = (p: Product) => p.options.length > 1 && p.options[0].group === "Size";

/** Pieces from other ranges that suit the same occasions, for "Complete the look". */
export function completeTheLook(product: Product, limit = 4) {
  const shared = (p: Product) => p.occasions.filter((o) => product.occasions.includes(o)).length;
  const picks: Product[] = [];
  const pool = products
    .filter((p) => p.slug !== product.slug && p.stock > 0 && shared(p) > 0)
    .sort((a, b) => shared(b) - shared(a) || a.drop - b.drop);
  // One from each other range first, so the look isn't four coats.
  for (const c of categories) {
    const hit = c.id !== product.category && pool.find((p) => p.category === c.id);
    if (hit) picks.push(hit);
  }
  for (const p of [...pool, ...products.filter((x) => x.slug !== product.slug)]) if (!picks.includes(p)) picks.push(p);
  return picks.slice(0, limit);
}
