/** The hotel's details. The values here are samples; the live ones come from the admin. */
export const site = {
  name: "Maison Solenne",
  short: "Solenne",
  tagline: "A palace on the white cliffs of the Riviera",
  description:
    "Maison Solenne is a Belle Époque palace hotel at the tip of Cap Solenne on the Côte d'Azur: rooms and suites above the sea, two restaurants, a cliffside spa and seven hectares of gardens.",
  established: "1912",
  place: "Cap Solenne",
  stars: 5,
  phone: "+33 4 93 01 19 12",
  phoneHours: "daily 08:00 – 22:00",
  email: "reservations@maisonsolenne.example",
  concierge: "concierge@maisonsolenne.example",
  address: ["1 Chemin des Falaises Blanches", "06230 Cap Solenne", "Côte d'Azur", "France"],
  instagram: "",
  pinterest: "",
  maps: "",
  timezone: "Europe/Paris",
  checkIn: "15:00",
  checkOut: "12:00",
  /** the yearly rest as MM-DD, both days included; empty when the hotel never closes */
  closed: { from: "01-05", to: "02-12" },
  /** other days without guests, as YYYY-MM-DD */
  closedDates: [] as string[],
  /** added to Friday and Saturday nights */
  weekendPercent: 10,
  /** per adult, per night */
  cityTax: 6.25,
  spa: { rooms: 7, first: "09:00", last: "19:00", cancelHours: 6 },
  tableCancelHours: 2,
};

/** Rooms, tables and treatment rooms already booked, by resource name. Filled from the database. */
export const taken: Record<string, number> = {};

export const fullAddress = () => site.address.join(", ");
export const phoneHref = () => `tel:${site.phone.replace(/[^+\d]/g, "")}`;
export const socials = () => [{ label: "Instagram", href: site.instagram }, { label: "Pinterest", href: site.pinterest }].filter((s) => s.href);

const monthDay = (md: string) => {
  const [m, d] = md.split("-").map(Number);
  return new Date(2024, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
};
/** "5 January – 12 February", or nothing when the hotel is open all year. */
export const closedLabel = () => (site.closed.from && site.closed.to ? `${monthDay(site.closed.from)} – ${monthDay(site.closed.to)}` : "");

export const nav = [
  { href: "/rooms", label: "Rooms & Suites", note: "" },
  { href: "/dining", label: "Dining", note: "" },
  { href: "/spa", label: "Spa", note: "" },
  { href: "/experiences", label: "Experiences", note: "" },
  { href: "/the-house", label: "The House", note: "" },
  { href: "/contact", label: "Contact", note: "Concierge & getting here" },
];

export type Arrival = { id: string; mode: string; time: string; detail: string };

export const arrivals: Arrival[] = [
  { id: "car", mode: "By car", time: "35 min", detail: "From Nice Côte d'Azur airport (NCE) by the Basse Corniche. Valet parking at the gate." },
  { id: "helicopter", mode: "By helicopter", time: "9 min", detail: "Our pad sits on the north lawn. We arrange the flight from NCE or Monaco." },
  { id: "sea", mode: "By sea", time: "20 min", detail: "The house Riva meets guests at the Port de Nice or at Monaco's Port Hercule." },
  { id: "train", mode: "By train", time: "12 min", detail: "Beaulieu-sur-Mer station is on the Marseille–Ventimiglia line; a car waits on the platform side." },
];
