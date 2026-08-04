import downtown from "@/assets/loc-downtown.jpg";
import oldmtl from "@/assets/loc-oldmtl.jpg";
import pvm from "@/assets/loc-pvm.jpg";
import intDowntown from "@/assets/int-downtown.jpg";
import intOldmtl from "@/assets/int-oldmtl.jpg";
import intPvm from "@/assets/int-pvm.jpg";
import type { AmenityKey } from "@/data/amenities";
import type { Lang } from "@/i18n/translations";
import type { LangPair, LocationSlug, ProductSlug } from "@/data/site-pages";

export type LocationBadge = "popular" | "bestForTeams" | "flexibleTerms" | "clientFriendly" | "newlyRenovated";

export const locationBadgeLabels: Record<LocationBadge, Record<Lang, string>> = {
  popular: { en: "Popular", fr: "Populaire" },
  bestForTeams: { en: "Best for teams", fr: "Idéal pour les équipes" },
  flexibleTerms: { en: "Flexible terms", fr: "Conditions flexibles" },
  clientFriendly: { en: "Great for client meetings", fr: "Parfait pour recevoir des clients" },
  newlyRenovated: { en: "Newly renovated", fr: "Récemment rénové" },
};

export type AvailabilityKey = "tours" | "meetingRooms" | "privateOffices" | "dayPasses";

export const availabilityLabels: Record<AvailabilityKey, Record<Lang, string>> = {
  tours: { en: "Tours available this week", fr: "Visites offertes cette semaine" },
  meetingRooms: { en: "Meeting rooms on request", fr: "Salles de réunion sur demande" },
  privateOffices: { en: "Private offices by request", fr: "Bureaux privés sur demande" },
  dayPasses: { en: "Day passes on request", fr: "Laissez-passer sur demande" },
};

export type LocationPrices = {
  dayPass: LangPair<string>;
  membership: LangPair<string>;
  dedicatedDesk: LangPair<string>;
  privateOffice: LangPair<string>;
};

export type Location = {
  id: string;
  slug: LocationSlug;
  path: LangPair<string>;
  name: LangPair<string>;
  neighborhood: LangPair<string>;
  shortDescription: LangPair<string>;
  addressLabel: LangPair<string>;
  transit: LangPair<string>;
  hours: LangPair<string>;
  serviceArea: LangPair<string>;
  bestFor: LangPair<string>;
  nearby: LangPair<string[]>;
  rating: number;
  reviewCount: number;
  badges: LocationBadge[];
  prices: LocationPrices;
  /** Lowest day-pass price in CAD — used by the budget filter and sorting. */
  fromPrice: number;
  /** Largest team the location can host — used by the team-size filter. */
  maxTeamSize: number;
  workspaceTypes: ProductSlug[];
  amenities: AmenityKey[];
  availability: AvailabilityKey[];
  images: { cover: string; interior: string };
};

