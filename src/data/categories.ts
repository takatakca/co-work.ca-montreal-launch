// Marketplace category catalog for CO WORK.CA.
// Status is honest: "available" = live searchable inventory, "request" = request-based,
// "coming_soon" = announced only (storefronts, apartments) and never searchable.
import {
  Users, Building2, Presentation, CalendarDays, Armchair, Mailbox, PartyPopper, Users2, Store, Home,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "@/i18n/translations";
import type { LangPair, ProductSlug } from "@/data/site-pages";

export type CategoryStatus = "available" | "request" | "coming_soon";

export type MarketplaceCategory = {
  id: string;
  /** Linked product page slug, when the category maps to live inventory. */
  product?: ProductSlug;
  icon: LucideIcon;
  name: LangPair<string>;
  short: LangPair<string>;
  bestFor: LangPair<string>;
  price: LangPair<string>;
  status: CategoryStatus;
  /** Keywords injected into the search query when the chip is selected. */
  intent: LangPair<string>;
};

export const categoryStatusLabel: Record<CategoryStatus, Record<Lang, string>> = {
  available: { en: "Available", fr: "Disponible" },
  request: { en: "Request-based", fr: "Sur demande" },
  coming_soon: { en: "Coming soon", fr: "Bientôt" },
};

export const categoryStatusClass: Record<CategoryStatus, string> = {
  available: "border-brand/30 bg-brand/10 text-brand",
  request: "border-border bg-secondary text-foreground/75",
  coming_soon: "border-border bg-muted text-muted-foreground",
};

export const categories: MarketplaceCategory[] = [
  {
    id: "coworking",
    product: "memberships",
    icon: Users,
    name: { en: "Coworking", fr: "Coworking" },
    short: {
      en: "Shared professional floors with meeting-room credits and month-to-month terms.",
      fr: "Étages professionnels partagés avec crédits de salle de réunion et conditions mensuelles.",
    },
    bestFor: { en: "Freelancers and hybrid teams", fr: "Pigistes et équipes hybrides" },
    price: { en: "from C$408 / mo", fr: "dès 408 $ CA / mois" },
    status: "available",
    intent: { en: "coworking membership shared desk", fr: "abonnement coworking poste partagé" },
  },
  {
    id: "private-office",
    product: "private-office",
    icon: Building2,
    name: { en: "Private offices", fr: "Bureaux privés" },
    short: {
      en: "Lockable move-in ready suites for teams that need privacy and their own door.",
      fr: "Suites verrouillables clés en main pour les équipes qui veulent leur propre porte.",
    },
    bestFor: { en: "Growing companies", fr: "Entreprises en croissance" },
    price: { en: "on request", fr: "sur demande" },
    status: "request",
    intent: { en: "private office for my team", fr: "bureau privé pour mon équipe" },
  },
  {
    id: "meeting-rooms",
    product: "meeting-rooms",
    icon: Presentation,
    name: { en: "Meeting rooms", fr: "Salles de réunion" },
    short: {
      en: "Hourly rooms with screens, whiteboards and video-call setups for client sessions.",
      fr: "Salles à l'heure avec écrans, tableaux blancs et visioconférence pour vos clients.",
    },
    bestFor: { en: "Client meetings and interviews", fr: "Rencontres clients et entrevues" },
    price: { en: "from C$45 / hour", fr: "dès 45 $ CA / heure" },
    status: "available",
    intent: { en: "meeting room hourly booking", fr: "salle de réunion à l'heure" },
  },
  {
    id: "day-pass",
    product: "day-pass",
    icon: CalendarDays,
    name: { en: "Day passes", fr: "Laissez-passer" },
    short: {
      en: "One-day desk access when you're in town or between offices.",
      fr: "Accès à un poste pour une journée, de passage ou entre deux bureaux.",
    },
    bestFor: { en: "Visitors and drop-ins", fr: "Visiteurs et passages" },
    price: { en: "from C$54 / day", fr: "dès 54 $ CA / jour" },
    status: "available",
    intent: { en: "day pass single desk today", fr: "laissez-passer journalier un poste" },
  },
  {
    id: "dedicated-desk",
    product: "dedicated-desk",
    icon: Armchair,
    name: { en: "Dedicated desks", fr: "Postes dédiés" },
    short: {
      en: "The same desk every day, with lockable storage and a business address.",
      fr: "Le même bureau chaque jour, avec rangement verrouillable et adresse d'affaires.",
    },
    bestFor: { en: "Full-time independents", fr: "Travailleurs autonomes" },
    price: { en: "from C$625 / mo", fr: "dès 625 $ CA / mois" },
    status: "available",
    intent: { en: "dedicated desk permanent", fr: "poste dédié permanent" },
  },
  {
    id: "virtual-office",
    product: "virtual-office",
    icon: Mailbox,
    name: { en: "Virtual offices", fr: "Bureaux virtuels" },
    short: {
      en: "A Montreal business address with mail handling, without renting a room.",
      fr: "Une adresse d'affaires montréalaise avec gestion du courrier, sans louer de local.",
    },
    bestFor: { en: "Remote founders", fr: "Fondateurs à distance" },
    price: { en: "from C$99 / mo", fr: "dès 99 $ CA / mois" },
    status: "available",
    intent: { en: "virtual office business address mail", fr: "bureau virtuel adresse d'affaires courrier" },
  },
  {
    id: "event-space",
    product: "event-space",
    icon: PartyPopper,
    name: { en: "Event spaces", fr: "Espaces événementiels" },
    short: {
      en: "Character venues for launches, panels and offsites, with AV support.",
      fr: "Lieux de caractère pour lancements, panels et journées d'équipe, avec soutien AV.",
    },
    bestFor: { en: "Launches and workshops", fr: "Lancements et ateliers" },
    price: { en: "on request", fr: "sur demande" },
    status: "request",
    intent: { en: "event space venue for guests", fr: "espace événementiel pour invités" },
  },
  {
    id: "team-suite",
    product: "team-suite",
    icon: Users2,
    name: { en: "Team suites", fr: "Suites d'équipe" },
    short: {
      en: "A private floor or wing configured around how your team actually works.",
      fr: "Un étage ou une aile privée configuré selon le fonctionnement réel de votre équipe.",
    },
    bestFor: { en: "Scale-ups and enterprise", fr: "Scale-ups et grandes entreprises" },
    price: { en: "on request", fr: "sur demande" },
    status: "request",
    intent: { en: "team suite private floor large team", fr: "suite d'équipe étage privé grande équipe" },
  },
  {
    id: "storefront",
    icon: Store,
    name: { en: "Storefronts", fr: "Locaux commerciaux" },
    short: {
      en: "Street-level retail and commercial units. Operator onboarding opens first.",
      fr: "Locaux commerciaux au rez-de-chaussée. L'intégration des opérateurs ouvre en premier.",
    },
    bestFor: { en: "Retail and service brands", fr: "Commerces et services" },
    price: { en: "not yet listed", fr: "pas encore répertorié" },
    status: "coming_soon",
    intent: { en: "storefront retail space", fr: "local commercial" },
  },
];

/** Categories the search engine is allowed to use. Coming-soon ones are never searchable. */
export const searchableCategories = categories.filter((c) => c.status !== "coming_soon");

/** Announced-only roadmap categories, shown in roadmap context only. */
export const roadmapCategories: { id: string; icon: LucideIcon; name: LangPair<string>; note: LangPair<string> }[] = [
  {
    id: "storefront",
    icon: Store,
    name: { en: "Storefronts", fr: "Locaux commerciaux" },
    note: { en: "Operator onboarding first, then public listings.", fr: "Intégration des opérateurs d'abord, puis listes publiques." },
  },
  {
    id: "apartment",
    icon: Home,
    name: { en: "Apartments", fr: "Appartements" },
    note: { en: "Future category — not searchable and not accepting listings yet.", fr: "Catégorie future — non consultable et sans dépôt d'annonces." },
  },
];
