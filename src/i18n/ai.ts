// Bilingual copy for the Phase 2A smart workspace search + voice assistant.
import type { Lang } from "@/i18n/translations";

export type AiCopy = {
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    trust: string[];
  };
  search: {
    label: string;
    placeholder: string;
    submit: string;
    searching: string;
    clear: string;
    suggestionsTitle: string;
    suggestions: string[];
    resultsTitle: string;
    matchLabel: string;
    whyTitle: string;
    noResultTitle: string;
    noResultBody: string;
    disclaimer: string;
    errorTitle: string;
    errorBody: string;
    retry: string;
    sourceBackend: string;
    sourceLocal: string;
    sourceFallback: string;
    localNote: string;
    fallbackNote: string;
    viewDetails: string;
    requestThis: string;
    compare: string;
    askAnother: string;


  };
  voice: {
    start: string;
    stop: string;
    listening: string;
    unsupported: string;
    denied: string;
    heard: string;
    speak: string;
    stopSpeaking: string;
  };
  how: {
    navLabel: string;
    title: string;
    sub: string;
    steps: { title: string; body: string }[];
    note: string;
  };
};

export const aiCopy: Record<Lang, AiCopy> = {
  en: {
    hero: {
      eyebrow: "Montreal · Quebec · Smart workspace matching",
      titleLine1: "Find your Montreal",
      titleLine2: "workspace in seconds",
      sub: "Describe what you need in plain language — team size, budget, neighborhood — and our smart matcher recommends the right desk, office, or meeting room across our Montreal locations.",
      ctaPrimary: "Book a tour",
      ctaSecondary: "Browse locations",
      trust: [
        "3 central Montreal locations",
        "Day passes from C$54",
        "Meeting rooms by the hour",
        "Month-to-month flexibility",
      ],
    },
    search: {
      label: "Describe the workspace you need",
      placeholder: "e.g. private office for 6 people in Old Montreal under $3,000",
      submit: "Find my workspace",
      searching: "Matching…",
      clear: "Clear",
      suggestionsTitle: "Try one of these",
      suggestions: [
        "I need a quiet desk downtown for one day",
        "Private office for 6 people near a metro",
        "Meeting room for a client pitch in Old Montreal",
        "Monthly membership under $500 with 24/7 access",
      ],
      resultsTitle: "Recommended for you",
      matchLabel: "match",
      whyTitle: "Why this match",
      noResultTitle: "We need a little more detail",
      noResultBody: "Tell us the workspace type, team size, or neighborhood and we'll narrow it down — or send us your requirements and our Montreal team will reply within one business day.",
      disclaimer: "Recommendations are suggestions based on your description. Availability and pricing are confirmed by our team — nothing is booked automatically.",
      errorTitle: "Search unavailable",
      errorBody: "We couldn't run the smart match. Please try again or use the contact form below.",
      retry: "Try again",
      sourceBackend: "Backend AI",
      sourceLocal: "Local knowledgebase",
      sourceFallback: "Fallback result",
      localNote: "Using local workspace knowledgebase.",
      fallbackNote: "Backend unavailable — showing local recommendations.",

      viewDetails: "View details",
      requestThis: "Request this workspace",
      compare: "Compare locations",
      askAnother: "Ask another question",
    },
    voice: {
      start: "Search by voice",
      stop: "Stop listening",
      listening: "Listening… describe your ideal workspace",
      unsupported: "Voice search isn't supported in this browser. Please type your request instead.",
      denied: "Microphone access was blocked. Enable it in your browser settings or type your request.",
      heard: "We heard",
      speak: "Read answer aloud",
      stopSpeaking: "Stop reading",
    },
    how: {
      navLabel: "How it works",
      title: "How smart matching works",
      sub: "No forms to fight with. Describe the workspace, get a shortlist, then talk to a human.",
      steps: [
        { title: "Describe your needs", body: "Type or speak in English or French — team size, budget, neighborhood, or vibe." },
        { title: "Get matched instantly", body: "We score every Montreal workspace against your description and explain each recommendation." },
        { title: "Confirm with our team", body: "Send a request and a Montreal advisor confirms real availability and pricing within one business day." },
      ],
      note: "Your description is used to rank workspaces. We never confirm a booking automatically.",
    },
  },
  fr: {
    hero: {
      eyebrow: "Montréal · Québec · Recherche intelligente",
      titleLine1: "Trouvez votre espace",
      titleLine2: "à Montréal en quelques secondes",
      sub: "Décrivez vos besoins en langage naturel — taille d'équipe, budget, quartier — et notre outil intelligent vous recommande le bureau, le poste ou la salle de réunion qui convient.",
      ctaPrimary: "Réserver une visite",
      ctaSecondary: "Voir les emplacements",
      trust: [
        "3 emplacements centraux à Montréal",
        "Laissez-passer dès 54 $ CA",
        "Salles de réunion à l'heure",
        "Souplesse de mois en mois",
      ],
    },
    search: {
      label: "Décrivez l'espace de travail qu'il vous faut",
      placeholder: "ex. bureau privé pour 6 personnes dans le Vieux-Montréal sous 3 000 $",
      submit: "Trouver mon espace",
      searching: "Analyse en cours…",
      clear: "Effacer",
      suggestionsTitle: "Essayez l'un de ces exemples",
      suggestions: [
        "J'ai besoin d'un poste tranquille au centre-ville pour une journée",
        "Bureau privé pour 6 personnes près du métro",
        "Salle de réunion pour un client dans le Vieux-Montréal",
        "Abonnement mensuel sous 500 $ avec accès 24/7",
      ],
      resultsTitle: "Recommandé pour vous",
      matchLabel: "correspondance",
      whyTitle: "Pourquoi cette suggestion",
      noResultTitle: "Il nous faut un peu plus de détails",
      noResultBody: "Précisez le type d'espace, la taille de l'équipe ou le quartier et nous affinerons la recherche — ou envoyez-nous vos besoins et notre équipe vous répondra d'ici un jour ouvrable.",
      disclaimer: "Les recommandations sont des suggestions basées sur votre description. La disponibilité et les prix sont confirmés par notre équipe — rien n'est réservé automatiquement.",
      errorTitle: "Recherche indisponible",
      errorBody: "Impossible de lancer la recherche intelligente. Réessayez ou utilisez le formulaire ci-dessous.",
      retry: "Réessayer",
      sourceBackend: "IA backend",
      sourceLocal: "Base de connaissances locale",
      sourceFallback: "Résultat de repli",
      localNote: "Recherche dans la base de connaissances locale.",
      fallbackNote: "Backend indisponible — recommandations locales affichées.",

      viewDetails: "Voir les détails",
      requestThis: "Demander cet espace",
      compare: "Comparer les emplacements",
      askAnother: "Poser une autre question",
    },
    voice: {
      start: "Recherche vocale",
      stop: "Arrêter l'écoute",
      listening: "À l'écoute… décrivez votre espace idéal",
      unsupported: "La recherche vocale n'est pas prise en charge par ce navigateur. Écrivez votre demande.",
      denied: "L'accès au micro a été bloqué. Activez-le dans votre navigateur ou écrivez votre demande.",
      heard: "Nous avons entendu",
      speak: "Lire la réponse à voix haute",
      stopSpeaking: "Arrêter la lecture",
    },
    how: {
      navLabel: "Comment ça marche",
      title: "Comment fonctionne la recherche intelligente",
      sub: "Pas de formulaire interminable. Décrivez l'espace, obtenez une sélection, puis parlez à un humain.",
      steps: [
        { title: "Décrivez vos besoins", body: "Écrivez ou parlez en français ou en anglais — équipe, budget, quartier ou ambiance." },
        { title: "Obtenez des suggestions", body: "Nous évaluons chaque espace montréalais selon votre description et expliquons chaque recommandation." },
        { title: "Confirmez avec l'équipe", body: "Envoyez une demande et un conseiller montréalais confirme la disponibilité réelle d'ici un jour ouvrable." },
      ],
      note: "Votre description sert à classer les espaces. Aucune réservation n'est confirmée automatiquement.",
    },
  },
};

export const useAiCopy = (lang: Lang) => aiCopy[lang];
