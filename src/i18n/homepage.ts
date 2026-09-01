// Additional bilingual copy for the rebuilt premium homepage sections.
import type { Lang } from "@/i18n/translations";

type Pair = { en: string; fr: string };
const p = (en: string, fr: string): Pair => ({ en, fr });

export const homeCopy = {
  how: {
    eyebrow: p("How it works", "Comment ça marche"),
    rentersTitle: p("How CO WORK.CA works for renters", "Comment CO WORK.CA fonctionne pour les locataires"),
    operatorsTitle: p("How CO WORK.CA works for operators", "Comment CO WORK.CA fonctionne pour les opérateurs"),
    renters: {
      en: [
        { title: "Describe the requirement", body: "Type or speak what you need — team size, neighborhood, budget, timing." },
        { title: "Get matched", body: "Our matching engine ranks categories and Montreal locations that actually fit." },
        { title: "Request availability", body: "Send one request. Our team and the operator confirm what is truly available." },
        { title: "Visit and decide", body: "Request a tour, compare options, and move ahead only when the terms work." },
      ],
      fr: [
        { title: "Décrivez le besoin", body: "Écrivez ou dictez ce qu'il vous faut — équipe, quartier, budget, échéancier." },
        { title: "Obtenez un jumelage", body: "Notre moteur classe les catégories et emplacements montréalais réellement adaptés." },
        { title: "Demandez la disponibilité", body: "Une seule demande. Notre équipe et l'opérateur confirment ce qui est disponible." },
        { title: "Visitez et décidez", body: "Demandez une visite, comparez et avancez seulement si les conditions conviennent." },
      ],
    },
    operators: {
      en: [
        { title: "Submit a listing request", body: "Share your space types, neighborhood, and capacity through operator onboarding." },
        { title: "Team review", body: "We review every submission for quality and accuracy before it reaches renters." },
        { title: "Receive qualified requests", body: "Requests arrive with language, team size, and requirement already captured." },
        { title: "Respond and confirm", body: "You confirm real availability and terms directly — nothing is auto-booked." },
      ],
      fr: [
        { title: "Soumettez une demande d'annonce", body: "Indiquez vos types d'espaces, votre quartier et votre capacité via l'intégration." },
        { title: "Révision par notre équipe", body: "Chaque soumission est révisée pour la qualité et l'exactitude avant publication." },
        { title: "Recevez des demandes qualifiées", body: "Les demandes arrivent avec la langue, la taille d'équipe et le besoin déjà notés." },
        { title: "Répondez et confirmez", body: "Vous confirmez la disponibilité réelle — rien n'est réservé automatiquement." },
      ],
    },
  },

  operatorStats: {
    en: [
      { label: "Qualified requests", value: "Structured", note: "Built to capture requirement, language, and timing on every request." },
      { label: "Operator dashboard", value: "In build", note: "Designed for listing management once your space is reviewed." },
      { label: "Admin-reviewed listings", value: "Always", note: "Every submission is checked by our Montreal team." },
      { label: "AI-assisted matching", value: "Live", note: "Your inventory surfaces when a search genuinely matches it." },
    ],
    fr: [
      { label: "Demandes qualifiées", value: "Structurées", note: "Conçu pour saisir le besoin, la langue et l'échéancier de chaque demande." },
      { label: "Tableau de bord opérateur", value: "En construction", note: "Conçu pour la gestion des annonces une fois votre espace révisé." },
      { label: "Annonces révisées", value: "Toujours", note: "Chaque soumission est vérifiée par notre équipe montréalaise." },
      { label: "Jumelage assisté par IA", value: "Actif", note: "Votre inventaire apparaît quand une recherche y correspond vraiment." },
    ],
  },

  proof: {
    eyebrow: p("Marketplace proof", "Preuve du marché"),
    title: p("What people expect from a workspace search", "Ce qu'on attend d'une recherche d'espace"),
    sub: p(
      "Feedback from Montreal renters and operators shaping how the marketplace is built.",
      "Retours de locataires et d'opérateurs montréalais qui façonnent la construction du marché.",
    ),
    items: {
      en: [
        { quote: "I needed a room for client sessions twice a month, not a lease. Describing it in one sentence and getting real options back is the point.", name: "Amélie T.", role: "Founder, design studio · Montreal" },
        { quote: "As an operator, what matters is that requests arrive qualified. Team size, timing, and language upfront saves a week of back and forth.", name: "David O.", role: "Coworking operator · Old Montreal" },
        { quote: "Bilingual matters here. Half my team searches in French, half in English, and both should land on the same quality of result.", name: "Priya S.", role: "Operations lead · Ville-Marie" },
      ],
      fr: [
        { quote: "Il me fallait une salle pour des clients deux fois par mois, pas un bail. Décrire ça en une phrase et recevoir de vraies options, c'est l'essentiel.", name: "Amélie T.", role: "Fondatrice, studio de design · Montréal" },
        { quote: "Comme opérateur, ce qui compte c'est que les demandes arrivent qualifiées. Taille d'équipe, échéancier et langue d'emblée : une semaine d'échanges épargnée.", name: "David O.", role: "Opérateur de coworking · Vieux-Montréal" },
        { quote: "Le bilinguisme est essentiel. La moitié de mon équipe cherche en français, l'autre en anglais, avec la même qualité de résultat.", name: "Priya S.", role: "Responsable des opérations · Ville-Marie" },
      ],
    },
  },

  popular: {
    eyebrow: p("Popular searches", "Recherches populaires"),
    sub: p(
      "Common Montreal requests — each one opens a real page or prefills the search.",
      "Demandes montréalaises fréquentes — chacune ouvre une vraie page ou préremplit la recherche.",
    ),
    operatorGroup: p("Operators", "Opérateurs"),
    renterGroup: p("Renters", "Locataires"),
  },

  finalCta: {
    rentersTitle: p("Looking for space", "Vous cherchez un espace"),
    rentersBody: p(
      "Tell us the requirement and get matched with Montreal options in minutes.",
      "Dites-nous votre besoin et obtenez des options montréalaises en quelques minutes.",
    ),
    rentersPrimary: p("Find a space", "Trouver un espace"),
    rentersSecondary: p("Tell us what you need", "Dites-nous ce qu'il vous faut"),
    operatorsTitle: p("Have space to offer", "Vous avez un espace à offrir"),
    operatorsBody: p(
      "Submit a listing request and reach qualified workspace seekers in Montreal.",
      "Soumettez une demande d'annonce et rejoignez des chercheurs d'espaces qualifiés à Montréal.",
    ),
    operatorsPrimary: p("List your space", "Ajouter mon espace"),
    operatorsSecondary: p("Talk to partnerships", "Parler aux partenariats"),
  },

  mobileBar: {
    search: p("Search", "Recherche"),
    spaces: p("Spaces", "Espaces"),
    list: p("List", "Ajouter"),
    account: p("Account", "Compte"),
  },

  operatorPage: {
    benefitsTitle: p("Why operators list with CO WORK.CA", "Pourquoi les opérateurs choisissent CO WORK.CA"),
    typesTitle: p("Listing types we accept", "Types d'annonces acceptées"),
    typesSub: p(
      "Storefronts are onboarding only for now. Apartments are not accepted yet.",
      "Les locaux commerciaux sont en intégration seulement. Les appartements ne sont pas acceptés.",
    ),
    howTitle: p("How onboarding works", "Comment se déroule l'intégration"),
    trustTitle: p("Quality and compliance", "Qualité et conformité"),
    faqTitle: p("Operator questions", "Questions des opérateurs"),
    faq: {
      en: [
        { q: "Does listing cost anything today?", a: "No. Operator onboarding is currently free while we build the Montreal marketplace. Any future commercial terms will be agreed with you in writing first." },
        { q: "Is my space published immediately?", a: "No. Every submission is a listing request. Our team reviews details with you before anything appears publicly." },
        { q: "Do you take bookings on my behalf?", a: "No. Availability is request-based. We pass qualified requests to you and you confirm real availability and terms." },
        { q: "Can I list in French only?", a: "Yes. Submit in the language you prefer — the marketplace is bilingual and our team handles both." },
        { q: "What about payments?", a: "Payments are not live. Deposits and invoicing are planned after the request workflow matures." },
      ],
      fr: [
        { q: "Est-ce que l'inscription coûte quelque chose?", a: "Non. L'intégration des opérateurs est gratuite pendant la construction du marché montréalais. Toute condition commerciale future sera convenue par écrit avec vous." },
        { q: "Mon espace est-il publié immédiatement?", a: "Non. Chaque soumission est une demande d'annonce. Notre équipe révise les détails avec vous avant toute publication." },
        { q: "Prenez-vous des réservations à ma place?", a: "Non. Les disponibilités fonctionnent sur demande. Nous vous transmettons les demandes qualifiées et vous confirmez les conditions réelles." },
        { q: "Puis-je m'inscrire en français seulement?", a: "Oui. Soumettez dans la langue de votre choix — le marché est bilingue et notre équipe gère les deux." },
        { q: "Et les paiements?", a: "Les paiements ne sont pas actifs. Dépôts et facturation sont prévus après la maturité du flux de demandes." },
      ],
    },
  },
} as const;

export const langPick = <T,>(pair: { en: T; fr: T }, lang: Lang): T => pair[lang];
