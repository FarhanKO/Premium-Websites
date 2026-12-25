import type { Metadata } from "next";

import { RoomsIndex } from "@/components/rooms/rooms-index";

export const metadata: Metadata = {
  title: "Rooms",
  alternates: { canonical: "rooms/" },
  description: "Six rooms, six kinds of light. Explore lighting ideas, recipes and pieces for every room in the home.",
};

export default function RoomsPage() {
  return <RoomsIndex />;
}
