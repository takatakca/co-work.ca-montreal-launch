// ============================================================================
// CO WORK.CA — Central marketplace registry (single source of truth).
//
// Categories are declared here. Products and locations are NOT duplicated:
// their registry entries are derived from `@/data/products`,
// `@/data/locations` and `@/data/site-pages` (routes + metadata).
//
// Every entity carries a `globalId` used later for TAKATAK master-catalog
// synchronisation. Read this registry through `@/lib/catalog` helpers.
// ============================================================================
import {
  Users, Building2, Presentation, CalendarDays, Armchair, Mailbox, PartyPopper, Users2, Store, Home,
  type LucideIcon,
} from "lucide-react";
import type { LangPair, LocationSlug, ProductSlug } from "@/data/site-pages";
import { products as productPages, locations as locationPages } from "@/data/site-pages";
import { products as productCatalog } from "@/data/products";
import { locations as locationCatalog } from "@/data/locations";

export type CatalogStatus = "ACTIVE" | "REQUEST_BASED" | "COMING_SOON";

export type CategoryId =
  | "coworking"
  | "private-office"
  | "meeting-room"
  | "day-pass"
  | "dedicated-desk"
  | "virtual-office"
  | "event-space"
  | "team-suite"
  | "storefront";

export type MarketplaceCategoryRecord = {
  id: CategoryId;
  globalId: string;
  slugEn: string;
  slugFr: string;
  titleEn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionFr: string;
  /** Short "best for" line used by discovery tiles. */
  bestFor: LangPair<string>;
  /** Price floor label, sourced from the product catalogue where one exists. */
  price: LangPair<string>;
  /** Keywords injected into the search query when the tile/chip is selected. */
  intent: LangPair<string>;
  icon: LucideIcon;
  status: CatalogStatus;
  routeEn: string | null;
  routeFr: string | null;
  productIds: ProductSlug[];
  seoKey: string;
};

const routeOf = (slug: ProductSlug): LangPair<string> =>
  productPages.find((p) => p.slug === slug)?.path ?? { en: "/", fr: "/fr/espace-coworking/montreal-qc" };

const priceOf = (slug: ProductSlug): LangPair<string> =>
  productCatalog.find((p) => p.id === slug)?.price ?? { en: "on request", fr: "sur demande" };

function category(
  base: Omit<MarketplaceCategoryRecord, "globalId" | "routeEn" | "routeFr" | "price" | "seoKey"> & {
    price?: LangPair<string>;
  },
): MarketplaceCategoryRecord {
  const primary = base.productIds[0];
  const route = primary ? routeOf(primary) : null;
  return {
    ...base,
    globalId: `TAKATAK-CATEGORY-${base.id.toUpperCase().replace(/-/g, "-")}`,
    price: base.price ?? (primary ? priceOf(primary) : { en: "not yet listed", fr: "pas encore répertorié" }),
    routeEn: base.status === "COMING_SOON" ? null : (route?.en ?? null),
    routeFr: base.status === "COMING_SOON" ? null : (route?.fr ?? null),
    seoKey: `category.${base.id}`,
  };
}

