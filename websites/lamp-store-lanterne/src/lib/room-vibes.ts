import type { CSSProperties } from "react";

import { rooms, type Room } from "./products";

/** Colours for one room page. Applied as CSS variables on the page wrapper. */
export type RoomTheme = {
  bg: string;
  surface: string;
  fg: string;
  muted: string;
  line: string;
  accent: string;
  /** Text colour that sits on the accent (buttons). */
  onAccent: string;
};

export type Hotspot = {
  slug: string;
  /** Position on the photo, in percent of its natural frame. */
  x: number;
  y: number;
  /** "look" marks a lamp in the photo; "add" marks a spot we'd add light. */
  kind: "look" | "add";
  label: string;
};

export type RoomVibe = {
  id: Room;
  vibe: string;
  time: string;
  kelvin: number;
  headline: string;
  intro: string;
  dark: boolean;
  theme: RoomTheme;
  image: { src: string; ratio: number; alt: string };
  /** CSS filters for the photo before and after the lights come on. */
  filters: { off: string; on: string };
  /** Where the lamps in the photo are, for the glow that blooms on. */
  glows: { x: number; y: number; size: number }[];
  glowColor: string;
  hotspots: Hotspot[];
  recipe: { layer: "Ambient" | "Task" | "Accent"; slug: string; note: string }[];
  tips: { title: string; body: string }[];
};

const u = (id: string) => `https://images.unsplash.com/${id}`;

