export type Category = "pendant" | "table" | "floor" | "wall" | "desk";
export type Room = "living" | "dining" | "bedroom" | "workspace" | "hallway" | "kitchen";
export type ShadeProfile = "dome" | "cone" | "bell" | "globe";

export type Finish = {
  id: string;
  name: string;
  /** Any CSS background value, so mixed finishes can use a gradient. */
  swatch: string;
  /** Material colour for the 3D viewer. */
  hex: string;
  metal?: boolean;
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  category: Category;
  rooms: Room[];
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  badge?: "New" | "Bestseller" | "Limited";
  images: string[];
  finishes: Finish[];
  designer: string;
  description: string;
  highlights: string[];
  dimensions: string;
  materials: string;
  bulb: string;
  stock: number;
  /** Lower = newer. Used for the "Newest" sort. */
  drop: number;
  /** Products with a profile get an interactive 3D view. */
  model?: ShadeProfile;
};

const u = (id: string) => `https://images.unsplash.com/${id}`;

export const finishes = {
  black: { id: "black", name: "Matte Black", swatch: "#1f1d1b", hex: "#24211e" },
  brass: { id: "brass", name: "Brushed Brass", swatch: "linear-gradient(135deg,#d9b77a,#9c7a45)", hex: "#b8935a", metal: true },
  chalk: { id: "chalk", name: "Chalk White", swatch: "#ece6db", hex: "#e8e1d4" },
  sage: { id: "sage", name: "Sage", swatch: "#8e9a82", hex: "#8b977f" },
  rust: { id: "rust", name: "Terracotta", swatch: "#b5583a", hex: "#b0563a" },
  oak: { id: "oak", name: "Natural Oak", swatch: "#c79e6e", hex: "#c39a6b" },
  walnut: { id: "walnut", name: "Smoked Walnut", swatch: "#5a3e2b", hex: "#5a3e2b" },
  chrome: { id: "chrome", name: "Polished Chrome", swatch: "linear-gradient(135deg,#f1f2f4,#9ea3aa)", hex: "#c9ccd0", metal: true },
  opal: { id: "opal", name: "Opal Glass", swatch: "radial-gradient(circle at 35% 35%,#fffdf8,#e6dfd2)", hex: "#f4f0e8" },
  graphite: { id: "graphite", name: "Graphite", swatch: "#5d6066", hex: "#5d6066" },
  concrete: { id: "concrete", name: "Raw Concrete", swatch: "#9b968e", hex: "#9b968e" },
  red: { id: "red", name: "Signal Red", swatch: "#b8322a", hex: "#b8322a" },
  sorbet: { id: "sorbet", name: "Sorbet Mix", swatch: "conic-gradient(#e9b949,#d9734e,#7fa38a,#e7d6c1,#e9b949)", hex: "#d9734e" },
} satisfies Record<string, Finish>;

export const categories: { id: Category; name: string; plural: string; blurb: string }[] = [
  { id: "pendant", name: "Pendant", plural: "Pendants", blurb: "Hung low over tables and islands." },
  { id: "table", name: "Table lamp", plural: "Table lamps", blurb: "Pools of light for side tables and sideboards." },
  { id: "floor", name: "Floor lamp", plural: "Floor lamps", blurb: "Tall, quiet corners of light." },
  { id: "wall", name: "Wall light", plural: "Wall lights", blurb: "Sconces for halls, beds and reading nooks." },
  { id: "desk", name: "Desk lamp", plural: "Desk lamps", blurb: "Task light that keeps up with you." },
];

export const rooms: { id: Room; name: string; image: string; description: string }[] = [
  { id: "living", name: "Living room", image: u("photo-1773098587088-f0a3aaab48a8"), description: "Layered, low and warm" },
  { id: "dining", name: "Dining", image: u("photo-1656403002413-2ac6137237d6"), description: "Light that gathers people" },
  { id: "bedroom", name: "Bedroom", image: u("photo-1532344214108-1b6d425db572"), description: "Soft enough to read by" },
  { id: "workspace", name: "Workspace", image: u("photo-1761323612470-b8de857169e1"), description: "Focused, glare-free task light" },
  { id: "hallway", name: "Hallway", image: u("photo-1763142106375-fb47c275ed45"), description: "A warm first impression" },
  { id: "kitchen", name: "Kitchen", image: u("photo-1556912167-f556f1f39fdf"), description: "Bright where it counts" },
];