export const marketplaceCategories: MarketplaceCategoryRecord[] = [
  category({
    id: "coworking",
    slugEn: "coworking",
    slugFr: "coworking",
    titleEn: "Coworking",
    titleFr: "Coworking",
    descriptionEn: "Shared professional floors with meeting-room credits and month-to-month terms.",
    descriptionFr: "Étages professionnels partagés avec crédits de salle de réunion et conditions mensuelles.",
    bestFor: { en: "Freelancers and hybrid teams", fr: "Pigistes et équipes hybrides" },
    intent: { en: "coworking membership shared desk", fr: "abonnement coworking poste partagé" },
    icon: Users,
    status: "ACTIVE",
    productIds: ["memberships"],
  }),
  category({
    id: "private-office",
    slugEn: "private-office",
    slugFr: "bureau-prive",
    titleEn: "Private offices",
    titleFr: "Bureaux privés",
    descriptionEn: "Lockable move-in ready suites for teams that need privacy and their own door.",
    descriptionFr: "Suites verrouillables clés en main pour les équipes qui veulent leur propre porte.",
    bestFor: { en: "Growing companies", fr: "Entreprises en croissance" },
    intent: { en: "private office for my team", fr: "bureau privé pour mon équipe" },
    icon: Building2,
    status: "REQUEST_BASED",
    productIds: ["private-office", "team-suite"],
  }),
  category({
    id: "meeting-room",
    slugEn: "meeting-rooms",
    slugFr: "salles-reunion",
    titleEn: "Meeting rooms",
    titleFr: "Salles de réunion",
    descriptionEn: "Hourly rooms with screens, whiteboards and video-call setups for client sessions.",
    descriptionFr: "Salles à l'heure avec écrans, tableaux blancs et visioconférence pour vos clients.",
    bestFor: { en: "Client meetings and interviews", fr: "Rencontres clients et entrevues" },
    intent: { en: "meeting room hourly booking", fr: "salle de réunion à l'heure" },
    icon: Presentation,
    status: "ACTIVE",
    productIds: ["meeting-rooms"],
  }),
  category({
    id: "day-pass",
    slugEn: "day-pass",
    slugFr: "laissez-passer-journalier",
    titleEn: "Day passes",
    titleFr: "Laissez-passer",
    descriptionEn: "One-day desk access when you're in town or between offices.",
    descriptionFr: "Accès à un poste pour une journée, de passage ou entre deux bureaux.",
    bestFor: { en: "Visitors and drop-ins", fr: "Visiteurs et passages" },
    intent: { en: "day pass single desk today", fr: "laissez-passer journalier un poste" },
    icon: CalendarDays,
    status: "ACTIVE",
    productIds: ["day-pass"],
  }),
  category({
    id: "dedicated-desk",
    slugEn: "dedicated-desk",
    slugFr: "poste-dedie",
    titleEn: "Dedicated desks",
    titleFr: "Postes dédiés",
    descriptionEn: "The same desk every day, with lockable storage and a business address.",
    descriptionFr: "Le même bureau chaque jour, avec rangement verrouillable et adresse d'affaires.",
    bestFor: { en: "Full-time independents", fr: "Travailleurs autonomes" },
    intent: { en: "dedicated desk permanent", fr: "poste dédié permanent" },
    icon: Armchair,
    status: "ACTIVE",
    productIds: ["dedicated-desk"],
  }),
  category({
    id: "virtual-office",
    slugEn: "virtual-office",
    slugFr: "bureau-virtuel",
    titleEn: "Virtual offices",
    titleFr: "Bureaux virtuels",
    descriptionEn: "A Montreal business address with mail handling, without renting a room.",
    descriptionFr: "Une adresse d'affaires montréalaise avec gestion du courrier, sans louer de local.",
    bestFor: { en: "Remote founders", fr: "Fondateurs à distance" },
    intent: { en: "virtual office business address mail", fr: "bureau virtuel adresse d'affaires courrier" },
    icon: Mailbox,
    status: "ACTIVE",
    productIds: ["virtual-office"],
  }),
  category({
    id: "event-space",
    slugEn: "event-space",
    slugFr: "espace-evenement",
    titleEn: "Event spaces",
    titleFr: "Espaces événementiels",
    descriptionEn: "Character venues for launches, panels and offsites, with AV support.",
    descriptionFr: "Lieux de caractère pour lancements, panels et journées d'équipe, avec soutien AV.",
    bestFor: { en: "Launches and workshops", fr: "Lancements et ateliers" },
    intent: { en: "event space venue for guests", fr: "espace événementiel pour invités" },
    icon: PartyPopper,
    status: "REQUEST_BASED",
    productIds: ["event-space"],
  }),
  category({
    id: "team-suite",
    slugEn: "team-suite",
    slugFr: "suite-equipe",
    titleEn: "Team suites",
    titleFr: "Suites d'équipe",
    descriptionEn: "A private floor or wing configured around how your team actually works.",
    descriptionFr: "Un étage ou une aile privée configuré selon le fonctionnement réel de votre équipe.",
    bestFor: { en: "Scale-ups and enterprise", fr: "Scale-ups et grandes entreprises" },
    intent: { en: "team suite private floor large team", fr: "suite d'équipe étage privé grande équipe" },
    icon: Users2,
    status: "REQUEST_BASED",
    productIds: ["team-suite"],
  }),
  category({
    id: "storefront",
    slugEn: "storefront",
    slugFr: "local-commercial",
    titleEn: "Storefronts",
    titleFr: "Locaux commerciaux",
    descriptionEn: "Street-level retail and commercial units. Operator onboarding opens first.",
    descriptionFr: "Locaux commerciaux au rez-de-chaussée. L'intégration des opérateurs ouvre en premier.",
    bestFor: { en: "Retail and service brands", fr: "Commerces et services" },
    intent: { en: "storefront retail space", fr: "local commercial" },
    icon: Store,
    status: "COMING_SOON",
    productIds: [],
  }),
];

