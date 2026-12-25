import { img } from "./media";

/* The hotel's own words. These are samples; the live ones come from the admin. */

export type Section = { id: string; name: string; eyebrow?: string; title: string; accent?: string; body?: string; description?: string };

export const sections: Section[] = [
  {
    id: "home-hero",
    name: "Home: headline",
    eyebrow: "Palace hotel · Cap Solenne · Côte d'Azur",
    title: "The quiet end",
    accent: "of the Riviera"
  },
  {
    id: "home-approach",
    name: "Home: first line of the arrival film",
    eyebrow: "The approach",
    title: "Up the drive, past the flags and the fountain gardens"
  },
  {
    id: "home-doors",
    name: "Home: second line of the arrival film",
    eyebrow: "The doors",
    title: "Held open since 1912. Bienvenue."
  },
  {
    id: "home-intro",
    name: "Home: about the hotel",
    eyebrow: "Cap Solenne, since 1912",
    title: "At the very end of the cape, where the road gives out and the pines lean toward the water, a white house has kept the same promise for more than a century: the quietest, most beautiful place on the Riviera to wake up.",
    body: "Built for a Lyonnais silk family and restored over two winters by the people who now run it, Maison Solenne is a palace that has never been in a hurry. Forty-two rooms, a kitchen that cooks from eighty kilometres around, and a spa cut into the rock below."
  },
  {
    id: "home-coast-1",
    name: "Home: coast film, first",
    eyebrow: "The sea",
    title: "Water the colour of glass",
    body: "Below the house the cape drops forty metres into water so clear you can count the stones at the bottom. A ladder from our beach club goes straight in."
  },
  {
    id: "home-coast-2",
    name: "Home: coast film, second",
    eyebrow: "The light",
    title: "Afternoons that last until nine",
    body: "We face south-west across the Baie des Anges. In summer the sun sets behind the Esterel at a quarter to nine, and the terrace stays warm long after."
  },
  {
    id: "home-coast-3",
    name: "Home: coast film, third",
    eyebrow: "The pace",
    title: "Nothing here is in a hurry",
    body: "Breakfast until eleven, lunch until three, a swim before dinner. The concierge will arrange anything; most guests ask for very little."
  },
  {
    id: "home-rooms",
    name: "Home: rooms",
    title: "Forty-two keys, and no two rooms alike.",
    body: "Every room was restored by hand with what the house already had: its parquet, its plaster, its view. Breakfast on La Terrasse is included in every rate."
  },
  {
    id: "home-arch",
    name: "Home: arched window",
    eyebrow: "Belle Époque Suite · the bath",
    title: "Every room faces something",
    accent: "worth waking for."
  },
  {
    id: "home-dining",
    name: "Home: restaurant",
    eyebrow: "Le Belvédère",
    title: "Eighty kilometres,",
    accent: "seven courses",
    body: "Chef Aurélien Varenne cooks only from what the coast, the hills and our own potager give him that week. Fourteen tables, a terrace over the bay, and a wine list that knows every grower by name."
  },
  {
    id: "home-spa",
    name: "Home: spa",
    eyebrow: "Spa Solenne",
    title: "Cut into",
    accent: "the rock",
    body: "Twelve hundred square metres carved into the cliff beneath the house: a twenty-five metre sea-water pool, a marble hammam and seven treatment rooms whose windows open onto nothing but the sea."
  },
  {
    id: "home-experiences",
    name: "Home: experiences",
    eyebrow: "The Riviera, arranged",
    title: "Beyond the gates,",
    accent: "by Riva, by road, by air"
  },
  {
    id: "footer",
    name: "Bottom of every page",
    eyebrow: "Plan your stay",
    title: "The sea is warm until October.",
    accent: "Your room is ready when you are.",
    body: "Seasonal openings, the chef's new menus and quiet weeks worth knowing about. Four times a year."
  },
  {
    id: "rooms",
    name: "Rooms page",
    eyebrow: "Rooms & Suites",
    title: "Rooms that",
    accent: "face the sea",
    body: "From garden rooms on the citrus walk to a top-floor suite under the copper roof: six ways to stay, every one restored by hand with what the house already had.",
    description: "Rooms, suites and cliff pavilions, each restored by hand, most facing the sea. Breakfast included in every rate."
  },
  {
    id: "dining",
    name: "Dining page",
    eyebrow: "Dining · four tables",
    title: "The coast,",
    accent: "on a plate",
    body: "A gastronomic room for fourteen tables, a terrace under the umbrella pines, a marble bar with a Steinway, and a grill on the rocks. Hotel guests and visitors are equally welcome.",
    description: "Le Belvédère, La Terrasse, Bar 1912 and the beach club: four tables above the sea, cooked from eighty kilometres around."
  },
  {
    id: "spa",
    name: "Spa page",
    eyebrow: "Spa Solenne · beneath the house",
    title: "Slow water,",
    accent: "warm stone",
    body: "A twenty-five metre sea-water pool, a marble hammam and seven treatment rooms carved into the rock, each with a window onto nothing but the sea.",
    description: "A spa cut into the cliff, with a sea-water pool, a marble hammam and treatment rooms facing the sea."
  },
  {
    id: "spa-intro",
    name: "Spa page: introduction",
    title: "The rock keeps the spa cool in August and warm in February. We built around it,",
    accent: "not through it.",
    body: "Every treatment begins with water: the sea-water pool, drawn from the bay and gently warmed; a marble hammam; a cold plunge carved from a single block. Our therapists work with oils pressed in Grasse and salts gathered at Hyères."
  },
  {
    id: "experiences",
    name: "Experiences page",
    eyebrow: "Experiences · arranged by the concierge",
    title: "The Riviera,",
    accent: "arranged",
    body: "By Riva, by road, by air: the concierge knows the perfumer, the winemaker and the captain by name, and will have everything ready before you have finished breakfast.",
    description: "Sunset on the house Riva, your own fragrance in Grasse, lunch among the vines and an evening in Monaco, arranged by the concierge."
  },
  {
    id: "the-house",
    name: "The House page",
    eyebrow: "The House · since 1912",
    title: "A white house,",
    accent: "grown old beautifully",
    body: "Four generations of one family, two winters of restoration, and a promise kept since the first shutters opened on the bay.",
    description: "The story of the house, from a silk family's summer villa in 1912 to the restored palace hotel it is today."
  },
  {
    id: "house-intro",
    name: "The House page: opening line",
    title: "A palace is not made by marble or by stars. It is made by the people who open the shutters each morning, and by a house that has been allowed to grow old beautifully."
  },
  {
    id: "house-pictures",
    name: "The House page: photographs",
    title: "Plaster, limestone, parquet and light — photographs from the restoration and after."
  },
  {
    id: "house-people",
    name: "The House page: quote",
    eyebrow: "Claire Vernay-Asselin, owner · fourth generation",
    title: "Our guests come back for the view. They come back a third time for Lucien at the door, who remembers their children's names.",
    body: "186 people look after forty-two rooms. Many have been here for decades; our head gardener has tended the citrus walk since 1989."
  },
  {
    id: "contact",
    name: "Contact page",
    eyebrow: "Contact · concierge & getting here",
    title: "At the end",
    accent: "of the road",
    body: "Thirty-five minutes from Nice airport by the coast road, nine by helicopter, twenty by the house Riva. However you arrive, we will be at the gate.",
    description: "Reach the concierge and the reservations team, and plan your arrival by car, helicopter, sea or train."
  }
];

