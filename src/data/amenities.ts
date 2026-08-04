import type { Lang } from "@/i18n/translations";

/** Canonical amenity keys — used for filtering, grouping and bilingual labels. */
export type AmenityKey =
  | "wifi"
  | "meetingRooms"
  | "phoneBooths"
  | "printing"
  | "coffee"
  | "kitchen"
  | "lounge"
  | "terrace"
  | "naturalLight"
  | "skylineViews"
  | "reception"
  | "mailHandling"
  | "eventSpace"
  | "podcastRoom"
  | "metroAccess"
  | "parking"
  | "bikeStorage"
  | "accessible"
  | "access247"
  | "showers";

export type AmenityCategory = "essentials" | "comfort" | "business" | "access";

export const amenityCategoryLabels: Record<AmenityCategory, Record<Lang, string>> = {
  essentials: { en: "Work essentials", fr: "Essentiels de travail" },
  comfort: { en: "Comfort", fr: "Confort" },
  business: { en: "Business services", fr: "Services aux entreprises" },
  access: { en: "Building & access", fr: "Immeuble et accès" },
};

export const amenities: Record<AmenityKey, { category: AmenityCategory; label: Record<Lang, string> }> = {
  wifi: { category: "essentials", label: { en: "High-speed Wi-Fi", fr: "Wi-Fi haute vitesse" } },
  meetingRooms: { category: "essentials", label: { en: "Meeting rooms", fr: "Salles de réunion" } },
  phoneBooths: { category: "essentials", label: { en: "Phone booths", fr: "Cabines téléphoniques" } },
  printing: { category: "essentials", label: { en: "Printing & scanning", fr: "Impression et numérisation" } },
  coffee: { category: "comfort", label: { en: "Coffee & tea bar", fr: "Café et thé" } },
  kitchen: { category: "comfort", label: { en: "Shared kitchen", fr: "Cuisine commune" } },
  lounge: { category: "comfort", label: { en: "Lounge areas", fr: "Espaces salon" } },
  terrace: { category: "comfort", label: { en: "Outdoor terrace", fr: "Terrasse extérieure" } },
  naturalLight: { category: "comfort", label: { en: "Abundant natural light", fr: "Beaucoup de lumière naturelle" } },
  skylineViews: { category: "comfort", label: { en: "Skyline views", fr: "Vue sur les gratte-ciels" } },
  reception: { category: "business", label: { en: "Staffed reception", fr: "Réception avec personnel" } },
  mailHandling: { category: "business", label: { en: "Mail & package handling", fr: "Gestion du courrier et des colis" } },
  eventSpace: { category: "business", label: { en: "Event space", fr: "Espace événementiel" } },
  podcastRoom: { category: "business", label: { en: "Podcast / recording room", fr: "Studio balado" } },
  metroAccess: { category: "access", label: { en: "Metro within walking distance", fr: "Métro à distance de marche" } },
  parking: { category: "access", label: { en: "Parking nearby", fr: "Stationnement à proximité" } },
  bikeStorage: { category: "access", label: { en: "Secure bike storage", fr: "Range-vélos sécurisé" } },
  accessible: { category: "access", label: { en: "Step-free access", fr: "Accès sans marches" } },
  access247: { category: "access", label: { en: "24/7 member access", fr: "Accès membres 24/7" } },
  showers: { category: "comfort", label: { en: "Showers", fr: "Douches" } },
};

export const amenityLabel = (key: AmenityKey, lang: Lang) => amenities[key].label[lang];

export const allAmenityKeys = Object.keys(amenities) as AmenityKey[];

export function groupAmenities(keys: AmenityKey[]): Record<AmenityCategory, AmenityKey[]> {
  const out: Record<AmenityCategory, AmenityKey[]> = {
    essentials: [],
    comfort: [],
    business: [],
    access: [],
  };
  for (const k of keys) out[amenities[k].category].push(k);
  return out;
}

// ---------- Presentation helpers ----------

import {
  Wifi, Users, PhoneCall, Printer, Coffee, Utensils, Sofa, TreePalm, Sun,
  Building2, ConciergeBell, Mail, PartyPopper, Mic, TrainFront, CircleParking,
  Bike, Accessibility, Clock, ShowerHead, type LucideIcon,
} from "lucide-react";

export const amenityIcons: Record<AmenityKey, LucideIcon> = {
  wifi: Wifi,
  meetingRooms: Users,
  phoneBooths: PhoneCall,
  printing: Printer,
  coffee: Coffee,
  kitchen: Utensils,
  lounge: Sofa,
  terrace: TreePalm,
  naturalLight: Sun,
  skylineViews: Building2,
  reception: ConciergeBell,
  mailHandling: Mail,
  eventSpace: PartyPopper,
  podcastRoom: Mic,
  metroAccess: TrainFront,
  parking: CircleParking,
  bikeStorage: Bike,
  accessible: Accessibility,
  access247: Clock,
  showers: ShowerHead,
};

/** Longer-form amenity explainers shown in the accordion on the homepage. */
export const amenityDetails: { id: string; title: Record<Lang, string>; body: Record<Lang, string> }[] = [
  {
    id: "connectivity",
    title: { en: "Connectivity & tech", fr: "Connectivité et technologie" },
    body: {
      en: "Business-grade fibre Wi-Fi across every floor, wired connections in private offices, and screens with HDMI in each meeting room.",
      fr: "Wi-Fi fibre de calibre professionnel à chaque étage, connexions filaires dans les bureaux privés et écrans HDMI dans chaque salle de réunion.",
    },
  },
  {
    id: "meeting",
    title: { en: "Meeting & focus space", fr: "Salles de réunion et espaces de concentration" },
    body: {
      en: "Bookable meeting rooms from 2 to 14 people, soundproof phone booths for calls, and quiet zones where headphones are the norm.",
      fr: "Salles de réunion réservables de 2 à 14 personnes, cabines insonorisées pour les appels et zones silencieuses.",
    },
  },
  {
    id: "hospitality",
    title: { en: "Hospitality", fr: "Accueil et confort" },
    body: {
      en: "Filter coffee, espresso and tea all day, a stocked shared kitchen, and a community team on site to greet your guests.",
      fr: "Café filtre, espresso et thé toute la journée, cuisine commune équipée et équipe sur place pour accueillir vos invités.",
    },
  },
  {
    id: "business",
    title: { en: "Business services", fr: "Services aux entreprises" },
    body: {
      en: "Mail and package handling, printing and scanning, a professional business address, and event space for launches and workshops.",
      fr: "Gestion du courrier et des colis, impression et numérisation, adresse d'affaires professionnelle et espace pour vos événements.",
    },
  },
  {
    id: "access",
    title: { en: "Access & getting there", fr: "Accès et déplacements" },
    body: {
      en: "Every location sits within walking distance of a metro station, with secure bike storage, nearby parking and step-free entry.",
      fr: "Chaque emplacement est à distance de marche du métro, avec range-vélos sécurisé, stationnement à proximité et accès sans marches.",
    },
  },
];
