import type { ServiceId } from "./site";

const u = (id: string) => `https://images.unsplash.com/${id}`;

export type Diet = "vegetarian" | "vegan" | "glutenFree" | "spicy" | "nuts" | "signature";

export type Allergen =
  | "gluten"
  | "dairy"
  | "egg"
  | "fish"
  | "molluscs"
  | "nuts"
  | "mustard"
  | "sulphites"
  | "celery";

export const allergenLabels: Record<Allergen, string> = {
  gluten: "Gluten",
  dairy: "Dairy",
  egg: "Egg",
  fish: "Fish",
  molluscs: "Molluscs",
  nuts: "Tree nuts",
  mustard: "Mustard",
  sulphites: "Sulphites",
  celery: "Celery",
};

export type CategoryId =
  | "brunch"
  | "antipasti"
  | "pizze"
  | "pasta"
  | "secondi"
  | "contorni"
  | "dolci"
  | "cocktails"
  | "vino"
  | "caffe";

export type Category = { id: CategoryId; name: string; italian: string; blurb: string; drink?: boolean };

export const categories: Category[] = [
  { id: "brunch", name: "Weekend brunch", italian: "Colazione", blurb: "Saturday and Sunday, 10 am to 3 pm." },
  { id: "antipasti", name: "To start", italian: "Antipasti", blurb: "Small plates for the middle of the table." },
  { id: "pizze", name: "From the oven", italian: "Pizze", blurb: "72-hour dough, baked in 90 seconds at 900°F over oak." },
  { id: "pasta", name: "Pasta", italian: "Primi", blurb: "Rolled by hand every morning before noon." },
  { id: "secondi", name: "Mains", italian: "Secondi", blurb: "Cooked over the embers of the pizza oven." },
  { id: "contorni", name: "Sides", italian: "Contorni", blurb: "For sharing." },
  { id: "dolci", name: "Dessert", italian: "Dolci", blurb: "Made in-house, including the gelato." },
  { id: "cocktails", name: "Cocktails", italian: "Aperitivi", blurb: "Bitter, bright and built for before dinner.", drink: true },
  { id: "vino", name: "Wine", italian: "Vino", blurb: "Small growers, mostly Italian, often natural. Glass / bottle.", drink: true },
  { id: "caffe", name: "Coffee & after", italian: "Caffè", blurb: "Single-origin espresso from Lantern Roasters.", drink: true },
];

export type DishOption = { id: string; label: string; price: number };
export type OptionGroup = { id: string; label: string; type: "single" | "multi"; required?: boolean; options: DishOption[] };

export type Dish = {
  id: string;
  name: string;
  italian?: string;
  description: string;
  price: number;
  /** wine only: bottle price; `price` is the glass */
  bottle?: number;
  region?: string;
  category: CategoryId;
  tags: Diet[];
  allergens: Allergen[];
  image?: string;
  services: ServiceId[];
  /** can be ordered for pickup/delivery */
  takeaway: boolean;
  pairing?: string;
  note?: string;
  options?: OptionGroup[];
  popular?: boolean;
  /** shown as a signature dish on the home page */
  home?: boolean;
  /** small label on the home page card */
  badge?: string;
};

const ALL: ServiceId[] = ["brunch", "lunch", "dinner"];
const LD: ServiceId[] = ["lunch", "dinner"];

const pizzaOptions: OptionGroup[] = [
  {
    id: "extras",
    label: "Make it yours",
    type: "multi",
    options: [
      { id: "gf-base", label: "Gluten-free base", price: 3 },
      { id: "burrata", label: "Add burrata", price: 5 },
      { id: "nduja", label: "Add 'nduja", price: 3 },
      { id: "chili-honey", label: "Calabrian chili honey", price: 1.5 },
    ],
  },
];