/** The words for one part of a page. */
export const words = (id: string): Section => sections.find((s) => s.id === id) ?? { id, name: "", title: "" };

export type Fact = { id: string; page: "home" | "spa"; value: number; suffix?: string; label: string };

export const facts: Fact[] = [
  { id: "year", page: "home", value: 1912, label: "The year the house first opened its shutters" },
  { id: "rooms", page: "home", value: 42, label: "Rooms, suites and two pavilions on the cliff" },
  { id: "gardens", page: "home", value: 7, label: "Hectares of gardens, pines and citrus walks" },
  { id: "people", page: "home", value: 186, label: "People who look after the house, every day" },
  { id: "spa-size", page: "spa", value: 1200, suffix: "m²", label: "cut into the cliff" },
  { id: "spa-pool", page: "spa", value: 25, suffix: "m", label: "sea-water pool" },
  { id: "spa-rooms", page: "spa", value: 7, label: "treatment rooms" },
  { id: "spa-hammam", page: "spa", value: 1, label: "marble hammam" },
];

export type HistoryEntry = { id: string; year: string; title: string; body: string };

export const history: HistoryEntry[] = [
  {
    id: "1912",
    year: "1912",
    title: "A summer house for the Vernay family",
    body: "Lyonnais silk merchants commission a white villa at the very end of the cape, with an arcade facing the bay and gardens planted from cuttings brought by sea."
  },
  {
    id: "1925",
    year: "1925",
    title: "The Riviera discovers summer",
    body: "The Vernays open their doors to paying guests in July for the first time. The bar's green marble counter is installed the same year; it is still there."
  },
  {
    id: "1931",
    year: "1931",
    title: "Two pavilions on the rock",
    body: "Madeleine Vernay, a painter, builds two studios on the cliff path to work in the morning light. They become the house's most requested rooms."
  },
  {
    id: "1956",
    year: "1956",
    title: "Film people, and a piano",
    body: "During the festival years the house fills with directors and their stars. A Steinway arrives for an actress who refused to stay anywhere without one."
  },
  {
    id: "2022",
    year: "2022",
    title: "Two winters of restoration",
    body: "Closed for two seasons, the house is restored by hand: plaster ceilings, parquet de Versailles, the arcade's limestone, every shutter. Nothing was replaced that could be mended."
  },
  {
    id: "today",
    year: "Today",
    title: "Forty-two rooms, one promise",
    body: "Still independent, still white, still the quietest address on the coast. The great-granddaughter of the first owners keeps an apartment on the top floor."
  }
];