/** Roadmap-only categories: announced, never searchable, no listings accepted. */
export const roadmapEntries = [
  {
    id: "storefront",
    icon: Store,
    name: { en: "Storefronts", fr: "Locaux commerciaux" } as LangPair<string>,
    note: {
      en: "Operator onboarding first, then public listings.",
      fr: "Intégration des opérateurs d'abord, puis listes publiques.",
    } as LangPair<string>,
  },
  {
    id: "apartment",
    icon: Home,
    name: { en: "Apartments", fr: "Appartements" } as LangPair<string>,
    note: {
      en: "Future category — not searchable and not accepting listings yet.",
      fr: "Catégorie future — non consultable et sans dépôt d'annonces.",
    } as LangPair<string>,
  },
];

// ---------------------------------------------------------------------------
// Product registry — derived, never duplicated.
// ---------------------------------------------------------------------------

export type MarketplaceProductRecord = {
  id: ProductSlug;
  globalId: string;
  categoryId: CategoryId;
  slugEn: string;
  slugFr: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  status: CatalogStatus;
  pricing: LangPair<string>;
  fromPrice: number;
  billingType: string;
  routeEn: string;
  routeFr: string;
  locationIds: LocationSlug[];
  categoryIds: CategoryId[];
  seoKey: string;
};

const categoryIdForProduct = (slug: ProductSlug): CategoryId => {
  const owner = marketplaceCategories.find((c) => c.productIds[0] === slug)
    ?? marketplaceCategories.find((c) => c.productIds.includes(slug));
  return owner?.id ?? "coworking";
};

export const marketplaceProducts: MarketplaceProductRecord[] = productCatalog.map((product) => {
  const page = productPages.find((p) => p.slug === product.id);
  const route = page?.path ?? { en: "/", fr: "/fr/espace-coworking/montreal-qc" };
  const segments = route.en.split("/").filter(Boolean);
  const frSegments = route.fr.split("/").filter(Boolean);
  return {
    id: product.id,
    globalId: `TAKATAK-PRODUCT-${product.id.toUpperCase()}`,
    categoryId: categoryIdForProduct(product.id),
    slugEn: segments[0] ?? product.id,
    slugFr: frSegments[1] ?? product.id,
    nameEn: product.name.en,
    nameFr: product.name.fr,
    descriptionEn: product.description.en,
    descriptionFr: product.description.fr,
    status: product.billing === "custom" ? "REQUEST_BASED" : "ACTIVE",
    pricing: product.price,
    fromPrice: product.fromPrice,
    billingType: product.billing,
    routeEn: route.en,
    routeFr: route.fr,
    locationIds: product.availableAt,
    categoryIds: marketplaceCategories.filter((c) => c.productIds.includes(product.id)).map((c) => c.id),
    seoKey: `product.${product.id}`,
  };
});

// ---------------------------------------------------------------------------
// Location registry — derived, never duplicated.
// ---------------------------------------------------------------------------

export type MarketplaceLocationRecord = {
  id: LocationSlug;
  globalId: string;
  slugEn: string;
  slugFr: string;
  name: LangPair<string>;
  neighborhood: LangPair<string>;
  city: string;
  province: string;
  country: string;
  routeEn: string;
  routeFr: string;
  productIds: ProductSlug[];
  categoryIds: CategoryId[];
  amenities: string[];
  images: { cover: string; interior: string };
  seoKey: string;
};

export const marketplaceLocations: MarketplaceLocationRecord[] = locationCatalog.map((location) => {
  const page = locationPages.find((l) => l.slug === location.slug);
  const route = page?.path ?? location.path;
  return {
    id: location.slug,
    globalId: `TAKATAK-LOCATION-MONTREAL-${location.id.toUpperCase()}`,
    slugEn: route.en.split("/").filter(Boolean)[1] ?? location.slug,
    slugFr: route.fr.split("/").filter(Boolean)[2] ?? location.slug,
    name: location.name,
    neighborhood: location.neighborhood,
    city: "Montreal",
    province: "QC",
    country: "CA",
    routeEn: route.en,
    routeFr: route.fr,
    productIds: location.workspaceTypes,
    categoryIds: marketplaceCategories
      .filter((c) => c.productIds.some((p) => location.workspaceTypes.includes(p)))
      .map((c) => c.id),
    amenities: location.amenities,
    images: location.images,
    seoKey: `location.${location.slug}`,
  };
});
