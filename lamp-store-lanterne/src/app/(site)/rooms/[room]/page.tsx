import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RoomView } from "@/components/rooms/room-view";
import { getRoomVibe, roomName, roomVibes } from "@/lib/room-vibes";

type Props = { params: Promise<{ room: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return roomVibes.map((r) => ({ room: r.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { room } = await params;
  const vibe = getRoomVibe(room);
  if (!vibe) return {};
  return {
    title: `${roomName(vibe.id)} lighting`,
    alternates: { canonical: `rooms/${vibe.id}/` },
    description: `${vibe.headline} ${vibe.intro}`,
    openGraph: { images: [{ url: `${vibe.image.src}?w=1200&q=75&auto=format&fit=crop` }] },
  };
}

export default async function RoomPage({ params }: Props) {
  const { room } = await params;
  const vibe = getRoomVibe(room);
  if (!vibe) notFound();
  // key: replay the lights-on moment when moving from one room to the next
  return <RoomView key={vibe.id} id={vibe.id} />;
}
