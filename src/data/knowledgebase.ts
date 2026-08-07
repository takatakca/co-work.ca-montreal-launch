// Structured, bilingual knowledgebase used by the local smart-matching engine.
// Everything here is static so the site keeps exporting as pure HTML/JS.
import type { AmenityKey } from "@/data/amenities";
import type { LocationSlug, ProductSlug } from "@/data/site-pages";

/** Keywords are lowercase, accent-stripped fragments matched against the query. */
export const productKeywords: Record<ProductSlug, string[]> = {
  "day-pass": [
    "day pass", "daypass", "one day", "1 day", "for the day", "drop in", "dropin", "today", "single day",
    "journee", "journalier", "laissez passer", "passe journee", "une journee", "aujourd hui", "ponctuel",
  ],
  memberships: [
    "membership", "monthly", "per month", "subscription", "hot desk", "hotdesk", "flex desk", "coworking plan",
    "abonnement", "mensuel", "par mois", "forfait", "poste flexible",
  ],
  "dedicated-desk": [
    "dedicated desk", "own desk", "same desk", "permanent desk", "assigned desk", "fixed desk",
    "poste dedie", "bureau attitre", "poste attitre", "meme bureau", "place fixe",
  ],
  "private-office": [
    "private office", "closed office", "own office", "lockable", "office for", "team office", "enclosed",
    "bureau prive", "bureau ferme", "bureau pour", "local prive",
  ],
  "meeting-rooms": [
    "meeting room", "boardroom", "conference room", "client meeting", "pitch", "interview", "workshop",
    "presentation", "by the hour", "hourly",
    "salle de reunion", "salle de conference", "reunion", "entrevue", "atelier", "a l heure",
  ],
  "virtual-office": [
    "virtual office", "business address", "mailing address", "mail handling", "registered address", "no desk",
    "bureau virtuel", "adresse d affaires", "adresse postale", "courrier",
  ],
  "event-space": [
    "event", "launch", "panel", "offsite", "party", "networking", "reception", "conference for",
    "evenement", "lancement", "5 a 7", "reseautage", "fete",
  ],
  "team-suite": [
    "team suite", "whole floor", "private floor", "wing", "enterprise", "large team", "custom build",
    "suite d equipe", "etage prive", "grande equipe", "sur mesure",
  ],
};

export const locationKeywords: Record<LocationSlug, string[]> = {
  "downtown-montreal": [
    "downtown", "sainte catherine", "ste catherine", "mcgill", "peel", "golden square mile", "concordia",
    "quartier des spectacles", "city center", "city centre",
    "centre ville", "centre-ville", "mille carre dore", "spectacles",
  ],
  "old-montreal": [
    "old montreal", "old port", "vieux montreal", "vieux port", "saint antoine", "place d armes",
    "square victoria", "griffintown", "chinatown", "historic", "character", "quartier international",
    "vieux", "historique",
  ],
  "place-ville-marie": [
    "place ville marie", "ville marie", "pvm", "tower", "skyline", "bonaventure", "central station",
    "westmount", "business district", "underground city",
    "gare centrale", "tour", "quartier des affaires", "ville souterraine",
  ],
};

export const amenityKeywords: Partial<Record<AmenityKey, string[]>> = {
  wifi: ["wifi", "wi fi", "internet", "fast internet", "connexion"],
  meetingRooms: ["meeting room", "boardroom", "salle de reunion", "conference"],
  phoneBooths: ["phone booth", "call", "zoom call", "quiet call", "cabine", "appel"],
  printing: ["print", "printer", "scan", "imprimante", "impression", "numerisation"],
  coffee: ["coffee", "espresso", "cafe", "the"],
  kitchen: ["kitchen", "lunch", "cuisine", "diner"],
  lounge: ["lounge", "sofa", "casual", "salon"],
  terrace: ["terrace", "outdoor", "patio", "terrasse", "exterieur"],
  naturalLight: ["natural light", "bright", "windows", "sunny", "lumiere", "lumineux", "fenetres"],
  skylineViews: ["view", "skyline", "high floor", "vue", "gratte ciel", "etage eleve"],
  reception: ["reception", "front desk", "greeter", "accueil"],
  mailHandling: ["mail", "package", "courrier", "colis"],
  eventSpace: ["event space", "venue", "espace evenementiel", "salle d evenement"],
  podcastRoom: ["podcast", "recording", "studio", "balado", "enregistrement"],
  metroAccess: ["metro", "subway", "transit", "train", "bus", "transport"],
  parking: ["parking", "car", "drive", "stationnement", "voiture"],
  bikeStorage: ["bike", "cycling", "velo", "range velo"],
  accessible: ["accessible", "wheelchair", "step free", "fauteuil roulant", "sans marches"],
  access247: ["24/7", "24 7", "night", "late", "weekend", "anytime", "soir", "nuit", "fin de semaine"],
  showers: ["shower", "gym", "run", "douche"],
};

/** Signals that the visitor wants something quiet / focused rather than social. */
export const vibeKeywords = {
  quiet: ["quiet", "focus", "focused", "concentrate", "calm", "heads down", "tranquille", "calme", "concentration"],
  client: ["client", "impress", "clients", "prestige", "premium", "pitch", "recevoir", "impressionner"],
  social: ["community", "network", "social", "events", "meet people", "communaute", "reseautage", "social"],
  budget: ["cheap", "affordable", "budget", "low cost", "inexpensive", "pas cher", "abordable", "economique"],
} as const;

export type VibeKey = keyof typeof vibeKeywords;

/** Number words so "office for six people" parses like "for 6 people". */
export const numberWords: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  twelve: 12, fifteen: 15, twenty: 20, thirty: 30, fifty: 50, hundred: 100,
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six_fr: 6, sept: 7, huit: 8, neuf: 9, dix: 10,
  douze: 12, quinze: 15, vingt: 20, trente: 30, cinquante: 50, cent: 100,
};