export type JournalEntry = { id: string; title: string; kicker: string; image: string; imageAlt?: string };

export const journal: JournalEntry[] = [
  { id: "shutters", title: "The shutters of the south façade", kicker: "Restoration", image: img.windowShadow, imageAlt: "Light from a shuttered window on a pale wall" },
  { id: "potager", title: "A morning with the potager", kicker: "Kitchen", image: img.terracedGarden, imageAlt: "Terraced gardens with cypress and dry stone" },
  { id: "second-pool", title: "Why we never added a second pool", kicker: "The house", image: img.infinityPool, imageAlt: "An infinity pool meeting the sea" },
];

export type Faq = { id: string; page: "contact" | "spa"; question: string; answer: string };

export const faqs: Faq[] = [
  { id: "times", page: "contact", question: "When are check-in and departure?", answer: "Rooms are ready from 15:00 and we ask for them back by 12:00. Arriving early? The spa, pool and terrace are yours from the moment you arrive." },
  { id: "children", page: "contact", question: "Are children welcome?", answer: "Very. Cots and children's robes are in every room on request, the beach club has a shallow rock pool, and the kitchen cooks a proper children's menu, not nuggets." },
  { id: "dogs", page: "contact", question: "Can we bring our dog?", answer: "Dogs under ten kilos stay with you in garden rooms and pavilions for €45 a night, with a bed, bowls and a map of the cliff path." },
  { id: "parking", page: "contact", question: "Is there parking?", answer: "Valet parking is complimentary for staying guests, with chargers for electric cars in the north courtyard." },
  { id: "access", page: "contact", question: "Is the house accessible?", answer: "Two Garden Rooms and one Sea View Room are fully adapted, and lifts serve every floor and the spa. Tell us what you need and we'll prepare." },
  { id: "closed", page: "contact", question: "When is the house closed?", answer: "Every winter, 5 January to 12 February, for the house's annual rest and repairs." },
  { id: "spa-visitors", page: "spa", question: "Is the spa open to visitors who are not staying?", answer: "Yes, with any treatment. Day access to the pool and hammam is included." },
  { id: "spa-arrive", page: "spa", question: "When should I arrive?", answer: "Thirty minutes before your treatment, so there is time for the hammam and a tisane. Robes and slippers are waiting in your locker." },
  { id: "spa-room", page: "spa", question: "Can I have a treatment in my room?", answer: "Pavilion and suite guests can take any massage in their own rooms, on the terrace, or by the plunge pool, at no supplement." },
  { id: "spa-change", page: "spa", question: "What if I need to change the time?", answer: "Move or cancel up to six hours before without charge. Within six hours the treatment is charged in full." },
  { id: "spa-pregnancy", page: "spa", question: "Are treatments suitable in pregnancy?", answer: "From the second trimester we offer a dedicated 60-minute massage with our prenatal therapist; please mention it when booking." },
];
