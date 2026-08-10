// Marketplace-only route helpers (operator onboarding pages).
import type { Lang } from "@/i18n/translations";

export const OPERATOR_PATHS = {
  en: "/list-your-space",
  fr: "/fr/ajouter-un-espace",
} as const;

export const operatorPath = (lang: Lang) => OPERATOR_PATHS[lang];

/** Contact page pair, used by "Talk to partnerships". */
export const CONTACT_PATHS = { en: "/contact", fr: "/fr/contact" } as const;
export const contactPath = (lang: Lang) => CONTACT_PATHS[lang];
