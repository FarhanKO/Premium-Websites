import type { Room } from "@/lib/rooms";

type Space = { x: number; y: number; w: number; h: number; label: string; tone?: "outdoor" | "water" };

/* Plans drawn on a 100 × 64 grid; the sea is always at the bottom of the drawing. */
const PLANS: Record<NonNullable<Room["plan"]>, Space[]> = {
  garden: [
    { x: 4, y: 4, w: 56, h: 40, label: "Bedroom" },
    { x: 60, y: 4, w: 36, h: 22, label: "Bath" },
    { x: 60, y: 26, w: 36, h: 18, label: "Dressing" },
    { x: 4, y: 44, w: 92, h: 16, label: "Stone terrace", tone: "outdoor" },
  ],
  sea: [
    { x: 4, y: 4, w: 34, h: 24, label: "Bath" },
    { x: 4, y: 28, w: 34, h: 18, label: "Entry" },
    { x: 38, y: 4, w: 58, h: 42, label: "Bedroom" },
    { x: 38, y: 46, w: 58, h: 14, label: "Balcony", tone: "outdoor" },
  ],
  junior: [
    { x: 4, y: 4, w: 30, h: 22, label: "Bath" },
    { x: 4, y: 26, w: 30, h: 20, label: "Dressing" },
    { x: 34, y: 4, w: 32, h: 42, label: "Bedroom" },
    { x: 66, y: 4, w: 30, h: 42, label: "Corner salon" },
    { x: 34, y: 46, w: 62, h: 14, label: "Balcony", tone: "outdoor" },
  ],
  belle: [
    { x: 4, y: 4, w: 24, h: 20, label: "Bath" },
    { x: 4, y: 24, w: 24, h: 22, label: "Dressing" },
    { x: 28, y: 4, w: 34, h: 42, label: "Bedroom" },
    { x: 62, y: 4, w: 34, h: 24, label: "Salon" },
    { x: 62, y: 28, w: 34, h: 18, label: "Dining" },
    { x: 28, y: 46, w: 30, h: 14, label: "Balcony", tone: "outdoor" },
    { x: 62, y: 46, w: 34, h: 14, label: "Balcony", tone: "outdoor" },
  ],
  pavilion: [
    { x: 4, y: 4, w: 30, h: 26, label: "Bedroom" },
    { x: 4, y: 30, w: 30, h: 16, label: "Twin room" },
    { x: 34, y: 4, w: 22, h: 22, label: "Bath" },
    { x: 34, y: 26, w: 22, h: 20, label: "Kitchen" },
    { x: 56, y: 4, w: 40, h: 26, label: "Living" },
    { x: 56, y: 30, w: 40, h: 16, label: "Terrace", tone: "outdoor" },
    { x: 4, y: 46, w: 92, h: 14, label: "Plunge pool", tone: "water" },
  ],
  solenne: [
    { x: 4, y: 4, w: 22, h: 20, label: "Bedroom" },
    { x: 4, y: 24, w: 22, h: 22, label: "Bedroom" },
    { x: 26, y: 4, w: 16, h: 20, label: "Bath" },
    { x: 26, y: 24, w: 16, h: 22, label: "Library" },
    { x: 42, y: 4, w: 32, h: 42, label: "Long salon" },
    { x: 74, y: 4, w: 22, h: 22, label: "Master" },
    { x: 74, y: 26, w: 22, h: 20, label: "Bath" },
    { x: 4, y: 46, w: 92, h: 14, label: "Loggia · seven arches", tone: "outdoor" },
  ],
};

export function FloorPlan({ room, plan }: { room: Room; plan: NonNullable<Room["plan"]> }) {
  const spaces = PLANS[plan];
  return (
    <figure>
      <svg viewBox="0 0 100 70" className="w-full text-ink" role="img" aria-label={`Floor plan of the ${room.name}`}>
        <defs>
          <pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="2" stroke="currentColor" strokeWidth="0.25" opacity="0.35" />
          </pattern>
          <pattern id="water" width="4" height="2" patternUnits="userSpaceOnUse">
            <path d="M0 1 Q1 0 2 1 T4 1" fill="none" stroke="#4b6774" strokeWidth="0.25" opacity="0.6" />
          </pattern>
        </defs>
        {spaces.map((s, i) => (
          <g key={i}>
            <rect
              x={s.x}
              y={s.y}
              width={s.w}
              height={s.h}
              fill={s.tone === "outdoor" ? "url(#hatch)" : s.tone === "water" ? "url(#water)" : "none"}
              stroke="currentColor"
              strokeWidth={s.tone ? 0.3 : 0.6}
            />
            <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 1} textAnchor="middle" style={{ fontFamily: "var(--font-sans)", fontSize: 2.4, letterSpacing: "0.12em", textTransform: "uppercase" }} fill="currentColor" opacity="0.75">
              {s.label}
            </text>
          </g>
        ))}
        <text x="50" y="68" textAnchor="middle" style={{ fontFamily: "var(--font-display)", fontSize: 2.8, fontStyle: "italic" }} fill="currentColor" opacity="0.6">
          {room.view === "Garden" ? "the citrus walk" : "the sea"}
        </text>
      </svg>
      <figcaption className="eyebrow mt-4 flex justify-between text-ink-3">
        <span>Indicative plan</span>
        <span>{room.size} m²</span>
      </figcaption>
    </figure>
  );
}
