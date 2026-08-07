// Deterministic, offline "smart search" engine.
// Parses a plain-language query into an intent, then scores the Montreal
// product + location catalogue against it. No network calls, no API key,
// so the static export keeps working on MochaHost/cPanel.
import { amenityLabel, type AmenityKey } from "@/data/amenities";
import { locations, type Location } from "@/data/locations";
import { products, type Product } from "@/data/products";
import {
  amenityKeywords, locationKeywords, numberWords, productKeywords, vibeKeywords, type VibeKey,
} from "@/data/knowledgebase";
import type { LocationSlug, ProductSlug } from "@/data/site-pages";
import type { Lang } from "@/i18n/translations";

export type Intent = {
  raw: string;
  normalized: string;
  productSlugs: ProductSlug[];
  locationSlugs: LocationSlug[];
  amenities: AmenityKey[];
  vibes: VibeKey[];
  teamSize?: number;
  budget?: number;
};

export type ScoredProduct = { product: Product; score: number; reasons: string[] };
export type ScoredLocation = { location: Location; score: number; reasons: string[] };

export type SearchResult = {
  intent: Intent;
  answer: string;
  products: ScoredProduct[];
  locations: ScoredLocation[];
  confident: boolean;
};

/** Lowercase + strip accents + collapse punctuation so EN/FR match the same keys. */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9$/\s.,-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hits(text: string, keywords: string[]): boolean {
  return keywords.some((k) => text.includes(k));
}

function parseTeamSize(text: string): number | undefined {
  const digit = text.match(/(\d{1,3})\s*(?:people|person|persons|pers|seats?|desks?|employees|staff|personnes?|places?|postes?)/);
  if (digit?.[1]) return Number(digit[1]);
  const forDigit = text.match(/(?:for|pour|de|team of|equipe de)\s+(\d{1,3})\b/);
  if (forDigit?.[1]) return Number(forDigit[1]);
  for (const [word, value] of Object.entries(numberWords)) {
    const w = word.replace("_fr", "");
    if (new RegExp(`\\b${w}\\s+(?:people|person|personnes|places|postes)\\b`).test(text)) return value;
  }
  if (/\b(just me|solo|myself|alone|moi seul|seule?|travailleur autonome|freelance|pigiste)\b/.test(text)) return 1;
  return undefined;
}

