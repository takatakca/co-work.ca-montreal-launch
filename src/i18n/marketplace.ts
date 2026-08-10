// Bilingual copy for the premium marketplace front page.
import type { Lang } from "@/i18n/translations";

type Pair = { en: string; fr: string };
const p = (en: string, fr: string): Pair => ({ en, fr });

export const marketplaceCopy = {
  announce: p(
    "Now onboarding Montreal workspace operators — request-based availability, human-reviewed.",
    "Intégration des opérateurs montréalais en cours — disponibilités sur demande, révisées par notre équipe.",
  ),
  announceCta: p("List your space", "Ajouter mon espace"),

  nav: {
    find: p("Find space", "Trouver un espace"),
    meeting: p("Meeting rooms", "Salles de réunion"),
    offices: p("Offices", "Bureaux"),
    list: p("List your space", "Ajouter mon espace"),
    concierge: p("AI concierge", "Concierge IA"),
    pricing: p("Pricing", "Tarifs"),
    searchShortcut: p("Search spaces", "Rechercher"),
    menu: p("Menu", "Menu"),
    close: p("Close", "Fermer"),
    account: p("Account", "Compte"),
    categories: p("Categories", "Catégories"),
    search: p("Search", "Recherche"),
  },

  hero: {
    eyebrow: p("Montreal · Flexible commercial space marketplace", "Montréal · Marché d'espaces commerciaux flexibles"),
    title: p(
      "Find the right space for work, meetings, and growth.",
      "Trouvez le bon espace pour travailler, vous réunir et grandir.",
    ),
    sub: p(
      "Search coworking spaces, private offices, meeting rooms, day passes, and flexible commercial spaces across Montreal — with smart matching, voice search, and request-based availability.",
      "Recherchez des espaces de coworking, bureaux privés, salles de réunion, laissez-passer journaliers et espaces commerciaux flexibles à Montréal — avec jumelage intelligent, recherche vocale et demandes de disponibilité.",
    ),
    trust: {
      en: [
        "Verified workspace operators",
        "Bilingual support",
        "Response within 1 business day",
        "Admin-reviewed requests",
        "No long-term lease required",
      ],
      fr: [
        "Opérateurs vérifiés",
        "Soutien bilingue",
        "Réponse en 1 jour ouvrable",
        "Demandes révisées par notre équipe",
        "Aucun bail à long terme requis",
      ],
    },
    panelTitle: p("Live recommendation preview", "Aperçu des recommandations"),
    panelSub: p("Based on the most common Montreal searches this week.", "D'après les recherches montréalaises les plus fréquentes cette semaine."),
    confidence: p("Search confidence", "Indice de confiance"),
    mapLabel: p("Montreal · 3 verified locations", "Montréal · 3 emplacements vérifiés"),
    requestCta: p("Request availability", "Demander la disponibilité"),
    requestNote: p(
      "No booking is confirmed until our team verifies availability.",
      "Aucune réservation n'est confirmée avant vérification de la disponibilité par notre équipe.",
    ),
  },

  search: {
    query: p("What do you need?", "De quoi avez-vous besoin?"),
    location: p("Location", "Emplacement"),
    anyLocation: p("Anywhere in Montreal", "Partout à Montréal"),
    category: p("Category", "Catégorie"),
    anyCategory: p("Any category", "Toutes catégories"),
    teamSize: p("Team size", "Taille de l'équipe"),
    anyTeam: p("Any size", "Toute taille"),
    budget: p("Budget", "Budget"),
    anyBudget: p("Any budget", "Tout budget"),
    when: p("Date (optional)", "Date (optionnel)"),
    submit: p("Search spaces", "Rechercher"),
    searching: p("Matching…", "Jumelage…"),
    more: p("More filters", "Plus de filtres"),
    less: p("Fewer filters", "Moins de filtres"),
    reset: p("Reset", "Réinitialiser"),
    placeholders: {
      en: [
        "Office for 8 people near downtown Montreal",
        "Meeting room tomorrow afternoon",
        "Day pass near a metro station",
        "Storefront space — coming soon",
        "Event space for 40 people",
      ],
      fr: [
        "Bureau pour 8 personnes au centre-ville de Montréal",
        "Salle de réunion demain après-midi",
        "Passe journalier près du métro",
        "Local commercial — bientôt disponible",
        "Espace événementiel pour 40 personnes",
      ],
    },
    comingSoonNote: p(
      "Storefronts are not searchable yet — you can register interest through operator onboarding.",
      "Les locaux commerciaux ne sont pas encore consultables — inscrivez votre intérêt via l'intégration des opérateurs.",
    ),
    resultsTitle: p("Recommended for your search", "Recommandé pour votre recherche"),
    fitScore: p("fit", "correspondance"),
    whyMatch: p("Why this match", "Pourquoi ce résultat"),
    nextActions: p("Suggested next steps", "Prochaines étapes suggérées"),
    requestAvailability: p("Request availability", "Demander la disponibilité"),
    viewLocations: p("View locations", "Voir les emplacements"),
    compareSpaces: p("Compare spaces", "Comparer les espaces"),
    ownerCta: p("List your space", "Ajouter mon espace"),
    ownerHint: p(
      "It looks like you may have space to offer — operator onboarding is open.",
      "Vous semblez avoir un espace à proposer — l'intégration des opérateurs est ouverte.",
    ),
  },

  categorySection: {
    eyebrow: p("Categories", "Catégories"),
    title: p("Explore spaces by need", "Explorez les espaces selon vos besoins"),
    sub: p(
      "Every category is request-based: you tell us the requirement, our team and the operator confirm what's actually available.",
      "Chaque catégorie fonctionne sur demande : vous exprimez le besoin, notre équipe et l'opérateur confirment ce qui est réellement disponible.",
    ),
    bestFor: p("Best for", "Idéal pour"),
    explore: p("Explore", "Explorer"),
    notify: p("Notify me", "M'aviser"),
    roadmapTitle: p("On the roadmap", "Feuille de route"),
  },

  featured: {
    eyebrow: p("Featured", "En vedette"),
    title: p("Featured spaces in Montreal", "Espaces en vedette à Montréal"),
    sub: p(
      "Verified locations with flexible terms. Pricing shown is a starting point — final terms come from the operator.",
      "Emplacements vérifiés avec conditions flexibles. Les prix indiqués sont un point de départ — les conditions finales viennent de l'opérateur.",
    ),
    viewSpace: p("View space", "Voir l'espace"),
    requestTour: p("Request a tour", "Demander une visite"),
    save: p("Save this space", "Enregistrer cet espace"),
    saved: p("Saved", "Enregistré"),
    compare: p("Compare", "Comparer"),
    reviews: p("reviews", "avis"),
    spaceTypes: p("Space types", "Types d'espaces"),
    from: p("Starting at", "À partir de"),
  },

  mapList: {
    eyebrow: p("Marketplace preview", "Aperçu du marché"),
    title: p("Browse the Montreal map", "Parcourez la carte de Montréal"),
    sub: p(
      "Pick a pin to preview a location, then request availability from the operator.",
      "Choisissez une épingle pour prévisualiser un emplacement, puis demandez la disponibilité à l'opérateur.",
    ),
    list: p("List", "Liste"),
    map: p("Map", "Carte"),
    mapNote: p("Interactive map integration coming soon", "Carte interactive à venir"),
    selectPin: p("Select a pin to preview a location.", "Sélectionnez une épingle pour prévisualiser un emplacement."),
    viewSpace: p("View space", "Voir l'espace"),
  },

  operator: {
    eyebrow: p("For operators", "Pour les opérateurs"),
    title: p("Have space to list? Bring it to CO WORK.CA.", "Vous avez un espace à proposer? Ajoutez-le à CO WORK.CA."),
    body: p(
      "Reach companies, founders, teams, and professionals looking for flexible workspace in Montreal. Add coworking spaces, private offices, meeting rooms, event spaces, and future commercial listings through our operator onboarding flow.",
      "Rejoignez des entreprises, fondateurs, équipes et professionnels à la recherche d'espaces flexibles à Montréal. Ajoutez des espaces de coworking, bureaux privés, salles de réunion, espaces événementiels et futurs locaux commerciaux grâce à notre parcours d'intégration.",
    ),
    cta: p("List your space", "Ajouter mon espace"),
    secondary: p("Talk to partnerships", "Parler aux partenariats"),
    cards: {
      en: [
        { title: "Admin-reviewed listings", body: "Every submission is checked by our team before it reaches renters." },
        { title: "Lead pipeline", body: "Requests land in a structured pipeline with status and language captured." },
        { title: "Request management", body: "Track what was asked for, by whom, and what still needs an answer." },
        { title: "AI matching", body: "Your inventory is surfaced when a search actually matches it." },
        { title: "Calendar integration", body: "Planned — connect availability once your listing is live." },
        { title: "Payment tools", body: "Planned — deposits and invoicing after the request workflow matures." },
      ],
      fr: [
        { title: "Annonces révisées", body: "Chaque soumission est vérifiée par notre équipe avant publication." },
        { title: "Pipeline de demandes", body: "Les demandes arrivent dans un pipeline structuré avec statut et langue." },
        { title: "Gestion des demandes", body: "Suivez ce qui a été demandé, par qui, et ce qui reste à répondre." },
        { title: "Jumelage IA", body: "Votre inventaire apparaît lorsqu'une recherche y correspond réellement." },
        { title: "Intégration calendrier", body: "Prévu — connectez vos disponibilités une fois l'annonce en ligne." },
        { title: "Outils de paiement", body: "Prévu — dépôts et facturation après la maturité du flux de demandes." },
      ],
    },
  },

  operatorPage: {
    title: p("List your space on CO WORK.CA", "Ajoutez votre espace sur CO WORK.CA"),
    sub: p(
      "Tell us about your space and our team will follow up within one business day to review it for the Montreal marketplace.",
      "Parlez-nous de votre espace et notre équipe fera un suivi en un jour ouvrable pour l'évaluer pour le marché montréalais.",
    ),
    formTitle: p("Operator onboarding", "Intégration des opérateurs"),
    fields: {
      fullName: p("Full name", "Nom complet"),
      email: p("Work email", "Courriel professionnel"),
      phone: p("Phone", "Téléphone"),
      company: p("Company", "Entreprise"),
      role: p("Your role", "Votre rôle"),
      spaceType: p("Space type", "Type d'espace"),
      neighborhood: p("Location / neighborhood", "Emplacement / quartier"),
      count: p("Number of spaces or rooms", "Nombre d'espaces ou de salles"),
      message: p("Anything else we should know?", "Autre chose à nous signaler?"),
      consent: p(
        "I agree to be contacted by CO WORK.CA about listing this space.",
        "J'accepte d'être contacté par CO WORK.CA au sujet de cet espace.",
      ),
    },
    roles: {
      en: ["Owner", "Operator", "Broker", "Landlord", "Property manager", "Other"],
      fr: ["Propriétaire", "Opérateur", "Courtier", "Bailleur", "Gestionnaire immobilier", "Autre"],
    },
    submit: p("Submit for review", "Soumettre pour révision"),
    submitting: p("Sending…", "Envoi…"),
    successTitle: p("Request received", "Demande reçue"),
    successBody: p(
      "Your space has not been published yet. Our team reviews every submission and will contact you within one business day.",
      "Votre espace n'est pas encore publié. Notre équipe révise chaque soumission et vous contactera en un jour ouvrable.",
    ),
    metaTitle: p(
      "List Your Space in Montreal | CO WORK.CA",
      "Ajoutez votre espace à Montréal | CO WORK.CA",
    ),
    metaDescription: p(
      "Add your coworking space, private offices, meeting rooms, or event venue to the CO WORK.CA Montreal marketplace. Admin-reviewed operator onboarding.",
      "Ajoutez votre espace de coworking, bureaux privés, salles de réunion ou lieu événementiel au marché montréalais CO WORK.CA. Intégration révisée par notre équipe.",
    ),
  },

  concierge: {
    eyebrow: p("Concierge", "Concierge"),
    title: p("Not sure what you need? Ask the CO WORK.CA concierge.", "Vous ne savez pas quel espace choisir? Demandez au concierge CO WORK.CA."),
    sub: p(
      "Describe the situation in your own words. You'll get a recommendation first — we only ask for an email if you want it sent to you.",
      "Décrivez votre situation dans vos mots. Vous obtenez d'abord une recommandation — nous demandons un courriel seulement si vous souhaitez la recevoir.",
    ),
    placeholder: p("e.g. we host clients twice a month and need a room", "ex. nous recevons des clients deux fois par mois et cherchons une salle"),
    ask: p("Ask the concierge", "Demander au concierge"),
    thinking: p("Thinking…", "Analyse…"),
    quick: {
      en: [
        "I need space for a 10-person team",
        "I want to host a client workshop",
        "I only need a desk twice a week",
        "I have a space to list",
      ],
      fr: [
        "J'ai besoin d'un espace pour une équipe de 10",
        "Je veux organiser un atelier client",
        "J'ai besoin d'un bureau deux fois par semaine",
        "J'ai un espace à proposer",
      ],
    },
    emailTitle: p("Send me these recommendations", "Envoyez-moi ces recommandations"),
    emailPlaceholder: p("you@company.com", "vous@entreprise.com"),
    emailConsent: p(
      "Email me these recommendations and follow-up options.",
      "Envoyez-moi ces recommandations et les options de suivi.",
    ),
    emailSubmit: p("Send", "Envoyer"),
    emailDone: p("Sent — we'll follow up within one business day.", "Envoyé — nous ferons un suivi en un jour ouvrable."),
    emailError: p("We couldn't save that. Please try again.", "Enregistrement impossible. Veuillez réessayer."),
  },

  tools: {
    eyebrow: p("Platform tools", "Outils de la plateforme"),
    title: p("Built for modern workspace discovery", "Conçu pour la découverte moderne d'espaces de travail"),
    sub: p(
      "Statuses below reflect what is actually wired up in this deployment — nothing is marked active unless it works.",
      "Les statuts ci-dessous reflètent ce qui est réellement branché dans ce déploiement — rien n'est actif sans fonctionner.",
    ),
  },

  trust: {
    eyebrow: p("Trust", "Confiance"),
    title: p("Built for serious workspace decisions", "Conçu pour les décisions d'espace sérieuses"),
    points: {
      en: [
        "Verified operator onboarding",
        "Human-reviewed requests",
        "Flexible terms",
        "Bilingual support",
        "Admin-secured lead pipeline",
        "Backend-ready request workflows",
        "No fake instant bookings",
        "Transparent request process",
      ],
      fr: [
        "Intégration vérifiée des opérateurs",
        "Demandes révisées par des humains",
        "Conditions flexibles",
        "Soutien bilingue",
        "Pipeline de demandes sécurisé",
        "Flux de demandes prêts pour le backend",
        "Aucune fausse réservation instantanée",
        "Processus de demande transparent",
      ],
    },
    note: p(
      "CO WORK.CA currently uses request-based availability. Our team or the workspace operator confirms details before anything is finalized.",
      "CO WORK.CA utilise actuellement des demandes de disponibilité. Notre équipe ou l'opérateur de l'espace confirme les détails avant toute finalisation.",
    ),
  },

  popular: {
    title: p("Popular searches", "Recherches populaires"),
    items: {
      en: [
        "Private office for 8 downtown",
        "Meeting room in Old Montreal",
        "Day pass near a metro station",
        "Virtual office with mail handling",
        "Event space for 40 guests",
        "Dedicated desk with 24/7 access",
      ],
      fr: [
        "Bureau privé pour 8 au centre-ville",
        "Salle de réunion dans le Vieux-Montréal",
        "Passe journalier près du métro",
        "Bureau virtuel avec gestion du courrier",
        "Espace événementiel pour 40 invités",
        "Poste dédié avec accès 24/7",
      ],
    },
  },

  finalCta: {
    title: p("Tell us what you need. We'll find the space.", "Dites-nous ce qu'il vous faut. Nous trouverons l'espace."),
    sub: p(
      "One request reaches our Montreal team and the relevant operators. No lease commitment, no pressure.",
      "Une seule demande atteint notre équipe montréalaise et les opérateurs concernés. Aucun engagement de bail, aucune pression.",
    ),
    primary: p("Request availability", "Demander la disponibilité"),
    secondary: p("List your space", "Ajouter mon espace"),
  },
} as const;

export const pick = <T,>(pair: { en: T; fr: T }, lang: Lang): T => pair[lang];