export const roomVibes: RoomVibe[] = [
  {
    id: "living",
    vibe: "Evening in",
    time: "8:40 pm",
    kelvin: 2700,
    headline: "Layered, low and warm.",
    intro:
      "The living room does the most jobs, so it needs the most layers: a soft wash for the evening, a reading light that reaches over the sofa, and a few low glows at eye level.",
    dark: true,
    theme: { bg: "#1f150f", surface: "#2b1e15", fg: "#f4e9dc", muted: "rgba(244,233,220,0.62)", line: "rgba(244,233,220,0.12)", accent: "#e8954a", onAccent: "#1f150f" },
    image: { src: u("photo-1773098587088-f0a3aaab48a8"), ratio: 1.5, alt: "A living room in the evening with a sofa, an armchair and a glowing floor lamp" },
    filters: { off: "brightness(0.32) saturate(0.5)", on: "brightness(1.08) saturate(1.12) contrast(1.02)" },
    glows: [
      { x: 63.5, y: 22, size: 16 },
      { x: 56, y: 37, size: 26 },
      { x: 57, y: 50.5, size: 12 },
    ],
    glowColor: "255,176,96",
    hotspots: [
      { slug: "arc-reader-floor-lamp", x: 64, y: 22, kind: "look", label: "Reading light" },
      { slug: "halo-globe-lamp", x: 57, y: 50, kind: "look", label: "Side-table glow" },
      { slug: "ember-wall-sconce", x: 38, y: 30, kind: "add", label: "Add a wall light" },
    ],
    recipe: [
      { layer: "Ambient", slug: "ridge-tripod-floor-lamp", note: "Lights the ceiling and the floor at once, so the whole room warms up." },
      { layer: "Task", slug: "arc-reader-floor-lamp", note: "Reaches over the sofa so light lands on the page, not in your eyes." },
      { layer: "Accent", slug: "ember-wall-sconce", note: "A low glow beside art or shelving gives the room depth." },
    ],
    tips: [
      { title: "Light at three heights", body: "Something on the floor, something on a table and something on the wall. Never just one bright ceiling light." },
      { title: "Dim after dinner", body: "Drop everything to about 30% once the evening starts. The room instantly feels bigger and calmer." },
      { title: "Stay at 2700 K or warmer", body: "Mixing warm and cool bulbs in one room is what makes it feel like an office." },
    ],
  },
  {
    id: "dining",
    vibe: "Dinner party",
    time: "7:30 pm",
    kelvin: 2400,
    headline: "Light that gathers people.",
    intro:
      "One generous source over the table, dimmed low, with everything else turned down. Faces look better, food looks better, and nobody wants to leave.",
    dark: true,
    theme: { bg: "#22100f", surface: "#32191a", fg: "#f6e8df", muted: "rgba(246,232,223,0.62)", line: "rgba(246,232,223,0.12)", accent: "#dcb27a", onAccent: "#22100f" },
    image: { src: u("photo-1656403002413-2ac6137237d6"), ratio: 900 / 824, alt: "A dining room with a walnut wall, a dark table and an opal globe chandelier" },
    filters: { off: "brightness(0.3) saturate(0.45)", on: "brightness(1.02) saturate(1.1) sepia(0.12)" },
    glows: [
      { x: 70, y: 17, size: 34 },
      { x: 60, y: 58, size: 30 },
    ],
    glowColor: "255,190,120",
    hotspots: [
      { slug: "orbit-opal-pendant", x: 59, y: 15, kind: "look", label: "Opal globes like these" },
      { slug: "dusk-dome-pendant", x: 74, y: 56, kind: "add", label: "Or one dome over the table" },
      { slug: "ember-wall-sconce", x: 26, y: 38, kind: "add", label: "Add a glow on the wall" },
    ],
    recipe: [
      { layer: "Task", slug: "dusk-dome-pendant", note: "One wide dome, hung 75–85 cm above the tabletop, on a dimmer." },
      { layer: "Ambient", slug: "trio-brass-cluster", note: "Three staggered drops for tables longer than two metres." },
      { layer: "Accent", slug: "hearth-bell-pendant", note: "A bell over the sideboard keeps the edges of the room alive." },
    ],
    tips: [
      { title: "Size it to the table", body: "A pendant between half and two-thirds of the table's width looks generous without crowding." },
      { title: "75–85 cm above the top", body: "Low enough to pool light on the table, high enough to see across it." },
      { title: "Always on a dimmer", body: "Bright for homework, low for dinner. The same pendant does both." },
    ],
  },
  {
    id: "bedroom",
    vibe: "Slow mornings",
    time: "9:10 am",
    kelvin: 2200,
    headline: "Soft enough to read by.",
    intro:
      "Bedrooms should wind down with you. Warm-dim lamps that get warmer as they get lower, a reading light on each side, and nothing glaring from above.",
    dark: false,
    theme: { bg: "#f3e6dd", surface: "#fbf4ee", fg: "#3a2a27", muted: "rgba(58,42,39,0.72)", line: "rgba(58,42,39,0.12)", accent: "#995541", onAccent: "#fbf4ee" },
    image: { src: u("photo-1532344214108-1b6d425db572"), ratio: 900 / 601, alt: "A bedside table with a grey lamp and books next to a brass bed in morning light" },
    filters: { off: "brightness(0.58) saturate(0.55) hue-rotate(-12deg)", on: "brightness(1.04) saturate(1.06)" },
    glows: [
      { x: 29, y: 44, size: 20 },
      { x: 56, y: 32, size: 30 },
    ],
    glowColor: "255,214,170",
    hotspots: [
      { slug: "cumulus-bedside-lamp", x: 29, y: 40, kind: "look", label: "Bedside lamp" },
      { slug: "crescent-wall-sconce", x: 70, y: 16, kind: "add", label: "Add a sconce above the bed" },
    ],
    recipe: [
      { layer: "Ambient", slug: "orbit-opal-pendant", note: "A soft moon overhead instead of a bare ceiling bulb." },
      { layer: "Task", slug: "cumulus-bedside-lamp", note: "Warm-dim down to 2000 K for the last chapter of the night." },
      { layer: "Accent", slug: "crescent-wall-sconce", note: "Frees up the nightstand. Mount one on each side of the bed." },
    ],
    tips: [
      { title: "Shade at chin height", body: "When you sit up in bed, the bottom of the lampshade should be roughly level with your chin." },
      { title: "Warmer after 9 pm", body: "Use 2200 K or warmer late in the evening. It's kinder to your sleep." },
      { title: "Sconces need room", body: "Leave about 75 cm between the top of the mattress and a wall sconce." },
    ],
  },
  {
    id: "workspace",
    vibe: "Deep focus",
    time: "2:15 pm",
    kelvin: 3000,
    headline: "Focused, glare-free light.",
    intro:
      "Good task light sits to the side of your writing hand, never behind the screen. Add a soft glow in the background so your eyes aren't jumping between bright and dark.",
    dark: false,
    theme: { bg: "#e3e8e1", surface: "#f2f5f0", fg: "#1e2622", muted: "rgba(30,38,34,0.72)", line: "rgba(30,38,34,0.12)", accent: "#3f6b57", onAccent: "#f2f5f0" },
    image: { src: u("photo-1761323612470-b8de857169e1"), ratio: 1.5, alt: "A desk under a window with a globe lamp, a notebook and a pencil pot on a rainy afternoon" },
    filters: { off: "brightness(0.52) saturate(0.35) contrast(1.05)", on: "brightness(1.08) saturate(1.02) contrast(1.03)" },
    glows: [{ x: 81.5, y: 33, size: 18 }],
    glowColor: "255,236,205",
    hotspots: [
      { slug: "halo-globe-lamp", x: 81.5, y: 31, kind: "look", label: "Globe lamp" },
      { slug: "balance-arm-desk-lamp", x: 44, y: 46, kind: "add", label: "Add a task lamp here" },
    ],
    recipe: [
      { layer: "Task", slug: "balance-arm-desk-lamp", note: "Spring-balanced, so it lights the page and stays out of the screen." },
      { layer: "Ambient", slug: "filament-drop-pendant", note: "A warm background so the room never feels like a cave." },
      { layer: "Accent", slug: "grove-oak-lamp", note: "Something beautiful to rest your eyes on between tasks." },
    ],
    tips: [
      { title: "Opposite your writing hand", body: "Right-handed? Put the task lamp on the left so your hand never shadows the page." },
      { title: "Match the screen", body: "Keep the room roughly as bright as your monitor to avoid tired eyes by mid-afternoon." },
      { title: "3000 K for work", body: "Slightly crisper light for focus, then switch to warm lamps when you clock off." },
    ],
  },
  {
    id: "hallway",
    vibe: "Coming home",
    time: "11:20 pm",
    kelvin: 2200,
    headline: "A warm first impression.",
    intro:
      "Hallways are the first and last thing you see each day. A rhythm of sconces at eye level makes a corridor feel like a gallery instead of a tunnel.",
    dark: true,
    theme: { bg: "#0d1a1c", surface: "#142628", fg: "#e6efed", muted: "rgba(230,239,237,0.62)", line: "rgba(230,239,237,0.12)", accent: "#d6b06a", onAccent: "#0d1a1c" },
    image: { src: u("photo-1763142106375-fb47c275ed45"), ratio: 900 / 1350, alt: "A dim hotel-style corridor with teal wainscoting and two glowing wall sconces" },
    filters: { off: "brightness(0.25) saturate(0.45)", on: "brightness(1.02) saturate(1.08)" },
    glows: [
      { x: 4.5, y: 37.5, size: 26 },
      { x: 90, y: 41, size: 24 },
    ],
    glowColor: "255,200,140",
    hotspots: [
      { slug: "ember-wall-sconce", x: 5, y: 37, kind: "look", label: "Wall sconce" },
      { slug: "crescent-wall-sconce", x: 90, y: 41, kind: "look", label: "Wall sconce" },
      { slug: "hearth-bell-pendant", x: 54, y: 13, kind: "add", label: "Swap the ceiling light" },
    ],
    recipe: [
      { layer: "Accent", slug: "ember-wall-sconce", note: "Sconces every 2 to 2.5 metres give a corridor its rhythm." },
      { layer: "Ambient", slug: "hearth-bell-pendant", note: "A pendant in the entry instead of a flat ceiling fitting." },
      { layer: "Task", slug: "atelier-table-lamp", note: "A lamp on the console for keys, post and a last look in the mirror." },
    ],
    tips: [
      { title: "165 cm from the floor", body: "Mount hallway sconces at about eye level so the light grazes the wall, not your eyes." },
      { title: "Space them evenly", body: "Two to two-and-a-half metres apart reads as intentional, like a gallery." },
      { title: "Never come home to dark", body: "Put the entry on a timer or smart switch so it is warm when you walk in." },
    ],
  },
  {
    id: "kitchen",
    vibe: "First light",
    time: "7:05 am",
    kelvin: 3000,
    headline: "Bright where it counts.",
    intro:
      "Kitchens need real task light on the worktops, then something warmer over the island so the room still feels like home at ten at night.",
    dark: false,
    theme: { bg: "#f6ecdf", surface: "#fdf8f1", fg: "#2b1f16", muted: "rgba(43,31,22,0.72)", line: "rgba(43,31,22,0.12)", accent: "#ac4d29", onAccent: "#fdf8f1" },
    image: { src: u("photo-1556912167-f556f1f39fdf"), ratio: 900 / 593, alt: "A bright kitchen with two opal globe pendants over a marble island and wooden stools" },
    filters: { off: "brightness(0.6) saturate(0.5) hue-rotate(-14deg)", on: "brightness(1.05) saturate(1.12)" },
    glows: [
      { x: 32.7, y: 13, size: 16 },
      { x: 69, y: 13, size: 16 },
      { x: 49.5, y: 25, size: 10 },
    ],
    glowColor: "255,226,180",
    hotspots: [
      { slug: "orbit-opal-pendant", x: 32.7, y: 13, kind: "look", label: "Opal globe pendant" },
      { slug: "noir-cone-pendant", x: 49.5, y: 25, kind: "look", label: "Light over the sink" },
      { slug: "prism-cluster-pendant", x: 82, y: 44, kind: "add", label: "Add colour over the island" },
    ],
    recipe: [
      { layer: "Ambient", slug: "prism-cluster-pendant", note: "A cluster over the island that turns warm and low for dinner." },
      { layer: "Task", slug: "noir-cone-pendant", note: "Tight, bright beams for chopping. Three in a row over two metres." },
      { layer: "Accent", slug: "filament-drop-pendant", note: "A bare-bulb drop over the sink or the breakfast nook." },
    ],
    tips: [
      { title: "75–90 cm above the worktop", body: "Island pendants hung at this height light the surface without blocking the view across it." },
      { title: "Task first, mood second", body: "Get the worktops bright, then layer warm pendants on a separate dimmer." },
      { title: "3000 K to cook, warmer to eat", body: "Slightly crisper light for prep, then dim warmer once the plates come out." },
    ],
  },
];

export function getRoomVibe(id: string) {
  return roomVibes.find((r) => r.id === id);
}

export function nextRoom(id: Room) {
  const i = roomVibes.findIndex((r) => r.id === id);
  return roomVibes[(i + 1) % roomVibes.length];
}

export function roomName(id: Room) {
  return rooms.find((r) => r.id === id)!.name;
}

export function themeVars(t: RoomTheme): CSSProperties {
  return {
    ["--room-bg" as string]: t.bg,
    ["--room-surface" as string]: t.surface,
    ["--room-fg" as string]: t.fg,
    ["--room-muted" as string]: t.muted,
    ["--room-line" as string]: t.line,
    ["--room-accent" as string]: t.accent,
    ["--room-on-accent" as string]: t.onAccent,
  };
}