const pastaOptions: OptionGroup[] = [
  {
    id: "portion",
    label: "Portion",
    type: "single",
    required: true,
    options: [
      { id: "regular", label: "Regular", price: 0 },
      { id: "large", label: "Large", price: 6 },
    ],
  },
];

export const dishes: Dish[] = [
  /* ---------------------------------------------------------------- brunch */
  {
    id: "uova-purgatorio",
    name: "Eggs in purgatory",
    italian: "Uova in purgatorio",
    description: "Two eggs baked in spiced tomato, stracciatella, basil and grilled sourdough.",
    price: 17,
    category: "brunch",
    tags: ["vegetarian", "spicy"],
    allergens: ["egg", "dairy", "gluten"],
    image: u("photo-1582492710145-d723e0a219f8"),
    services: ["brunch"],
    takeaway: false,
  },
  {
    id: "ricotta-pancakes",
    name: "Lemon ricotta pancakes",
    description: "Whipped mascarpone, macerated berries and warm honey.",
    price: 15,
    category: "brunch",
    tags: ["vegetarian"],
    allergens: ["egg", "dairy", "gluten"],
    image: u("photo-1620108093966-eafbe0885dc5"),
    services: ["brunch"],
    takeaway: false,
  },
  {
    id: "colazione-pizza",
    name: "Breakfast pizza",
    italian: "Pizza colazione",
    description: "Fior di latte, crispy pancetta, potato, pecorino and a runny egg cracked in the oven.",
    price: 19,
    category: "brunch",
    tags: [],
    allergens: ["gluten", "dairy", "egg"],
    image: u("photo-1605591099585-087b3d54cd45"),
    services: ["brunch"],
    takeaway: true,
  },
  {
    id: "cornetto",
    name: "Cornetto & cappuccino",
    description: "Butter cornetto filled with pistachio cream, and a cappuccino.",
    price: 9,
    category: "brunch",
    tags: ["vegetarian", "nuts"],
    allergens: ["gluten", "dairy", "egg", "nuts"],
    image: u("photo-1565252556328-92ee4a9a0983"),
    services: ["brunch"],
    takeaway: true,
  },

  /* ---------------------------------------------------------------- antipasti */
  {
    id: "focaccia",
    name: "Rosemary focaccia",
    italian: "Focaccia al rosmarino",
    description: "72-hour dough, Ligurian olive oil and flaky salt, with whipped ricotta.",
    price: 9,
    category: "antipasti",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy"],
    image: u("photo-1767065885993-b4c5a018bd3a"),
    services: ALL,
    takeaway: true,
    popular: true,
  },
  {
    id: "burrata",
    name: "Burrata & heirloom tomatoes",
    italian: "Burrata e pomodori",
    description: "Basil oil, aged balsamic and grilled bread for mopping up.",
    price: 18,
    category: "antipasti",
    tags: ["vegetarian", "signature"],
    allergens: ["dairy", "gluten", "sulphites"],
    image: u("photo-1649400454485-b8ad827f929d"),
    services: ALL,
    takeaway: true,
    pairing: "Vermentino, Sardinia",
    note: "The burrata comes from a two-cow dairy upstate. It arrives on Tuesday and Friday mornings.",
    popular: true,
  },
  {
    id: "bruschetta",
    name: "Bruschetta al pomodoro",
    description: "Datterini tomatoes, garlic, torn basil and Sicilian oregano on charred sourdough.",
    price: 12,
    category: "antipasti",
    tags: ["vegan"],
    allergens: ["gluten"],
    image: u("photo-1572695157366-5e585ab2b69f"),
    services: LD,
    takeaway: true,
  },
  {
    id: "arancini",
    name: "Saffron arancini",
    description: "Three crisp rice balls with smoked scamorza and peas, and lemon aioli.",
    price: 14,
    category: "antipasti",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy", "egg"],
    image: u("photo-1788600448499-0cc867441746"),
    services: LD,
    takeaway: true,
  },
  {
    id: "carpaccio",
    name: "Beef carpaccio",
    description: "Rocket, 24-month Parmigiano, capers and lemon.",
    price: 19,
    category: "antipasti",
    tags: ["glutenFree"],
    allergens: ["dairy", "mustard"],
    image: u("photo-1651745006249-0ee8686914eb"),
    services: ["dinner"],
    takeaway: false,
    pairing: "Etna Rosso, Sicily",
  },
  {
    id: "polpo",
    name: "Wood-fired octopus",
    italian: "Polpo alla brace",
    description: "Crushed potatoes, salsa verde and Calabrian chili.",
    price: 24,
    category: "antipasti",
    tags: ["glutenFree", "spicy"],
    allergens: ["molluscs", "celery"],
    image: u("photo-1731601816614-2423297fe97b"),
    services: ["dinner"],
    takeaway: false,
    pairing: "Vermentino, Sardinia",
  },
  {
    id: "insalata",
    name: "Bitter leaves & orange",
    italian: "Insalata di campo",
    description: "Radicchio, shaved fennel, blood orange and a hazelnut vinaigrette.",
    price: 13,
    category: "antipasti",
    tags: ["vegan", "glutenFree", "nuts"],
    allergens: ["nuts", "mustard"],
    image: u("photo-1715733502316-cbf63da2cd72"),
    services: LD,
    takeaway: true,
  },

  /* ---------------------------------------------------------------- pizze */
  {
    id: "margherita",
    name: "Margherita",
    description: "San Marzano tomato, fior di latte, basil and olive oil.",
    price: 16,
    category: "pizze",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy"],
    image: u("photo-1627626775846-122b778965ae"),
    services: ALL,
    takeaway: true,
    options: pizzaOptions,
    popular: true,
    pairing: "Lambrusco di Sorbara",
  },
  {
    id: "diavola",
    name: "Diavola",
    description: "Tomato, fior di latte, spicy salami and Calabrian chili honey.",
    price: 19,
    category: "pizze",
    tags: ["spicy"],
    allergens: ["gluten", "dairy"],
    image: u("photo-1672636401339-88d7b84cb1df"),
    services: ALL,
    takeaway: true,
    options: pizzaOptions,
    popular: true,
  },
  {
    id: "nduja-burrata",
    name: "'Nduja & burrata",
    description: "Tomato and spreadable 'nduja, with burrata torn over after the oven and basil.",
    price: 22,
    category: "pizze",
    tags: ["spicy", "signature"],
    allergens: ["gluten", "dairy"],
    image: u("photo-1672636472961-ff82e8a02b44"),
    services: LD,
    takeaway: true,
    options: pizzaOptions,
    note: "Our most-ordered pizza since 2016. Ask for extra chili honey.",
  },
  {
    id: "crudo",
    name: "Prosciutto & rocket",
    italian: "Crudo e rucola",
    description: "Tomato and fior di latte, with 24-month Parma ham, rocket and basil laid over after the oven.",
    price: 21,
    category: "pizze",
    tags: [],
    allergens: ["gluten", "dairy"],
    image: u("photo-1759311943662-5ff7fc6ee5c4"),
    services: LD,
    takeaway: true,
    options: pizzaOptions,
  },
  {
    id: "patate",
    name: "Potato & rosemary",
    italian: "Bianca patate",
    description: "No tomato. Fior di latte, paper-thin potato, rosemary and pecorino.",
    price: 18,
    category: "pizze",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy"],
    image: u("photo-1680798671233-a6823e6e9a1e"),
    services: LD,
    takeaway: true,
    options: pizzaOptions,
  },
  {
    id: "funghi",
    name: "Mushroom & taleggio",
    italian: "Funghi e taleggio",
    description: "Roasted wild mushrooms, taleggio, thyme and a little garlic.",
    price: 21,
    category: "pizze",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy"],
    image: u("photo-1622880833523-7cf1c0bd4296"),
    services: LD,
    takeaway: true,
    options: pizzaOptions,
  },
  {
    id: "marinara",
    name: "Marinara",
    description: "Tomato, garlic, oregano and olive oil. No cheese, and you won't miss it.",
    price: 13,
    category: "pizze",
    tags: ["vegan"],
    allergens: ["gluten"],
    image: u("photo-1621538997517-58ce53933faa"),
    services: ALL,
    takeaway: true,
    options: pizzaOptions,
  },

  /* ---------------------------------------------------------------- pasta */
  {
    id: "cacio-e-pepe",
    name: "Cacio e pepe",
    description: "Tonnarelli, Pecorino Romano and Tellicherry pepper, finished at the table.",
    price: 21,
    category: "pasta",
    tags: ["vegetarian", "signature"],
    allergens: ["gluten", "dairy", "egg"],
    image: u("photo-1562281556-0f8c259a9f3a"),
    services: LD,
    takeaway: true,
    options: pastaOptions,
    popular: true,
    pairing: "Vermentino, Sardinia",
  },
  {
    id: "tagliatelle-ragu",
    name: "Tagliatelle al ragù",
    description: "Eight-hour beef and pork ragù, Parmigiano and a little nutmeg.",
    price: 24,
    category: "pasta",
    tags: [],
    allergens: ["gluten", "dairy", "egg", "celery"],
    image: u("photo-1603570416072-84068a0f1358"),
    services: LD,
    takeaway: true,
    options: pastaOptions,
    popular: true,
    pairing: "Chianti Classico",
  },
  {
    id: "ravioli",
    name: "Ricotta ravioli",
    description: "Sheep's-milk ricotta, brown butter, crisp sage and lemon zest.",
    price: 23,
    category: "pasta",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy", "egg"],
    image: u("photo-1778850620699-79ba3ff60bf0"),
    services: LD,
    takeaway: true,
    options: pastaOptions,
  },
  {
    id: "gnocchi",
    name: "Potato gnocchi",
    description: "Slow-cooked tomato, stracciatella and basil.",
    price: 20,
    category: "pasta",
    tags: ["vegetarian"],
    allergens: ["gluten", "dairy", "egg"],
    image: u("photo-1778837224450-aae9742193ad"),
    services: LD,
    takeaway: true,
    options: pastaOptions,
  },
  {
    id: "lasagna",
    name: "Lasagna verde",
    description: "Spinach pasta, ragù and béchamel in twelve thin layers, baked in the wood oven.",
    price: 25,
    category: "pasta",
    tags: [],
    allergens: ["gluten", "dairy", "egg", "celery"],
    image: u("photo-1759409117421-1a64af35f118"),
    services: ["dinner"],
    takeaway: true,
  },
  {
    id: "risotto",
    name: "Lemon risotto",
    italian: "Risotto al limone",
    description: "Carnaroli rice, Amalfi lemon, mascarpone and chives.",
    price: 26,
    category: "pasta",
    tags: ["vegetarian", "glutenFree"],
    allergens: ["dairy", "celery"],
    image: u("photo-1476124369491-e7addf5db371"),
    services: ["dinner"],
    takeaway: false,
    note: "Risotto doesn't travel, so this one is for the dining room only.",
  },

  /* ---------------------------------------------------------------- secondi */
  {
    id: "tagliata",
    name: "Bistecca tagliata",
    description: "10 oz dry-aged sirloin, rocket, shaved Parmigiano and rosemary salt.",
    price: 42,
    category: "secondi",
    tags: ["glutenFree", "signature"],
    allergens: ["dairy"],
    image: u("photo-1588168333986-5078d3ae3976"),
    services: ["dinner"],
    takeaway: true,
    pairing: "Barolo, Piedmont",
    options: [
      {
        id: "cook",
        label: "How would you like it?",
        type: "single",
        required: true,
        options: [
          { id: "rare", label: "Rare", price: 0 },
          { id: "medium-rare", label: "Medium rare", price: 0 },
          { id: "medium", label: "Medium", price: 0 },
        ],
      },
    ],
  },
  {
    id: "branzino",
    name: "Whole branzino",
    description: "Roasted in the wood oven with lemon, capers and parsley.",
    price: 36,
    category: "secondi",
    tags: ["glutenFree"],
    allergens: ["fish"],
    image: u("photo-1665401015549-712c0dc5ef85"),
    services: ["dinner"],
    takeaway: false,
    pairing: "Vermentino, Sardinia",
  },
  {
    id: "pollo",
    name: "Chicken al mattone",
    description: "Half a chicken pressed under a brick, with salsa verde and charred lemon.",
    price: 31,
    category: "secondi",
    tags: ["glutenFree"],
    allergens: ["celery"],
    image: u("photo-1606728035253-49e8a23146de"),
    services: LD,
    takeaway: true,
  },
  {
    id: "salmone",
    name: "Salmon, fennel & citrus",
    description: "Ember-roasted salmon with shaved fennel, orange and green olives.",
    price: 33,
    category: "secondi",
    tags: ["glutenFree"],
    allergens: ["fish"],
    image: u("photo-1519708227418-c8fd9a32b7a2"),
    services: LD,
    takeaway: true,
  },

  /* ---------------------------------------------------------------- contorni */
  {
    id: "patate-arrosto",
    name: "Crispy potatoes",
    description: "Rosemary, garlic and sea salt.",
    price: 8,
    category: "contorni",
    tags: ["vegan", "glutenFree"],
    allergens: [],
    image: u("photo-1736819739003-8b4347ff799f"),
    services: LD,
    takeaway: true,
  },
  {
    id: "broccolini",
    name: "Charred broccolini",
    description: "Chili, garlic and lemon.",
    price: 9,
    category: "contorni",
    tags: ["vegan", "glutenFree", "spicy"],
    allergens: [],
    image: u("photo-1594885270039-f8871b502f7f"),
    services: LD,
    takeaway: true,
  },
  {
    id: "little-gem",
    name: "Little gem salad",
    description: "Parmigiano dressing and breadcrumbs.",
    price: 8,
    category: "contorni",
    tags: ["vegetarian"],
    allergens: ["dairy", "gluten", "egg"],
    image: u("photo-1558163250-62987a71f81a"),
    services: LD,
    takeaway: true,
  },

  /* ---------------------------------------------------------------- dolci */
  {
    id: "tiramisu",
    name: "Tiramisù",
    description: "Mascarpone, espresso-soaked savoiardi and bitter cocoa.",
    price: 11,
    category: "dolci",
    tags: ["vegetarian", "signature"],
    allergens: ["dairy", "egg", "gluten"],
    image: u("photo-1766232333746-b0a2697d6d0d"),
    services: ALL,
    takeaway: true,
    popular: true,
    pairing: "Amaro flight",
  },
  {
    id: "panna-cotta",
    name: "Vanilla panna cotta",
    description: "Macerated strawberries and a few drops of 12-year balsamic.",
    price: 10,
    category: "dolci",
    tags: ["vegetarian", "glutenFree"],
    allergens: ["dairy", "sulphites"],
    image: u("photo-1613505411792-208b15f862b0"),
    services: ALL,
    takeaway: true,
  },
  {
    id: "cannoli",
    name: "Pistachio cannoli",
    description: "Two shells, sheep's-milk ricotta, Bronte pistachio and candied orange.",
    price: 9,
    category: "dolci",
    tags: ["vegetarian", "nuts"],
    allergens: ["gluten", "dairy", "nuts"],
    image: u("photo-1773113634701-61d5fe556366"),
    services: ALL,
    takeaway: true,
  },
  {
    id: "gelato",
    name: "Gelato & sorbetto",
    description: "Three scoops churned this morning. Ask about today's flavours.",
    price: 8,
    category: "dolci",
    tags: ["vegetarian", "glutenFree"],
    allergens: ["dairy"],
    image: u("photo-1780444122216-dad92e90090f"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "affogato",
    name: "Affogato",
    description: "Fior di latte gelato drowned in a double espresso.",
    price: 8,
    category: "dolci",
    tags: ["vegetarian", "glutenFree"],
    allergens: ["dairy"],
    image: u("photo-1559496417-e7f25cb247f3"),
    services: ALL,
    takeaway: false,
  },

  /* ---------------------------------------------------------------- cocktails */
  {
    id: "negroni",
    name: "Negroni",
    description: "Gin, Campari and sweet vermouth, stirred, with orange.",
    price: 15,
    category: "cocktails",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1671794740068-c5bfb9ba2255"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "aperol-spritz",
    name: "Aperol spritz",
    description: "Aperol, prosecco and soda, with an orange wheel.",
    price: 14,
    category: "cocktails",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1570598912132-0ba1dc952b7d"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "fiamma-spritz",
    name: "Fiamma spritz",
    description: "Blood orange, prosecco and a sprig of rosemary lit at the table.",
    price: 16,
    category: "cocktails",
    tags: ["signature"],
    allergens: ["sulphites"],
    image: u("photo-1762883469110-cc07660a8036"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "garden-soda",
    name: "Garden soda",
    description: "Zero proof. Basil, cucumber, lime and tonic.",
    price: 8,
    category: "cocktails",
    tags: ["vegan"],
    allergens: [],
    image: u("photo-1783307525022-9ccd22fb9e8f"),
    services: ALL,
    takeaway: true,
  },

  /* ---------------------------------------------------------------- vino */
  {
    id: "prosecco",
    name: "Prosecco Superiore",
    region: "Valdobbiadene, Veneto",
    description: "Green apple, white flowers and a fine, lively mousse.",
    price: 13,
    bottle: 58,
    category: "vino",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1613477581402-306fa9dc6b95"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "vermentino",
    name: "Vermentino",
    region: "Gallura, Sardinia",
    description: "Salty, citrusy and cut for seafood and pasta.",
    price: 14,
    bottle: 62,
    category: "vino",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1597905722448-a1df7c00000a"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "lambrusco",
    name: "Lambrusco di Sorbara",
    region: "Emilia-Romagna",
    description: "Served chilled. Dry, sparkling and red-berried, and it loves pizza.",
    price: 12,
    bottle: 52,
    category: "vino",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1606655762823-63f1cda5431f"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "etna-rosso",
    name: "Etna Rosso",
    region: "Mount Etna, Sicily",
    description: "Volcanic, with sour cherry and smoke. Our house red.",
    price: 16,
    bottle: 72,
    category: "vino",
    tags: ["signature"],
    allergens: ["sulphites"],
    image: u("photo-1769140243164-b677642e9279"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "chianti",
    name: "Chianti Classico",
    region: "Tuscany",
    description: "Sangiovese with violets, dried herbs and firm tannin.",
    price: 15,
    bottle: 68,
    category: "vino",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1635714805335-21947ed28aab"),
    services: ALL,
    takeaway: false,
  },
  {
    id: "barolo",
    name: "Barolo",
    region: "La Morra, Piedmont",
    description: "Rose, tar and truffle. Decanted at the table. Bottle only.",
    price: 140,
    category: "vino",
    tags: [],
    allergens: ["sulphites"],
    image: u("photo-1721273568833-5955ab915f11"),
    services: ["dinner"],
    takeaway: false,
  },

  /* ---------------------------------------------------------------- caffè */
  {
    id: "espresso",
    name: "Espresso",
    description: "Single origin from Lantern Roasters. Changes every season.",
    price: 3.5,
    category: "caffe",
    tags: ["vegan", "glutenFree"],
    allergens: [],
    image: u("photo-1572286258217-40142c1c6a70"),
    services: ALL,
    takeaway: true,
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    description: "Oat milk at no extra charge.",
    price: 5,
    category: "caffe",
    tags: ["vegetarian", "glutenFree"],
    allergens: ["dairy"],
    image: u("photo-1762402519375-a29d7971a761"),
    services: ALL,
    takeaway: true,
  },
  {
    id: "amaro-flight",
    name: "Amaro flight",
    description: "Three Italian digestivi, from gentle to very bitter.",
    price: 18,
    category: "caffe",
    tags: [],
    allergens: [],
    image: u("photo-1594844181208-dea2c4cfc0bf"),
    services: ["dinner"],
    takeaway: false,
  },
];

export function getDish(id: string) {
  return dishes.find((d) => d.id === id);
}

/** Brunch-only dishes can't be made at other times. */
export const madeDuring = (dish: Dish, service: ServiceId) => dish.services.includes(service) || !(dish.services.length === 1 && dish.services[0] === "brunch");

export const dietFilters: { id: Diet; label: string }[] = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "glutenFree", label: "Gluten-free" },
  { id: "spicy", label: "Spicy" },
  { id: "signature", label: "Signature" },
];

/** A vegan dish also counts as vegetarian when filtering. */
export function matchesDiet(dish: Dish, diet: Diet) {
  if (diet === "vegetarian") return dish.tags.includes("vegetarian") || dish.tags.includes("vegan");
  return dish.tags.includes(diet);
}

/** Price of one unit with the chosen option ids. */
export function unitPrice(dish: Dish, optionIds: string[]) {
  let total = dish.price;
  for (const group of dish.options ?? []) {
    for (const opt of group.options) if (optionIds.includes(opt.id)) total += opt.price;
  }
  return total;
}

export function optionLabels(dish: Dish, optionIds: string[]) {
  const labels: string[] = [];
  for (const group of dish.options ?? []) {
    for (const opt of group.options) if (optionIds.includes(opt.id)) labels.push(opt.label);
  }
  return labels;
}

/** Default selections: first option of each required single-choice group. */
export function defaultOptions(dish: Dish) {
  return (dish.options ?? []).filter((g) => g.type === "single" && g.required).map((g) => g.options[0].id);
}

export const signatureDishes = () => dishes.filter((d) => d.home && d.image).slice(0, 4);

/* ------------------------------------------------------------------ chef's specials (fan deck) */

export type Special = { id: string; day: string; name: string; description: string; price: number; image: string };

export const specials: Special[] = [
  {
    id: "s1",
    day: "This week",
    name: "Pumpkin cappellacci",
    description: "Roasted delica pumpkin, amaretti, brown butter and sage.",
    price: 26,
    image: u("photo-1628885363743-fbf9c98d4196"),
  },
  {
    id: "s2",
    day: "Fri & Sat",
    name: "Whole fish for two",
    description: "Whatever the boat brings in, roasted on the oven floor. Lemon, capers, olive oil.",
    price: 74,
    image: u("photo-1519708227418-c8fd9a32b7a2"),
  },
  {
    id: "s3",
    day: "Until it's gone",
    name: "Truffle pizza",
    description: "White pizza with fontina and egg yolk, and Alba truffle shaved at the table.",
    price: 48,
    image: u("photo-1680798671233-a6823e6e9a1e"),
  },
  {
    id: "s4",
    day: "Sunday",
    name: "Nonna's lasagna",
    description: "The twelve-layer one, sliced for the table. Feeds four.",
    price: 68,
    image: u("photo-1574894709920-11b28e7367e3"),
  },
  {
    id: "s5",
    day: "Weekends",
    name: "Cannoli three ways",
    description: "Pistachio, chocolate and candied orange, filled to order so the shells stay crisp.",
    price: 14,
    image: u("photo-1600835768553-0cc19062f912"),
  },
];
