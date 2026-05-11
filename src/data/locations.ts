import downtown from "@/assets/loc-downtown.jpg";
import oldmtl from "@/assets/loc-oldmtl.jpg";
import pvm from "@/assets/loc-pvm.jpg";

export type Location = {
  id: string;
  name: string;
  neighborhood: string;
  rating: number;
  image: string;
  dayPass: string;
  membership: string;
  extra: string;
  amenities: string[];
  badge?: string;
};

export const locations: Location[] = [
  {
    id: "downtown",
    name: "Downtown Sainte-Catherine",
    neighborhood: "Downtown Montreal",
    rating: 4.8,
    image: downtown,
    dayPass: "from C$54/day",
    membership: "from C$408/mo",
    extra: "Meeting rooms and private offices available",
    amenities: ["Metro nearby", "Meeting rooms", "Phone booths", "Fast Wi-Fi", "Coffee bar"],
    badge: "Popular",
  },
  {
    id: "oldmtl",
    name: "Old Montreal Saint-Antoine",
    neighborhood: "Old Montreal",
    rating: 4.7,
    image: oldmtl,
    dayPass: "from C$54/day",
    membership: "from C$408/mo",
    extra: "Dedicated Desk: Price on request",
    amenities: ["Historic district", "Client-friendly", "Event space", "Parking nearby"],
    badge: "Flexible terms",
  },
  {
    id: "pvm",
    name: "Place Ville-Marie District",
    neighborhood: "Ville-Marie",
    rating: 4.6,
    image: pvm,
    dayPass: "from C$54/day",
    membership: "from C$408/mo",
    extra: "Dedicated Desk: Price on request",
    amenities: ["Central business district", "Skyline views", "Meeting rooms", "Lounge areas"],
    badge: "Best for teams",
  },
];
