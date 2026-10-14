// Client-facing feature + integration status model.
// Statuses reflect what is actually wired up, never aspirational marketing.
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/translations";

export type FeatureStatus = "active" | "request_based" | "setup_required" | "coming_soon";

export type PlatformFeature = {
  key: string;
  icon: string;
  status: FeatureStatus;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  cta: Record<Lang, string>;
  href: Record<Lang, string>;
  disabled?: boolean;
};

export const statusLabel: Record<FeatureStatus, Record<Lang, string>> = {
  active: { en: "Active", fr: "Actif" },
  request_based: { en: "Request-based", fr: "Sur demande" },
  setup_required: { en: "Setup required", fr: "Configuration requise" },
  coming_soon: { en: "Coming soon", fr: "Bientôt" },
};

export const statusClass: Record<FeatureStatus, string> = {
  active: "bg-brand/10 text-brand border-brand/30",
  request_based: "bg-secondary text-foreground/80 border-border",
  setup_required: "bg-muted text-muted-foreground border-border",
  coming_soon: "bg-muted text-muted-foreground border-border",
};

const backend = Boolean(siteConfig.apiBaseUrl);
const inquiriesReady = siteConfig.inventoryVerified && siteConfig.coworkTenantApiEnabled;
const authReady = siteConfig.authEnabled;
const staffReady = inquiriesReady && authReady;

export function platformFeatures(): PlatformFeature[] {
  return [
    {
      key: "ai-match",
      icon: "sparkles",
      status: "active",
      title: { en: "AI workspace match", fr: "Jumelage IA" },
      description: {
        en: backend
          ? "Plain-language matching served by our API, with an offline fallback."
          : "Plain-language matching running on the local knowledgebase.",
        fr: backend
          ? "Jumelage en langage naturel via notre API, avec repli hors ligne."
          : "Jumelage en langage naturel via la base de connaissances locale.",
      },
      cta: { en: "Start AI search", fr: "Lancer la recherche IA" },
      href: { en: "/#top", fr: "/fr/espace-coworking/montreal-qc#top" },
    },
    {
      key: "voice",
      icon: "mic",
      status: "active",
      title: { en: "Voice workspace search", fr: "Recherche vocale" },
      description: {
        en: "Speak your requirements in English or French where your browser supports it.",
        fr: "Exprimez vos besoins en français ou en anglais si votre navigateur le permet.",
      },
      cta: { en: "Try voice search", fr: "Essayer la recherche vocale" },
      href: { en: "/#top", fr: "/fr/espace-coworking/montreal-qc#top" },
    },
    {
      key: "meeting-room",
      icon: "users",
      status: inquiriesReady ? "request_based" : "setup_required",
      title: { en: "Meeting room requests", fr: "Demandes de salle de réunion" },
      description: {
        en: inquiriesReady ? "Request operator review for the date and headcount." : "Illustrative spaces; inquiries are not open yet.",
        fr: "Envoyez la date et le nombre de personnes. Notre équipe confirme la disponibilité.",
      },
      cta: { en: "Request meeting room", fr: "Demander une salle" },
      href: { en: "/meeting-rooms/montreal-qc", fr: "/fr/salles-reunion/montreal-qc" },
    },
    {
      key: "day-pass",
      icon: "ticket",
      status: inquiriesReady ? "request_based" : "setup_required",
      title: { en: "Day pass requests", fr: "Demandes de laissez-passer" },
      description: {
        en: inquiriesReady ? "Operator-confirmed availability on request." : "Sample day passes only; requests are not open.",
        fr: "Demandez une journée d'accès à Montréal; nous répondons avec les disponibilités.",
      },
      cta: { en: "Request day pass", fr: "Demander un laissez-passer" },
      href: { en: "/day-pass/montreal-qc", fr: "/fr/laissez-passer-journalier/montreal-qc" },
    },
    {
      key: "private-office",
      icon: "building",
      status: inquiriesReady ? "request_based" : "setup_required",
      title: { en: "Private office pricing", fr: "Tarifs de bureau privé" },
      description: {
        en: inquiriesReady ? "Ask the operator for a verified quote." : "Sample private-office pricing; no offers are verified.",
        fr: "Tarification assistée selon la taille de l'équipe, la durée et le quartier.",
      },
      cta: { en: "Request pricing", fr: "Demander les tarifs" },
      href: { en: "/private-office/montreal-qc", fr: "/fr/bureau-prive/montreal-qc" },
    },
    {
      key: "tour",
      icon: "calendar",
      status: inquiriesReady ? "request_based" : "setup_required",
      title: { en: "Tour scheduling", fr: "Visites guidées" },
      description: {
        en: inquiriesReady ? "Manual tour inquiries; no automatic booking." : "Tours are unavailable in this preview.",
        fr: "Demandez une visite. La réservation automatique au calendrier n'est pas activée.",
      },
      cta: { en: "Book a tour", fr: "Planifier une visite" },
      href: { en: "/contact", fr: "/fr/contact" },
    },
    {
      key: "dashboard",
      icon: "layout",
      status: authReady ? "active" : "setup_required",
      title: { en: "Member dashboard", fr: "Tableau de bord membre" },
      description: {
        en: authReady ? "Use verified OTP or Google sign-in." : "Login is disabled until identity migration is verified.",
        fr: "Connectez-vous par code à usage unique ou Google pour accéder à votre espace.",
      },
      cta: { en: "Open dashboard", fr: "Ouvrir le tableau de bord" },
      href: { en: siteConfig.dashboardEnglish, fr: siteConfig.dashboardFrench },
    },
    {
      key: "admin",
      icon: "shield",
      status: staffReady ? "active" : "setup_required",
      title: { en: "Admin lead pipeline", fr: "Pipeline de prospects" },
      description: {
        en: staffReady ? "Server-authorized, tenant-scoped staff pipeline." : "Staff pipeline is not available before tenant and Auth activation.",
        fr: "Pipeline réservé au personnel avec vérification des rôles côté serveur.",
      },
      cta: { en: "Admin login", fr: "Connexion admin" },
      href: { en: siteConfig.adminLoginPath, fr: siteConfig.adminLoginPath },
    },
    {
      key: "crm",
      icon: "webhook",
      status: "setup_required",
      title: { en: "CRM notifications", fr: "Notifications CRM" },
      description: {
        en: "Forward new leads to your CRM webhook. Requires backend configuration.",
        fr: "Transférez les prospects vers votre CRM. Nécessite une configuration du backend.",
      },
      cta: { en: "Contact support", fr: "Contacter le soutien" },
      href: { en: "/contact", fr: "/fr/contact" },
    },
    {
      key: "calendar",
      icon: "calendar-clock",
      status: "setup_required",
      title: { en: "Calendar scheduling", fr: "Synchronisation calendrier" },
      description: {
        en: "Google Calendar sync for tours and rooms once credentials are configured.",
        fr: "Synchronisation Google Calendar une fois les identifiants configurés.",
      },
      cta: { en: "Request tour", fr: "Demander une visite" },
      href: { en: "/contact", fr: "/fr/contact" },
    },
  ];
}

