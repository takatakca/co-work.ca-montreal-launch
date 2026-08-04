import {
  CalendarDays, BadgeCheck, Armchair, Building2, Presentation, Mailbox, PartyPopper, Users2,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "@/i18n/translations";
import type { LangPair, ProductSlug } from "@/data/site-pages";
import type { LocationSlug } from "@/data/site-pages";

export type BillingType = "daily" | "monthly" | "hourly" | "custom";

export const billingLabels: Record<BillingType, Record<Lang, string>> = {
  daily: { en: "Billed per day", fr: "Facturé à la journée" },
  monthly: { en: "Billed monthly", fr: "Facturé mensuellement" },
  hourly: { en: "Billed per hour", fr: "Facturé à l'heure" },
  custom: { en: "Custom quote", fr: "Devis personnalisé" },
};

export type Product = {
  id: ProductSlug;
  icon: LucideIcon;
  label?: LangPair<string>;
  name: LangPair<string>;
  description: LangPair<string>;
  price: LangPair<string>;
  /** Numeric floor used for sorting and budget filters (CAD). 0 = quote only. */
  fromPrice: number;
  billing: BillingType;
  capacity: LangPair<string>;
  /** Team-size ceiling used by the team-size filter. */
  maxTeamSize: number;
  bestFor: LangPair<string>;
  features: LangPair<string[]>;
  cta: LangPair<string>;
  availableAt: LocationSlug[];
  highlight?: boolean;
};

export const products: Product[] = [
  {
    id: "day-pass",
    icon: CalendarDays,
    label: { en: "For new members", fr: "Pour les nouveaux membres" },
    name: { en: "Day Pass", fr: "Laissez-passer journalier" },
    description: {
      en: "Try a workspace for the day and get a productive desk exactly when you need one.",
      fr: "Essayez un espace pour la journée et obtenez un poste productif au moment voulu.",
    },
    price: { en: "from C$54 / day", fr: "dès 54 $ CA / jour" },
    fromPrice: 54,
    billing: "daily",
    capacity: { en: "1 person", fr: "1 personne" },
    maxTeamSize: 1,
    bestFor: { en: "Visitors and occasional drop-ins", fr: "Visiteurs et passages occasionnels" },
    features: {
      en: ["Open workspace desk", "High-speed Wi-Fi", "Lounge & kitchen access", "Phone-booth access"],
      fr: ["Poste en espace ouvert", "Wi-Fi haute vitesse", "Accès salon et cuisine", "Accès aux cabines"],
    },
    cta: { en: "Request a day pass", fr: "Demander un laissez-passer" },
    availableAt: ["downtown-montreal", "old-montreal", "place-ville-marie"],
  },
  {
    id: "memberships",
    icon: BadgeCheck,
    name: { en: "Coworking Membership", fr: "Abonnement coworking" },
    description: {
      en: "Monthly access across our Montreal locations, with meeting-room credits included.",
      fr: "Accès mensuel à nos emplacements montréalais, crédits de salle de réunion inclus.",
    },
    price: { en: "from C$408 / mo", fr: "dès 408 $ CA / mois" },
    fromPrice: 408,
    billing: "monthly",
    capacity: { en: "1–5 people", fr: "1 à 5 personnes" },
    maxTeamSize: 5,
    bestFor: { en: "Freelancers and hybrid teams", fr: "Pigistes et équipes hybrides" },
    features: {
      en: ["Access to all 3 locations", "Monthly meeting-room credits", "Member events", "Guest day-pass discounts"],
      fr: ["Accès aux 3 emplacements", "Crédits de salle de réunion mensuels", "Événements membres", "Rabais invités"],
    },
    cta: { en: "Request membership pricing", fr: "Demander les tarifs" },
    availableAt: ["downtown-montreal", "old-montreal", "place-ville-marie"],
    highlight: true,
  },
  {
    id: "dedicated-desk",
    icon: Armchair,
    name: { en: "Dedicated Desk", fr: "Bureau attitré" },
    description: {
      en: "Your own desk in a shared professional workspace — set up once and leave it there.",
      fr: "Votre propre bureau dans un espace partagé professionnel — installez-vous une fois pour toutes.",
    },
    price: { en: "from C$625 / mo", fr: "dès 625 $ CA / mois" },
    fromPrice: 625,
    billing: "monthly",
    capacity: { en: "1 person per desk", fr: "1 personne par bureau" },
    maxTeamSize: 6,
    bestFor: { en: "Full-time independents", fr: "Travailleurs autonomes à temps plein" },
    features: {
      en: ["Same desk every day", "Lockable storage", "Business mail address", "Meeting-room access"],
      fr: ["Le même bureau chaque jour", "Rangement verrouillable", "Adresse d'affaires", "Accès aux salles de réunion"],
    },
    cta: { en: "Inquire for pricing", fr: "Demander un prix" },
    availableAt: ["downtown-montreal", "old-montreal", "place-ville-marie"],
  },
  {
    id: "private-office",
    icon: Building2,
    name: { en: "Private Office", fr: "Bureau privé" },
    description: {
      en: "Move-in ready private offices for teams that need focus, security and flexibility.",
      fr: "Bureaux privés clés en main pour les équipes qui veulent concentration, sécurité et flexibilité.",
    },
    price: { en: "on request", fr: "sur demande" },
    fromPrice: 0,
    billing: "custom",
    capacity: { en: "1–30 people", fr: "1 à 30 personnes" },
    maxTeamSize: 30,
    bestFor: { en: "Growing companies and satellite offices", fr: "Entreprises en croissance et antennes" },
    features: {
      en: ["Lockable private suite", "Branded signage available", "Mail & package handling", "Flexible month-to-month terms"],
      fr: ["Suite privée verrouillable", "Signalisation à votre image", "Gestion du courrier", "Conditions mensuelles flexibles"],
    },
    cta: { en: "Request a quote", fr: "Demander un devis" },
    availableAt: ["downtown-montreal", "old-montreal", "place-ville-marie"],
  },
  {
    id: "meeting-rooms",
    icon: Presentation,
    name: { en: "Meeting Rooms", fr: "Salles de réunion" },
    description: {
      en: "Book a professional room by the hour for client meetings, interviews or workshops.",
      fr: "Réservez une salle professionnelle à l'heure pour rencontres clients, entrevues ou ateliers.",
    },
    price: { en: "from C$45 / hour", fr: "dès 45 $ CA / heure" },
    fromPrice: 45,
    billing: "hourly",
    capacity: { en: "2–14 people", fr: "2 à 14 personnes" },
    maxTeamSize: 14,
    bestFor: { en: "Client meetings and workshops", fr: "Rencontres clients et ateliers" },
    features: {
      en: ["Screen and HDMI", "Whiteboard", "Video-call ready", "Coffee service on request"],
      fr: ["Écran et HDMI", "Tableau blanc", "Prêt pour la visioconférence", "Service de café sur demande"],
    },
    cta: { en: "Check availability", fr: "Vérifier les disponibilités" },
    availableAt: ["downtown-montreal", "old-montreal", "place-ville-marie"],
  },
  {
    id: "virtual-office",
    icon: Mailbox,
    name: { en: "Virtual Office", fr: "Bureau virtuel" },
    description: {
      en: "A professional Montreal business address with mail handling — without renting space.",
      fr: "Une adresse d'affaires montréalaise avec gestion du courrier — sans louer d'espace.",
    },
    price: { en: "from C$99 / mo", fr: "dès 99 $ CA / mois" },
    fromPrice: 99,
    billing: "monthly",
    capacity: { en: "1–10 people", fr: "1 à 10 personnes" },
    maxTeamSize: 10,
    bestFor: { en: "Remote founders and out-of-town firms", fr: "Fondateurs à distance et firmes hors ville" },
    features: {
      en: ["Business mailing address", "Mail scanning & forwarding", "Meeting-room day rates", "Reception call handling"],
      fr: ["Adresse postale d'affaires", "Numérisation et réexpédition du courrier", "Tarifs journaliers de salle", "Réception des appels"],
    },
    cta: { en: "Request details", fr: "Demander les détails" },
    availableAt: ["downtown-montreal", "place-ville-marie"],
  },
  {
    id: "event-space",
    icon: PartyPopper,
    name: { en: "Event Space", fr: "Espace événementiel" },
    description: {
      en: "Host launches, panels and team offsites in a character space in Old Montreal.",
      fr: "Organisez lancements, panels et journées d'équipe dans un espace de caractère du Vieux-Montréal.",
    },
    price: { en: "on request", fr: "sur demande" },
    fromPrice: 0,
    billing: "custom",
    capacity: { en: "up to 80 guests", fr: "jusqu'à 80 invités" },
    maxTeamSize: 80,
    bestFor: { en: "Launches, panels and offsites", fr: "Lancements, panels et journées d'équipe" },
    features: {
      en: ["Configurable layout", "AV and sound support", "Catering partners", "Evening & weekend slots"],
      fr: ["Aménagement modulable", "Soutien audiovisuel", "Partenaires traiteurs", "Plages en soirée et fin de semaine"],
    },
    cta: { en: "Plan an event", fr: "Planifier un événement" },
    availableAt: ["old-montreal"],
  },
  {
    id: "team-suite",
    icon: Users2,
    name: { en: "Team Suite", fr: "Suite d'équipe" },
    description: {
      en: "A customised floor or wing for larger teams that want their own environment.",
      fr: "Un étage ou une aile sur mesure pour les grandes équipes qui veulent leur propre environnement.",
    },
    price: { en: "on request", fr: "sur demande" },
    fromPrice: 0,
    billing: "custom",
    capacity: { en: "20–100+ people", fr: "20 à 100+ personnes" },
    maxTeamSize: 100,
    bestFor: { en: "Enterprise and scale-up teams", fr: "Grandes entreprises et scale-ups" },
    features: {
      en: ["Private floor or wing", "Custom build-out", "Dedicated meeting rooms", "Account manager"],
      fr: ["Étage ou aile privé", "Aménagement sur mesure", "Salles de réunion dédiées", "Gestionnaire de compte"],
    },
    cta: { en: "Talk to our team", fr: "Parler à notre équipe" },
    availableAt: ["place-ville-marie"],
  },
];

export const getProductBySlug = (slug: string) => products.find((p) => p.id === slug);