const F = finishes;

export const products: Product[] = [
  // Pendants
  {
    slug: "dusk-dome-pendant",
    name: "Dusk Dome Pendant",
    tagline: "Our signature spun-aluminium dome",
    category: "pendant",
    rooms: ["dining", "kitchen", "living"],
    price: 320,
    rating: 4.9,
    reviewCount: 214,
    badge: "Bestseller",
    images: [u("photo-1592622515232-6e3e2a0d3d9a"), u("photo-1604610728890-6f4b631ed081"), u("photo-1590003689662-0773d48b6417")],
    finishes: [F.black, F.brass, F.chalk, F.sage],
    designer: "Studio Lanterne",
    description:
      "A wide, shallow dome spun from a single sheet of aluminium, then hand-finished and lined in reflective white so every lumen is thrown down onto the table. The diffuser hides the bulb from every seated angle.",
    highlights: ["Glare-free opal diffuser", "Dimmable on standard dimmers", "Adjustable 2.5 m fabric cord"],
    dimensions: "Ø 40 cm × H 22 cm",
    materials: "Spun aluminium, powder-coat finish, opal acrylic",
    bulb: "E26 LED, 8 W, 2700 K (included)",
    stock: 42,
    drop: 4,
    model: "dome",
  },
  {
    slug: "orbit-opal-pendant",
    name: "Orbit Opal Pendant",
    tagline: "A hand-blown moon on a slim cord",
    category: "pendant",
    rooms: ["living", "bedroom", "hallway"],
    price: 280,
    rating: 4.7,
    reviewCount: 96,
    images: [u("photo-1513506003901-1e6a229e2d15"), u("photo-1565814329452-e1efa11c5b89")],
    finishes: [F.opal, F.brass],
    designer: "Ines Varga",
    description:
      "Mouth-blown opal glass, acid-etched for an even, shadowless glow. Lit, it reads as a soft full moon; unlit, as a pale sculptural sphere.",
    highlights: ["Mouth-blown opal glass", "Even 360° glow", "Brass or white ceiling canopy"],
    dimensions: "Ø 30 cm",
    materials: "Opal glass, brass fittings",
    bulb: "E26 LED globe, 6 W, 2700 K",
    stock: 18,
    drop: 9,
    model: "globe",
  },
  {
    slug: "trio-brass-cluster",
    name: "Trio Brass Cluster",
    tagline: "Three staggered shades on one canopy",
    category: "pendant",
    rooms: ["dining", "kitchen"],
    price: 540,
    compareAt: 620,
    rating: 4.8,
    reviewCount: 61,
    badge: "Limited",
    images: [u("photo-1568482224714-7843360d588a")],
    finishes: [F.brass],
    designer: "Studio Lanterne",
    description:
      "Three solid-brass shades hung at staggered drops from a single linear canopy. Made for long tables, islands and double-height stairwells.",
    highlights: ["Each drop adjusts independently", "Unlacquered brass patinas with time", "Single junction box install"],
    dimensions: "Canopy 90 cm · shades Ø 18 cm",
    materials: "Solid brass, braided cotton cord",
    bulb: "3 × E12 LED, 4 W, 2700 K",
    stock: 6,
    drop: 3,
  },
  {
    slug: "prism-cluster-pendant",
    name: "Prism Cluster Pendant",
    tagline: "Four colours, one warm glow",
    category: "pendant",
    rooms: ["kitchen", "dining"],
    price: 460,
    rating: 4.6,
    reviewCount: 38,
    badge: "New",
    images: [u("photo-1568563094147-ae8eb3a8a3c0")],
    finishes: [F.sorbet],
    designer: "Mae Okafor",
    description:
      "A playful cluster of four powder-coated shades in saffron, terracotta, sage and bone. Lit together, the colours mix into a sunset over the table.",
    highlights: ["Four colourways included", "Cluster or hang in a row", "Low-glare deep shades"],
    dimensions: "Shades Ø 16 cm · drop up to 2 m",
    materials: "Powder-coated steel, fabric cord",
    bulb: "4 × E12 LED, 4 W, 2700 K",
    stock: 14,
    drop: 1,
  },
  {
    slug: "filament-drop-pendant",
    name: "Filament Drop Pendant",
    tagline: "The bare-bulb essential",
    category: "pendant",
    rooms: ["kitchen", "hallway", "workspace"],
    price: 140,
    rating: 4.5,
    reviewCount: 182,
    images: [u("photo-1559924508-1461423083c5"), u("photo-1560851668-e96ae9cfe945")],
    finishes: [F.black, F.brass],
    designer: "Studio Lanterne",
    description:
      "A machined socket, a cloth cord and an amber filament bulb, nothing else. Hang one alone or run five down a corridor.",
    highlights: ["Amber-tinted LED filament", "Machined metal socket", "Ships with ceiling rose"],
    dimensions: "Socket Ø 4 cm · cord 2 m",
    materials: "Machined aluminium, cotton cord",
    bulb: "E26 LED filament, 4 W, 2200 K (included)",
    stock: 64,
    drop: 14,
  },
  {
    slug: "noir-cone-pendant",
    name: "Noir Cone Pendant",
    tagline: "Sharp light for kitchen islands",
    category: "pendant",
    rooms: ["kitchen", "dining"],
    price: 190,
    rating: 4.7,
    reviewCount: 143,
    images: [u("photo-1512418408532-5445158b1445"), u("photo-1540932239986-30128078f3c5")],
    finishes: [F.black, F.chalk, F.rust],
    designer: "Jonas Lind",
    description:
      "A tall, narrow cone that throws a tight, bright circle of light. We recommend three in a row over a 2-metre island.",
    highlights: ["Focused 40° beam", "Hides the bulb from every seat", "Sold individually"],
    dimensions: "Ø 20 cm × H 32 cm",
    materials: "Spun steel, powder-coat finish",
    bulb: "E26 LED, 8 W, 2700 K",
    stock: 37,
    drop: 7,
    model: "cone",
  },
  {
    slug: "hearth-bell-pendant",
    name: "Hearth Bell Pendant",
    tagline: "A flared bell with a soft lip",
    category: "pendant",
    rooms: ["hallway", "living", "dining"],
    price: 240,
    rating: 4.8,
    reviewCount: 72,
    images: [u("photo-1628752039723-35fd10d4ffcd")],
    finishes: [F.black, F.rust, F.sage],
    designer: "Ines Varga",
    description:
      "A traditional bell silhouette with a hand-rolled lip. Warm, generous light for entryways and the end of a dining table.",
    highlights: ["Hand-rolled rim", "White enamel interior", "Works on sloped ceilings"],
    dimensions: "Ø 32 cm × H 28 cm",
    materials: "Spun steel, enamel interior",
    bulb: "E26 LED, 8 W, 2700 K",
    stock: 22,
    drop: 6,
    model: "bell",
  },

  // Table lamps
  {
    slug: "morel-table-lamp",
    name: "Morel Table Lamp",
    tagline: "A mushroom cap in linen and walnut",
    category: "table",
    rooms: ["living", "bedroom"],
    price: 210,
    rating: 4.8,
    reviewCount: 305,
    badge: "Bestseller",
    images: [u("photo-1517991104123-1d56a6e81ed9")],
    finishes: [F.walnut, F.chalk],
    designer: "Mae Okafor",
    description:
      "A soft linen cap over a turned walnut stem. It sits low and glows through the shade, ideal for side tables and bedside reading.",
    highlights: ["Touch dimmer with 3 levels", "Turned solid walnut", "Washable linen shade"],
    dimensions: "Ø 32 cm × H 38 cm",
    materials: "Solid walnut, Belgian linen",
    bulb: "E26 LED, 6 W, 2700 K (included)",
    stock: 51,
    drop: 10,
  },
  {
    slug: "grove-oak-lamp",
    name: "Grove Oak Lamp",
    tagline: "Solid oak base, paper-light glow",
    category: "table",
    rooms: ["living", "workspace"],
    price: 260,
    rating: 4.7,
    reviewCount: 48,
    badge: "New",
    images: [u("photo-1769255119650-f658d3dbc397"), u("photo-1753932847231-7949af383b98")],
    finishes: [F.oak, F.walnut],
    designer: "Jonas Lind",
    description:
      "A block of FSC-certified oak, oiled by hand, carrying a translucent shade. Heavy enough to stay put, light enough to move between rooms.",
    highlights: ["FSC-certified oak", "In-line dimmer", "USB-C charging port in base"],
    dimensions: "W 18 cm × H 45 cm",
    materials: "Solid oak, rice-paper shade",
    bulb: "E26 LED, 6 W, 2700 K",
    stock: 26,
    drop: 2,
  },
  {
    slug: "cumulus-bedside-lamp",
    name: "Cumulus Bedside Lamp",
    tagline: "A small cloud for the nightstand",
    category: "table",
    rooms: ["bedroom"],
    price: 160,
    rating: 4.6,
    reviewCount: 129,
    images: [u("photo-1773895314378-61929a946fcc"), u("photo-1552858725-2758b5fb1286")],
    finishes: [F.chalk, F.sage],
    designer: "Studio Lanterne",
    description:
      "A rounded ceramic body and a short pleated shade, sized for nightstands. The warm-dim LED gets warmer as you turn it down, like a candle.",
    highlights: ["Warm-dim LED (2700→2000 K)", "Glazed stoneware base", "Cord switch"],
    dimensions: "Ø 24 cm × H 34 cm",
    materials: "Glazed stoneware, cotton shade",
    bulb: "Integrated warm-dim LED, 5 W",
    stock: 3,
    drop: 11,
  },
  {
    slug: "atelier-table-lamp",
    name: "Atelier Table Lamp",
    tagline: "Polished brass for the sideboard",
    category: "table",
    rooms: ["living", "hallway"],
    price: 340,
    rating: 4.9,
    reviewCount: 57,
    images: [u("photo-1542728928-1413d1894ed1")],
    finishes: [F.brass],
    designer: "Ines Varga",
    description:
      "A slender brass column and a fluted shade, designed to sit in pairs on a sideboard or console. Each piece is finished by hand in Porto.",
    highlights: ["Hand-finished brass", "Fluted pleat shade", "Rotary dimmer"],
    dimensions: "Ø 28 cm × H 52 cm",
    materials: "Solid brass, pleated cotton",
    bulb: "E26 LED, 8 W, 2700 K",
    stock: 12,
    drop: 13,
  },
  {
    slug: "halo-globe-lamp",
    name: "Halo Globe Lamp",
    tagline: "A glowing sphere for small spaces",
    category: "table",
    rooms: ["bedroom", "workspace"],
    price: 120,
    compareAt: 150,
    rating: 4.5,
    reviewCount: 211,
    images: [u("photo-1585128719715-46776b56a0d1")],
    finishes: [F.opal],
    designer: "Studio Lanterne",
    description:
      "An opal glass globe on a weighted base. Small enough for a shelf, bright enough to read by, and on sale while this batch lasts.",
    highlights: ["Opal glass globe", "Weighted base", "Inline switch"],
    dimensions: "Ø 20 cm × H 24 cm",
    materials: "Opal glass, powder-coated steel",
    bulb: "E12 LED, 4 W, 2700 K",
    stock: 40,
    drop: 15,
  },
  {
    slug: "ribbon-wave-lamp",
    name: "Ribbon Wave Lamp",
    tagline: "A sculpted ribbon of light",
    category: "table",
    rooms: ["living", "bedroom"],
    price: 390,
    rating: 4.8,
    reviewCount: 22,
    badge: "New",
    images: [u("photo-1780571189324-326018f0dfac")],
    finishes: [F.oak, F.walnut],
    designer: "Mae Okafor",
    description:
      "A steam-bent timber frame carrying a continuous, wave-shaped LED strip. Half sculpture, half lamp, it makes a dark corner feel like a gallery.",
    highlights: ["Steam-bent solid timber", "Continuous diffused LED", "Remote-control dimming"],
    dimensions: "W 26 cm × H 48 cm",
    materials: "Solid oak or walnut, opal silicone diffuser",
    bulb: "Integrated LED, 9 W, 2700 K",
    stock: 8,
    drop: 0,
  },
  {
    slug: "pleat-table-lamp",
    name: "Pleat Table Lamp",
    tagline: "A crisp pleated shade in three colours",
    category: "table",
    rooms: ["living", "bedroom"],
    price: 230,
    rating: 4.7,
    reviewCount: 34,
    badge: "New",
    images: [u("photo-1783035333709-5e96a9588896")],
    finishes: [F.sage, F.rust, F.chalk],
    designer: "Jonas Lind",
    description:
      "A hand-pleated paper shade on a slim lacquered stem. Lit, the pleats throw a soft striped pattern onto the wall behind.",
    highlights: ["Hand-pleated shade", "Lacquered steel stem", "Foot switch"],
    dimensions: "Ø 30 cm × H 46 cm",
    materials: "Pleated paper, lacquered steel",
    bulb: "E26 LED, 6 W, 2700 K",
    stock: 19,
    drop: 5,
  },

  // Floor lamps
  {
    slug: "ridge-tripod-floor-lamp",
    name: "Ridge Tripod Floor Lamp",
    tagline: "Three oak legs, one warm room",
    category: "floor",
    rooms: ["living", "bedroom"],
    price: 420,
    rating: 4.8,
    reviewCount: 167,
    badge: "Bestseller",
    images: [u("photo-1786075235955-350ef4d4a7f7")],
    finishes: [F.oak, F.walnut],
    designer: "Studio Lanterne",
    description:
      "A solid oak tripod and a drum shade that glows from the top and bottom, lighting the ceiling and the floor at once. The easiest way to warm up a room.",
    highlights: ["Up- and down-light", "Foot dimmer", "Folds flat for shipping"],
    dimensions: "Ø 50 cm × H 158 cm",
    materials: "Solid oak, linen drum shade",
    bulb: "E26 LED, 10 W, 2700 K",
    stock: 17,
    drop: 8,
  },
  {
    slug: "monolith-floor-lamp",
    name: "Monolith Floor Lamp",
    tagline: "A glowing pane on a concrete base",
    category: "floor",
    rooms: ["living", "workspace"],
    price: 580,
    rating: 4.6,
    reviewCount: 19,
    badge: "New",
    images: [u("photo-1780898406363-a3858597ca6c")],
    finishes: [F.concrete, F.black],
    designer: "Jonas Lind",
    description:
      "A cast concrete plinth holding a tall diffused light pane. It reads as architecture in daylight and as a soft wall of light at night.",
    highlights: ["Hand-cast concrete base", "Full-height diffuser", "Stepless dimming"],
    dimensions: "W 30 cm × H 165 cm",
    materials: "Cast concrete, aluminium, opal acrylic",
    bulb: "Integrated LED, 18 W, 2700 K",
    stock: 5,
    drop: 1,
  },
  {
    slug: "arc-reader-floor-lamp",
    name: "Arc Reader Floor Lamp",
    tagline: "Reading light that reaches over",
    category: "floor",
    rooms: ["living", "workspace"],
    price: 360,
    rating: 4.6,
    reviewCount: 88,
    images: [u("photo-1494438639946-1ebd1d20bf85"), u("photo-1630578877871-1a2f9d372fd2")],
    finishes: [F.black, F.chrome],
    designer: "Ines Varga",
    description:
      "A slim arcing arm that reaches over the sofa so the light lands on the page, not in your eyes. The head swivels a full 270°.",
    highlights: ["270° swivel head", "Weighted marble foot", "Dimmable"],
    dimensions: "Reach 80 cm × H 150 cm",
    materials: "Steel, marble",
    bulb: "GU10 LED, 6 W, 2700 K",
    stock: 23,
    drop: 12,
  },
  {
    slug: "linen-column-floor-lamp",
    name: "Linen Column Floor Lamp",
    tagline: "A tall shade for quiet corners",
    category: "floor",
    rooms: ["living", "bedroom"],
    price: 310,
    rating: 4.7,
    reviewCount: 64,
    images: [u("photo-1759647020559-2f91a4290ae4"), u("photo-1772208392480-2ad69429769a")],
    finishes: [F.chalk, F.oak],
    designer: "Mae Okafor",
    description:
      "A tall cylinder of natural linen on a slender stem. It washes the wall in an even, diffused glow, perfect beside a sofa or bed.",
    highlights: ["Natural linen shade", "Foot switch", "Compact footprint"],
    dimensions: "Ø 36 cm × H 160 cm",
    materials: "Linen, powder-coated steel",
    bulb: "E26 LED, 10 W, 2700 K",
    stock: 30,
    drop: 16,
  },

  // Wall lights
  {
    slug: "crescent-wall-sconce",
    name: "Crescent Wall Sconce",
    tagline: "A curved arm in black and brass",
    category: "wall",
    rooms: ["hallway", "bedroom", "living"],
    price: 260,
    rating: 4.8,
    reviewCount: 41,
    badge: "New",
    images: [u("photo-1790605762222-62b40faaa6da")],
    finishes: [F.black, F.brass],
    designer: "Ines Varga",
    description:
      "A crescent of blackened steel with a brass cup. Mount two either side of a bed or a mirror for a balanced, hotel-like glow.",
    highlights: ["Hard-wired or plug-in", "Rotating arm", "Brass detailing"],
    dimensions: "W 22 cm × H 30 cm × D 18 cm",
    materials: "Blackened steel, brass",
    bulb: "E12 LED, 4 W, 2700 K",
    stock: 28,
    drop: 2,
  },
  {
    slug: "tube-wall-light",
    name: "Tube Wall Light",
    tagline: "Up and down light in a single tube",
    category: "wall",
    rooms: ["hallway", "workspace"],
    price: 150,
    rating: 4.5,
    reviewCount: 75,
    images: [u("photo-1791387517186-65994b58df13")],
    finishes: [F.chrome, F.black],
    designer: "Jonas Lind",
    description:
      "A brushed metal cylinder that throws narrow beams up and down the wall. IP44 rated, so it works in bathrooms and covered porches too.",
    highlights: ["IP44 rated", "Up/down beams", "Hard-wired"],
    dimensions: "Ø 7 cm × H 20 cm",
    materials: "Brushed aluminium",
    bulb: "2 × GU10 LED, 5 W, 3000 K",
    stock: 45,
    drop: 17,
  },
  {
    slug: "ember-wall-sconce",
    name: "Ember Wall Sconce",
    tagline: "A glowing half-moon for the hallway",
    category: "wall",
    rooms: ["living", "bedroom", "hallway"],
    price: 180,
    rating: 4.7,
    reviewCount: 52,
    images: [u("photo-1762631817831-c3e7ee1b1467"), u("photo-1772208392357-e074b8c1f100")],
    finishes: [F.brass, F.black],
    designer: "Studio Lanterne",
    description:
      "A glass half-moon on a brushed backplate, giving off the low ember glow you want in a hallway at night.",
    highlights: ["Frosted glass diffuser", "Plug-in with cord cover", "Dimmable"],
    dimensions: "W 18 cm × H 24 cm × D 12 cm",
    materials: "Frosted glass, brass",
    bulb: "E12 LED, 4 W, 2200 K",
    stock: 33,
    drop: 9,
  },
  {
    slug: "heritage-swing-sconce",
    name: "Heritage Swing Sconce",
    tagline: "A swing-arm classic",
    category: "wall",
    rooms: ["hallway", "kitchen"],
    price: 135,
    compareAt: 165,
    rating: 4.4,
    reviewCount: 93,
    images: [u("photo-1758899065692-bbbb0ddfb46d")],
    finishes: [F.brass],
    designer: "Studio Lanterne",
    description:
      "A swing-arm sconce with an exposed bulb, based on a 1930s workshop light. This batch has sold out; join the list to hear when it's back.",
    highlights: ["Swing arm", "Exposed filament bulb", "Plug-in"],
    dimensions: "Reach 45 cm",
    materials: "Brass, cotton cord",
    bulb: "E26 LED filament, 4 W, 2200 K",
    stock: 0,
    drop: 18,
  },

  // Desk lamps
  {
    slug: "balance-arm-desk-lamp",
    name: "Balance Arm Desk Lamp",
    tagline: "Spring-balanced, holds any angle",
    category: "desk",
    rooms: ["workspace"],
    price: 240,
    rating: 4.8,
    reviewCount: 198,
    badge: "Bestseller",
    images: [u("photo-1519219788971-8d9797e0928e"), u("photo-1507473885765-e6ed057f782c")],
    finishes: [F.graphite, F.chalk],
    designer: "Jonas Lind",
    description:
      "A spring-balanced arm that stays exactly where you leave it. The deep head keeps the light on your desk and out of your eyes.",
    highlights: ["Spring-balanced arm", "Glare-free deep head", "Weighted base, no clamp"],
    dimensions: "Reach 70 cm",
    materials: "Steel, aluminium",
    bulb: "E26 LED, 6 W, 3000 K",
    stock: 39,
    drop: 10,
  },
  {
    slug: "signal-desk-lamp",
    name: "Signal Desk Lamp",
    tagline: "A colour pop for the desk",
    category: "desk",
    rooms: ["workspace", "bedroom"],
    price: 175,
    rating: 4.6,
    reviewCount: 67,
    images: [u("photo-1621447980929-6638614633c8")],
    finishes: [F.red, F.black],
    designer: "Mae Okafor",
    description:
      "A compact jointed lamp in gloss signal red. Big enough for a desk, small enough for a bedside shelf.",
    highlights: ["Two-joint arm", "Gloss enamel", "Push-button switch"],
    dimensions: "Reach 45 cm",
    materials: "Enamelled steel",
    bulb: "E12 LED, 4 W, 2700 K",
    stock: 21,
    drop: 6,
  },
  {
    slug: "studio-task-lamp",
    name: "Studio Task Lamp",
    tagline: "Matte black and built to work",
    category: "desk",
    rooms: ["workspace"],
    price: 195,
    rating: 4.7,
    reviewCount: 110,
    images: [u("photo-1576054595984-a4b05c80e70b")],
    finishes: [F.black],
    designer: "Studio Lanterne",
    description:
      "A no-nonsense task lamp with a tilting head, CRI 95 LED for true colours, and a base that doubles as a wireless charger.",
    highlights: ["CRI 95 LED", "Qi wireless charging base", "Tilting head"],
    dimensions: "H 42 cm",
    materials: "Aluminium, steel",
    bulb: "Integrated LED, 7 W, 3000 K",
    stock: 27,
    drop: 11,
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getCategory(id: Category) {
  return categories.find((c) => c.id === id)!;
}

export function getRoom(id: Room) {
  return rooms.find((r) => r.id === id)!;
}

export function relatedProducts(product: Product, limit = 4) {
  return products
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({
      p,
      score:
        (p.category === product.category ? 3 : 0) +
        p.rooms.filter((r) => product.rooms.includes(r)).length,
    }))
    .sort((a, b) => b.score - a.score || a.p.drop - b.p.drop)
    .slice(0, limit)
    .map(({ p }) => p);
}

export const allFinishes = Object.values(finishes);
