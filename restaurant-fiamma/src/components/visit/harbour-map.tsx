import { MapPin } from "lucide-react";

import { fullAddress, site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Illustrated neighbourhood map (the address is fictional, so no map embed). */
/** The street in the drawing. It belongs to the sample address, so a real address gets a link to a real map instead. */
const DRAWN_STREET = "214 Lantern Row";

export function HarbourMap({ className }: { className?: string }) {
  if (site.address.street !== DRAWN_STREET) return <AddressCard className={className} />;
  return (
    <div className={cn("relative overflow-hidden rounded-[28px] border border-line bg-[#f1eadc]", className)}>
      <svg viewBox="0 0 600 420" className="size-full" role="img" aria-label="Illustrated map: we're on Lantern Row, one block up from the harbour, opposite the Market Hall.">
        <defs>
          <pattern id="map-water" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <path d="M0 7 Q3.5 4 7 7 T14 7" fill="none" stroke="#b9d0cf" strokeWidth="1" />
          </pattern>
        </defs>
        {/* harbour */}
        <path d="M0 300 C120 280 180 330 300 318 S500 280 600 300 V420 H0 Z" fill="#dfeae8" />
        <path d="M0 300 C120 280 180 330 300 318 S500 280 600 300 V420 H0 Z" fill="url(#map-water)" />
        <rect x="380" y="300" width="70" height="44" rx="4" fill="#efe6d4" stroke="#d8ccb4" />
        {/* park */}
        <path d="M40 40 h150 v90 h-150 Z" rx="16" fill="#dfe8d3" />
        {[60, 95, 130, 165].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 70 : 100} r="11" fill="#c6d7b5" />
        ))}
        {/* blocks */}
        {[
          [230, 40, 130, 90],
          [400, 40, 160, 90],
          [40, 170, 150, 90],
          [400, 170, 160, 90],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="10" fill="#e8dfcd" />
        ))}
        {/* market hall */}
        <rect x="230" y="170" width="130" height="90" rx="10" fill="#f6d9cf" />
        {/* streets */}
        <g stroke="#fbf7ef" strokeWidth="18" strokeLinecap="round" fill="none">
          <path d="M0 150 H600" />
          <path d="M210 0 V300" />
          <path d="M380 0 V300" />
          <path d="M0 275 C150 268 450 268 600 275" />
        </g>
        <path d="M0 150 H600" stroke="var(--color-tomato)" strokeWidth="2.5" strokeDasharray="6 6" opacity=".7" />
        {/* labels */}
        <g className="font-mono" style={{ fontSize: 10, letterSpacing: "0.16em", fill: "#857a6e", textTransform: "uppercase" }}>
          <text x="20" y="144">Lantern Row</text>
          <text x="248" y="220">Market hall</text>
          <text x="64" y="125">Rope Walk Park</text>
          <text x="388" y="326" style={{ fontSize: 9 }}>Ferry</text>
          <text x="40" y="380">Old Harbour</text>
          <text x="218" y="20" transform="rotate(90 218 20)">Chandler St</text>
          <text x="388" y="20" transform="rotate(90 388 20)">Wharf Lane</text>
        </g>
        {/* parking */}
        <g transform="translate(470 196)">
          <rect width="26" height="26" rx="6" fill="#3f5e36" />
          <text x="13" y="18" textAnchor="middle" style={{ fontSize: 15, fontWeight: 700, fill: "#fcfaf5" }}>
            P
          </text>
        </g>
        {/* pin */}
        <g transform="translate(300 150)">
          <circle r="26" fill="var(--color-tomato)" opacity=".18">
            <animate attributeName="r" values="14;34;14" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values=".35;0;.35" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <path d="M0 -40 C16 -40 24 -28 24 -18 C24 -4 0 14 0 14 C0 14 -24 -4 -24 -18 C-24 -28 -16 -40 0 -40 Z" fill="var(--color-tomato)" transform="translate(0 -6)" />
          <circle cy="-24" r="8" fill="#fcfaf5" />
        </g>
      </svg>
      <div className="absolute left-1/2 top-[22%] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper shadow-lg">
        {site.name} · {site.address.street}
      </div>
    </div>
  );
}

function AddressCard({ className }: { className?: string }) {
  const href = site.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${fullAddress()}`)}`;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cn("linen group flex flex-col items-center justify-center rounded-[28px] border border-line p-8 text-center", className)}>
      <MapPin size={34} className="text-tomato" />
      <span className="mt-4 font-condensed text-4xl font-extrabold uppercase leading-none text-tomato">{site.address.street}</span>
      <span className="mt-2 text-ink-2">{[site.address.area, site.address.city].filter(Boolean).join(", ")}</span>
      <span className="mt-5 font-semibold underline underline-offset-4">Open in Google Maps</span>
    </a>
  );
}
