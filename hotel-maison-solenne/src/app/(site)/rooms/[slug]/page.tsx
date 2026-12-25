import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RoomDetail } from "@/components/rooms/room-detail";
import { sized } from "@/lib/media";
import { getRoom } from "@/lib/rooms";
import { loadLive } from "@/server/live";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await loadLive();
  const room = getRoom((await params).slug);
  if (!room) return {};
  const description = `${room.summary} ${room.size} m², sleeps ${room.sleeps}.`;
  return { title: room.name, description, alternates: { canonical: `rooms/${room.slug}/` }, openGraph: { title: room.name, description, images: [sized(room.images[0].src, 1200, 630)] } };
}

export default async function RoomPage({ params }: Props) {
  await loadLive();
  const room = getRoom((await params).slug);
  if (!room) notFound();
  return <RoomDetail key={room.slug} room={room} />;
}