export type ConnectedTool = {
  key: string;
  icon: string;
  status: FeatureStatus;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
};

export function connectedTools(): ConnectedTool[] {
  return [
    { key: "ai", icon: "sparkles", status: "active", title: { en: "AI search", fr: "Recherche IA" }, description: { en: backend ? "Backend AI enabled, with local fallback." : "Local knowledgebase mode.", fr: backend ? "IA backend activée, avec repli local." : "Mode base de connaissances locale." } },
    { key: "voice", icon: "mic", status: "active", title: { en: "Voice search", fr: "Recherche vocale" }, description: { en: "Browser speech-to-text, EN and FR.", fr: "Reconnaissance vocale du navigateur, EN et FR." } },
    { key: "google", icon: "log-in", status: authReady ? "active" : "setup_required", title: { en: "Google login", fr: "Connexion Google" }, description: { en: "OAuth sign-in for members and staff.", fr: "Connexion OAuth pour membres et personnel." } },
    { key: "otp", icon: "key-round", status: authReady ? "active" : "setup_required", title: { en: "OTP login", fr: "Connexion par code" }, description: { en: "Passwordless one-time email codes.", fr: "Codes à usage unique sans mot de passe." } },
    { key: "leads", icon: "inbox", status: inquiriesReady ? "active" : "setup_required", title: { en: "Lead capture", fr: "Capture de prospects" }, description: { en: backend ? "Stored through the API with spam protection." : "Stored securely in the managed database.", fr: backend ? "Enregistré via l'API avec protection anti-pourriel." : "Enregistré dans la base de données gérée." } },
    { key: "crm-admin", icon: "shield", status: staffReady ? "active" : "setup_required", title: { en: "Admin CRM", fr: "CRM admin" }, description: { en: "Role-gated lead pipeline.", fr: "Pipeline protégé par rôles." } },
    { key: "backendApi", icon: "server", status: "setup_required", title: { en: "Backend API", fr: "API backend" }, description: { en: backend ? `Connected to ${siteConfig.apiBaseUrl}.` : "Deploy server/ and set VITE_API_BASE_URL to enable backend mode.", fr: backend ? `Connecté à ${siteConfig.apiBaseUrl}.` : "Déployez server/ et définissez VITE_API_BASE_URL pour activer le mode backend." } },
    { key: "booking", icon: "calendar", status: "setup_required", title: { en: "Booking requests", fr: "Demandes de réservation" }, description: { en: backend ? "Active request workflow through the API; staff confirm manually." : "Request-based — the form still reaches our team without a backend.", fr: backend ? "Flux de demandes actif via l'API; confirmation manuelle." : "Sur demande — le formulaire atteint tout de même notre équipe." } },
    { key: "emailNotifications", icon: "mail", status: "setup_required", title: { en: "Email notifications", fr: "Notifications courriel" }, description: { en: backend ? "Live status reported by the API once an email key is configured." : "Staff alerts once an email provider key is configured.", fr: backend ? "État en direct via l'API une fois la clé courriel configurée." : "Alertes au personnel une fois la clé du fournisseur configurée." } },

    { key: "calendar", icon: "calendar-clock", status: "setup_required", title: { en: "Calendar scheduling", fr: "Calendrier" }, description: { en: "Google Calendar sync is not connected yet.", fr: "La synchronisation Google Calendar n'est pas connectée." } },
    { key: "payments", icon: "credit-card", status: "coming_soon", title: { en: "Payments", fr: "Paiements" }, description: { en: "No online payments today. Nothing is charged through this site.", fr: "Aucun paiement en ligne. Rien n'est facturé via ce site." } },
  ];
}