export const locations: Location[] = [
  {
    id: "downtown",
    slug: "downtown-montreal",
    path: { en: "/locations/downtown-montreal", fr: "/fr/emplacements/centre-ville-montreal" },
    name: { en: "Downtown Sainte-Catherine", fr: "Centre-ville Sainte-Catherine" },
    neighborhood: { en: "Downtown Montreal", fr: "Centre-ville de Montréal" },
    shortDescription: {
      en: "Our busiest floor, steps from Sainte-Catherine. Built for focused solo work with meeting rooms when you need them.",
      fr: "Notre étage le plus animé, à deux pas de Sainte-Catherine. Conçu pour le travail concentré, avec salles de réunion au besoin.",
    },
    addressLabel: { en: "Sainte-Catherine corridor · Downtown", fr: "Corridor Sainte-Catherine · Centre-ville" },
    transit: { en: "Walking distance to McGill and Peel metro stations", fr: "À distance de marche des stations McGill et Peel" },
    hours: { en: "Mon–Fri 8:00–19:00 · member access outside hours on request", fr: "Lun–ven 8 h–19 h · accès membres hors horaire sur demande" },
    serviceArea: { en: "Serving downtown, Golden Square Mile and Quartier des spectacles", fr: "Dessert le centre-ville, le Mille carré doré et le Quartier des spectacles" },
    bestFor: { en: "Freelancers, consultants and hybrid workers", fr: "Pigistes, consultants et travailleurs hybrides" },
    nearby: {
      en: ["Golden Square Mile", "Quartier des spectacles", "Concordia campus", "Griffintown"],
      fr: ["Mille carré doré", "Quartier des spectacles", "Campus Concordia", "Griffintown"],
    },
    rating: 4.8,
    reviewCount: 126,
    badges: ["popular", "newlyRenovated"],
    prices: {
      dayPass: { en: "from C$54 / day", fr: "dès 54 $ CA / jour" },
      membership: { en: "from C$408 / mo", fr: "dès 408 $ CA / mois" },
      dedicatedDesk: { en: "from C$625 / mo", fr: "dès 625 $ CA / mois" },
      privateOffice: { en: "on request", fr: "sur demande" },
    },
    fromPrice: 54,
    maxTeamSize: 30,
    workspaceTypes: ["day-pass", "memberships", "dedicated-desk", "private-office", "meeting-rooms", "virtual-office"],
    amenities: [
      "wifi", "meetingRooms", "phoneBooths", "printing", "coffee", "kitchen", "lounge",
      "naturalLight", "reception", "mailHandling", "metroAccess", "bikeStorage", "accessible", "access247",
    ],
    availability: ["tours", "meetingRooms", "dayPasses"],
    images: { cover: downtown, interior: intDowntown },
  },
  {
    id: "oldmtl",
    slug: "old-montreal",
    path: { en: "/locations/old-montreal", fr: "/fr/emplacements/vieux-montreal" },
    name: { en: "Old Montreal Saint-Antoine", fr: "Vieux-Montréal Saint-Antoine" },
    neighborhood: { en: "Old Montreal", fr: "Vieux-Montréal" },
    shortDescription: {
      en: "Stone walls, timber beams and quiet corners. The place to bring a client and still get real work done.",
      fr: "Murs de pierre, poutres de bois et coins tranquilles. L'endroit où recevoir un client tout en restant productif.",
    },
    addressLabel: { en: "Saint-Antoine Ouest · Old Montreal", fr: "Saint-Antoine Ouest · Vieux-Montréal" },
    transit: { en: "Short walk from Square-Victoria–OACI and Place-d'Armes metro", fr: "À courte marche des stations Square-Victoria–OACI et Place-d'Armes" },
    hours: { en: "Mon–Fri 8:30–18:30 · weekend access on request", fr: "Lun–ven 8 h 30–18 h 30 · accès la fin de semaine sur demande" },
    serviceArea: { en: "Serving Old Montreal, the Old Port and Griffintown", fr: "Dessert le Vieux-Montréal, le Vieux-Port et Griffintown" },
    bestFor: { en: "Client-facing studios, agencies and small firms", fr: "Studios, agences et petites firmes qui reçoivent des clients" },
    nearby: {
      en: ["Old Port", "Griffintown", "International District", "Chinatown"],
      fr: ["Vieux-Port", "Griffintown", "Quartier international", "Quartier chinois"],
    },
    rating: 4.7,
    reviewCount: 94,
    badges: ["clientFriendly", "flexibleTerms"],
    prices: {
      dayPass: { en: "from C$54 / day", fr: "dès 54 $ CA / jour" },
      membership: { en: "from C$408 / mo", fr: "dès 408 $ CA / mois" },
      dedicatedDesk: { en: "on request", fr: "sur demande" },
      privateOffice: { en: "on request", fr: "sur demande" },
    },
    fromPrice: 54,
    maxTeamSize: 20,
    workspaceTypes: ["day-pass", "memberships", "dedicated-desk", "private-office", "meeting-rooms", "event-space"],
    amenities: [
      "wifi", "meetingRooms", "phoneBooths", "coffee", "kitchen", "lounge", "terrace",
      "reception", "eventSpace", "podcastRoom", "metroAccess", "parking", "bikeStorage",
    ],
    availability: ["tours", "meetingRooms", "privateOffices"],
    images: { cover: oldmtl, interior: intOldmtl },
  },
  {
    id: "pvm",
    slug: "place-ville-marie",
    path: { en: "/locations/place-ville-marie", fr: "/fr/emplacements/place-ville-marie" },
    name: { en: "Place Ville-Marie District", fr: "Quartier Place Ville-Marie" },
    neighborhood: { en: "Ville-Marie", fr: "Ville-Marie" },
    shortDescription: {
      en: "A tower-floor address with skyline meeting rooms — built for teams that need to scale without signing a lease.",
      fr: "Une adresse en tour avec salles de réunion panoramiques — pour les équipes qui grandissent sans signer de bail.",
    },
    addressLabel: { en: "Place Ville-Marie district · Ville-Marie", fr: "Quartier Place Ville-Marie · Ville-Marie" },
    transit: { en: "Direct underground-city link to Bonaventure and McGill metro", fr: "Lien direct par la ville souterraine vers Bonaventure et McGill" },
    hours: { en: "Mon–Fri 8:00–20:00 · 24/7 access for office members", fr: "Lun–ven 8 h–20 h · accès 24/7 pour les membres avec bureau" },
    serviceArea: { en: "Serving the central business district and Westmount", fr: "Dessert le centre des affaires et Westmount" },
    bestFor: { en: "Growing teams, sales offices and enterprise satellites", fr: "Équipes en croissance, bureaux de vente et antennes d'entreprise" },
    nearby: {
      en: ["Golden Square Mile", "Westmount", "Central Station", "Sainte-Catherine"],
      fr: ["Mille carré doré", "Westmount", "Gare Centrale", "Sainte-Catherine"],
    },
    rating: 4.6,
    reviewCount: 71,
    badges: ["bestForTeams"],
    prices: {
      dayPass: { en: "from C$59 / day", fr: "dès 59 $ CA / jour" },
      membership: { en: "from C$448 / mo", fr: "dès 448 $ CA / mois" },
      dedicatedDesk: { en: "from C$695 / mo", fr: "dès 695 $ CA / mois" },
      privateOffice: { en: "on request", fr: "sur demande" },
    },
    fromPrice: 59,
    maxTeamSize: 100,
    workspaceTypes: ["day-pass", "memberships", "dedicated-desk", "private-office", "meeting-rooms", "team-suite", "virtual-office"],
    amenities: [
      "wifi", "meetingRooms", "phoneBooths", "printing", "coffee", "kitchen", "lounge",
      "skylineViews", "naturalLight", "reception", "mailHandling", "metroAccess", "parking",
      "accessible", "access247", "showers",
    ],
    availability: ["tours", "meetingRooms", "privateOffices"],
    images: { cover: pvm, interior: intPvm },
  },
];

export const getLocationBySlug = (slug: string) => locations.find((l) => l.slug === slug);