function parseBudget(text: string): number | undefined {
  const m = text.match(/(?:under|below|less than|max|budget|sous|moins de|maximum)\s*\$?\s*([\d,\s]{2,7})/)
    ?? text.match(/\$\s*([\d,\s]{2,7})/);
  if (!m?.[1]) return undefined;
  const value = Number(m[1].replace(/[,\s]/g, ""));
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

export function parseIntent(raw: string): Intent {
  const normalized = normalize(raw);

  const productSlugs = (Object.keys(productKeywords) as ProductSlug[])
    .filter((slug) => hits(normalized, productKeywords[slug]));

  const locationSlugs = (Object.keys(locationKeywords) as LocationSlug[])
    .filter((slug) => hits(normalized, locationKeywords[slug]));

  const amenities = (Object.keys(amenityKeywords) as AmenityKey[])
    .filter((key) => hits(normalized, amenityKeywords[key] ?? []));

  const vibes = (Object.keys(vibeKeywords) as VibeKey[])
    .filter((key) => hits(normalized, [...vibeKeywords[key]]));

  const teamSize = parseTeamSize(normalized);
  const budget = parseBudget(normalized);

  return { raw, normalized, productSlugs, locationSlugs, amenities, vibes, teamSize, budget };
}

const R = {
  matchesType: { en: "Matches the workspace type you described", fr: "Correspond au type d'espace décrit" },
  fitsTeam: (n: number) => ({ en: `Fits a team of ${n}`, fr: `Convient à une équipe de ${n}` }),
  inBudget: { en: "Within the budget you mentioned", fr: "Respecte le budget mentionné" },
  inNeighborhood: (n: string) => ({ en: `Located in ${n}`, fr: `Situé à ${n}` }),
  hasAmenity: (a: string) => ({ en: `Includes ${a.toLowerCase()}`, fr: `Comprend : ${a.toLowerCase()}` }),
  quiet: { en: "Known for quiet, focused work", fr: "Reconnu pour le travail au calme" },
  client: { en: "Great for hosting clients", fr: "Idéal pour recevoir des clients" },
  social: { en: "Active member community and events", fr: "Communauté active et événements" },
  budgetPick: { en: "One of our most affordable options", fr: "Une de nos options les plus abordables" },
  popular: { en: "A popular choice with Montreal members", fr: "Un choix populaire auprès des membres" },
  flexible: { en: "Flexible month-to-month terms", fr: "Conditions flexibles de mois en mois" },
};

function scoreProducts(intent: Intent, lang: Lang): ScoredProduct[] {
  return products
    .map((product) => {
      let score = 0;
      const reasons: string[] = [];

      if (intent.productSlugs.includes(product.id)) {
        score += 55;
        reasons.push(R.matchesType[lang]);
      }
      if (intent.teamSize !== undefined) {
        if (intent.teamSize <= product.maxTeamSize) {
          const closeness = 1 - Math.min(1, (product.maxTeamSize - intent.teamSize) / 100);
          score += 18 + closeness * 10;
          reasons.push(R.fitsTeam(intent.teamSize)[lang]);
        } else {
          score -= 25;
        }
      }
      if (intent.budget !== undefined && product.fromPrice > 0) {
        if (product.fromPrice <= intent.budget) {
          score += 14;
          reasons.push(R.inBudget[lang]);
        } else {
          score -= 18;
        }
      }
      if (intent.locationSlugs.length) {
        const overlap = product.availableAt.filter((l) => intent.locationSlugs.includes(l));
        if (overlap.length) score += 10;
        else score -= 20;
      }
      if (intent.vibes.includes("budget") && product.fromPrice > 0 && product.fromPrice <= 100) {
        score += 12;
        reasons.push(R.budgetPick[lang]);
      }
      if (intent.vibes.includes("client") && (product.id === "meeting-rooms" || product.id === "private-office")) {
        score += 12;
        reasons.push(R.client[lang]);
      }
      if (intent.vibes.includes("quiet") && (product.id === "dedicated-desk" || product.id === "private-office")) {
        score += 10;
        reasons.push(R.quiet[lang]);
      }
      if (intent.vibes.includes("social") && product.id === "memberships") {
        score += 10;
        reasons.push(R.social[lang]);
      }
      if (product.highlight) score += 3;

      return { product, score, reasons };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function scoreLocations(intent: Intent, lang: Lang, topProduct?: Product): ScoredLocation[] {
  return locations
    .map((location) => {
      let score = 0;
      const reasons: string[] = [];

      if (intent.locationSlugs.includes(location.slug)) {
        score += 50;
        reasons.push(R.inNeighborhood(location.neighborhood[lang])[lang]);
      }
      if (topProduct && location.workspaceTypes.includes(topProduct.id)) score += 20;
      if (intent.teamSize !== undefined) {
        if (intent.teamSize <= location.maxTeamSize) {
          score += 12;
          reasons.push(R.fitsTeam(intent.teamSize)[lang]);
        } else {
          score -= 25;
        }
      }
      if (intent.budget !== undefined && location.fromPrice <= intent.budget) score += 6;

      for (const amenity of intent.amenities) {
        if (location.amenities.includes(amenity)) {
          score += 8;
          if (reasons.length < 4) reasons.push(R.hasAmenity(amenityLabel(amenity, lang))[lang]);
        }
      }
      if (intent.vibes.includes("client") && location.badges.includes("clientFriendly")) {
        score += 10;
        reasons.push(R.client[lang]);
      }
      if (intent.vibes.includes("budget")) score += Math.max(0, 10 - (location.fromPrice - 54));
      if (location.badges.includes("popular")) {
        score += 4;
        if (reasons.length < 4) reasons.push(R.popular[lang]);
      }
      if (location.badges.includes("flexibleTerms") && reasons.length < 4) reasons.push(R.flexible[lang]);
      score += location.rating;

      return { location, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

function buildAnswer(intent: Intent, lang: Lang, top?: ScoredProduct, loc?: ScoredLocation): string {
  if (!top || !loc) {
    return lang === "fr"
      ? "Nous n'avons pas assez de détails pour recommander un espace précis. Indiquez le type d'espace, la taille de l'équipe ou le quartier souhaité."
      : "We don't have enough detail to recommend a specific workspace yet. Add the workspace type, team size, or neighborhood you have in mind.";
  }
  const product = top.product.name[lang];
  const place = loc.location.name[lang];
  const price = top.product.price[lang];
  const team = intent.teamSize;

  if (lang === "fr") {
    const teamPart = team ? ` pour une équipe de ${team}` : "";
    return `D'après votre description, nous suggérons « ${product} »${teamPart} à ${place} (${price}). Notre équipe confirmera la disponibilité réelle et le prix final.`;
  }
  const teamPart = team ? ` for a team of ${team}` : "";
  return `Based on what you described, we suggest ${product}${teamPart} at ${place} (${price}). Our team confirms real availability and final pricing.`;
}

/** Run the full local match. Returns the answer plus ranked shortlists. */
export function smartSearch(query: string, lang: Lang): SearchResult {
  const intent = parseIntent(query);
  const scoredProducts = scoreProducts(intent, lang).slice(0, 3);
  const scoredLocations = scoreLocations(intent, lang, scoredProducts[0]?.product).slice(0, 3);

  const signals =
    intent.productSlugs.length + intent.locationSlugs.length + intent.amenities.length +
    intent.vibes.length + (intent.teamSize ? 1 : 0) + (intent.budget ? 1 : 0);
  const confident = signals > 0 && scoredProducts.length > 0;

  return {
    intent,
    answer: buildAnswer(intent, lang, confident ? scoredProducts[0] : undefined, confident ? scoredLocations[0] : undefined),
    products: confident ? scoredProducts : [],
    locations: confident ? scoredLocations : [],
    confident,
  };
}

/** 0–100 confidence shown on result cards. */
export function matchPercent(score: number, best: number): number {
  if (best <= 0) return 0;
  return Math.max(45, Math.min(99, Math.round((score / best) * 100)));
}
