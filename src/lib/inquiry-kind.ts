/** Public request categories; operator applications use a separate form. */
export type PublicInquiryKind = "workspace" | "general" | "privacy" | "accessibility";

export const publicInquiryKinds: readonly PublicInquiryKind[] = [
  "workspace", "general", "privacy", "accessibility",
] as const;

export function inquiryKindFromSearch(search: string): PublicInquiryKind {
  const value = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
    .get("request");
  return publicInquiryKinds.includes(value as PublicInquiryKind)
    ? value as PublicInquiryKind
    : "workspace";
}

export const inquiryLabels: Record<PublicInquiryKind, { en: string; fr: string }> = {
  workspace: { en: "Workspace information", fr: "Information sur les espaces" },
  general: { en: "General inquiry", fr: "Demande générale" },
  privacy: { en: "Privacy and personal information", fr: "Vie privée et renseignements personnels" },
  accessibility: { en: "Accessibility support", fr: "Soutien en accessibilité" },
};
