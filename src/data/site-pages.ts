// Single source of truth for all bilingual public routes.
// Used by route files, sitemap, prerender config, and Header/Footer links.

export type LangPair<T> = { en: T; fr: T };

export type ProductSlug =
  | "day-pass"
  | "memberships"
  | "dedicated-desk"
  | "private-office"
  | "meeting-rooms"
  | "virtual-office"
  | "event-space"
  | "team-suite";

export type LocationSlug = "downtown-montreal" | "old-montreal" | "place-ville-marie";

export type ProductPage = {
  slug: ProductSlug;
  path: LangPair<string>;
  name: LangPair<string>;
  tagline: LangPair<string>;
  description: LangPair<string>;
  priceLabel: LangPair<string>;
  billing: LangPair<string>;
  features: LangPair<string[]>;
  cta: LangPair<string>;
  metaTitle: LangPair<string>;
  metaDescription: LangPair<string>;
};

export type LocationPage = {
  slug: LocationSlug;
  path: LangPair<string>;
  name: LangPair<string>;
  neighborhood: LangPair<string>;
  intro: LangPair<string>;
  transit: LangPair<string>;
  hours: LangPair<string>;
  address: LangPair<string>; // placeholder until real addresses are supplied
  amenities: LangPair<string[]>;
  metaTitle: LangPair<string>;
  metaDescription: LangPair<string>;
};

// ---------- Products ----------

export const products: ProductPage[] = [
  {
    slug: "day-pass",
    path: { en: "/day-pass/montreal-qc", fr: "/fr/laissez-passer-journalier/montreal-qc" },
    name: { en: "Day Pass", fr: "Laissez-passer journalier" },
    tagline: {
      en: "A productive desk for the day — anywhere in central Montreal.",
      fr: "Un poste de travail productif à la journée, au centre de Montréal.",
    },
    description: {
      en: "Drop in for the day at any participating CO WORK.CA location. Get a desk, fast Wi-Fi, lounge access, coffee, and a spot in a phone booth when you need to take a call.",
      fr: "Profitez d'un poste à la journée dans n'importe quel emplacement CO WORK.CA. Bureau, Wi-Fi rapide, accès aux salons, café et accès aux cabines téléphoniques.",
    },
    priceLabel: { en: "from C$54 / day", fr: "à partir de 54 $ CA / jour" },
    billing: { en: "Pay per day · no commitment", fr: "Paiement à la journée · sans engagement" },
    features: {
      en: ["Single workstation for the day", "High-speed Wi-Fi", "Lounge & kitchen access", "Phone-booth access", "Friendly community team on site"],
      fr: ["Un poste de travail pour la journée", "Wi-Fi haute vitesse", "Accès aux salons et à la cuisine", "Accès aux cabines téléphoniques", "Équipe communautaire sur place"],
    },
    cta: { en: "Request a day pass", fr: "Demander un laissez-passer" },
    metaTitle: { en: "Day Pass — Coworking in Montreal | CO WORK.CA", fr: "Laissez-passer journalier — coworking à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Book a coworking day pass in Montreal from C$54/day. Productive desk, fast Wi-Fi, lounge access, no commitment.",
      fr: "Réservez un laissez-passer journalier de coworking à Montréal à partir de 54 $ CA. Bureau productif, Wi-Fi rapide, sans engagement.",
    },
  },
  {
    slug: "memberships",
    path: { en: "/memberships/montreal-qc", fr: "/fr/abonnements/montreal-qc" },
    name: { en: "Coworking Membership", fr: "Abonnement coworking" },
    tagline: {
      en: "Monthly access to all three Montreal locations.",
      fr: "Accès mensuel à nos trois emplacements montréalais.",
    },
    description: {
      en: "Float between Downtown, Old Montreal, and Place Ville-Marie with a single monthly membership. Includes meeting-room credits and full amenities access.",
      fr: "Naviguez entre le Centre-ville, le Vieux-Montréal et Place Ville-Marie avec un seul abonnement mensuel. Crédits de salle de réunion et accès complet inclus.",
    },
    priceLabel: { en: "from C$408 / month", fr: "à partir de 408 $ CA / mois" },
    billing: { en: "Monthly or annual", fr: "Mensuel ou annuel" },
    features: {
      en: ["Access to all 3 Montreal locations", "Monthly meeting-room credits", "Member-only events", "Discounted day passes for guests", "Mail handling at your home location"],
      fr: ["Accès aux 3 emplacements à Montréal", "Crédits de salle de réunion mensuels", "Événements réservés aux membres", "Laissez-passer invités à tarif réduit", "Gestion du courrier à votre emplacement"],
    },
    cta: { en: "Request membership pricing", fr: "Demander les tarifs d'abonnement" },
    metaTitle: { en: "Coworking Memberships in Montreal | CO WORK.CA", fr: "Abonnements coworking à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Flexible monthly coworking memberships in Montreal from C$408/mo with access to all three central locations.",
      fr: "Abonnements coworking mensuels flexibles à Montréal à partir de 408 $ CA, accès aux trois emplacements centraux.",
    },
  },
  {
    slug: "dedicated-desk",
    path: { en: "/dedicated-desk/montreal-qc", fr: "/fr/poste-dedie/montreal-qc" },
    name: { en: "Dedicated Desk", fr: "Poste dédié" },
    tagline: {
      en: "Your own desk in a shared professional workspace.",
      fr: "Votre propre bureau dans un espace de travail partagé.",
    },
    description: {
      en: "A reserved desk that's yours every day. Leave your monitor, keep your setup, and walk in to start working immediately.",
      fr: "Un poste réservé qui est le vôtre chaque jour. Laissez votre écran, gardez votre installation et commencez à travailler dès votre arrivée.",
    },
    priceLabel: { en: "Price on request", fr: "Tarif sur demande" },
    billing: { en: "Monthly", fr: "Mensuel" },
    features: {
      en: ["Reserved desk 24/7", "Lockable storage", "Business mailing address", "Meeting-room credits", "Member events & lounges"],
      fr: ["Poste réservé 24/7", "Rangement verrouillable", "Adresse postale professionnelle", "Crédits de salle de réunion", "Événements et salons membres"],
    },
    cta: { en: "Request desk pricing", fr: "Demander un tarif" },
    metaTitle: { en: "Dedicated Desk in Montreal | CO WORK.CA", fr: "Poste dédié à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Reserve a dedicated coworking desk in Montreal. Lockable storage, business address, 24/7 access.",
      fr: "Réservez un poste de coworking dédié à Montréal. Rangement verrouillable, adresse d'affaires, accès 24/7.",
    },
  },
  {
    slug: "private-office",
    path: { en: "/private-office/montreal-qc", fr: "/fr/bureau-prive/montreal-qc" },
    name: { en: "Private Office", fr: "Bureau privé" },
    tagline: {
      en: "Move-in ready offices for teams of 1 to 100+.",
      fr: "Bureaux clés en main pour des équipes de 1 à plus de 100 personnes.",
    },
    description: {
      en: "Fully furnished private offices with flexible terms. Get the privacy of a traditional office with none of the inertia — and scale up or down as the team changes.",
      fr: "Bureaux privés entièrement meublés avec des conditions flexibles. La confidentialité d'un bureau traditionnel, sans la rigidité, avec la possibilité de croître ou de réduire selon votre équipe.",
    },
    priceLabel: { en: "Inquire for pricing", fr: "Tarif sur demande" },
    billing: { en: "Monthly or annual", fr: "Mensuel ou annuel" },
    features: {
      en: ["Furnished private office", "Lockable, 24/7 access", "Mail & package handling", "Meeting-room credits", "Optional dedicated phone line"],
      fr: ["Bureau privé meublé", "Accès verrouillable, 24/7", "Gestion du courrier et des colis", "Crédits de salle de réunion", "Ligne téléphonique dédiée optionnelle"],
    },
    cta: { en: "Request office pricing", fr: "Demander un tarif de bureau" },
    metaTitle: { en: "Private Office in Montreal | CO WORK.CA", fr: "Bureau privé à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Move-in ready private offices in Montreal for teams of 1 to 100+. Flexible terms, full amenities.",
      fr: "Bureaux privés clés en main à Montréal pour des équipes de 1 à plus de 100 personnes. Conditions flexibles, services complets.",
    },
  },
  {
    slug: "meeting-rooms",
    path: { en: "/meeting-rooms/montreal-qc", fr: "/fr/salles-reunion/montreal-qc" },
    name: { en: "Meeting Rooms", fr: "Salles de réunion" },
    tagline: {
      en: "Bookable rooms for 2 to 20 — by the hour.",
      fr: "Salles réservables pour 2 à 20 personnes, à l'heure.",
    },
    description: {
      en: "Professional meeting rooms across Downtown, Old Montreal, and Place Ville-Marie. Displays, whiteboards, and video-conferencing standard.",
      fr: "Salles de réunion professionnelles au Centre-ville, dans le Vieux-Montréal et à Place Ville-Marie. Écrans, tableaux et visioconférence inclus.",
    },
    priceLabel: { en: "Hourly · member credits available", fr: "À l'heure · crédits membres disponibles" },
    billing: { en: "Pay by the hour", fr: "Paiement à l'heure" },
    features: {
      en: ["Rooms for 2 to 20 people", "HD display & video conferencing", "Whiteboards & markers", "Catering on request", "Lobby reception for guests"],
      fr: ["Salles pour 2 à 20 personnes", "Écran HD et visioconférence", "Tableaux blancs et marqueurs", "Service traiteur sur demande", "Accueil des invités"],
    },
    cta: { en: "Check room availability", fr: "Vérifier la disponibilité" },
    metaTitle: { en: "Meeting Rooms in Montreal | CO WORK.CA", fr: "Salles de réunion à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Book a Montreal meeting room by the hour. Rooms for 2-20, HD video conferencing, central locations.",
      fr: "Réservez une salle de réunion à Montréal à l'heure. Salles de 2 à 20 personnes, visioconférence HD, emplacements centraux.",
    },
  },
  {
    slug: "virtual-office",
    path: { en: "/virtual-office/montreal-qc", fr: "/fr/bureau-virtuel/montreal-qc" },
    name: { en: "Virtual Office", fr: "Bureau virtuel" },
    tagline: {
      en: "A Montreal business address — without the desk.",
      fr: "Une adresse d'affaires à Montréal, sans le bureau.",
    },
    description: {
      en: "Use a prestigious Montreal address for your business, with mail handling and occasional access to meeting rooms and day passes.",
      fr: "Utilisez une adresse d'affaires prestigieuse à Montréal avec gestion du courrier et accès occasionnel aux salles de réunion et laissez-passer journaliers.",
    },
    priceLabel: { en: "Price on request", fr: "Tarif sur demande" },
    billing: { en: "Monthly", fr: "Mensuel" },
    features: {
      en: ["Montreal business mailing address", "Mail receipt & forwarding", "Optional day-pass credits", "Optional meeting-room access", "Bilingual reception"],
      fr: ["Adresse postale d'affaires à Montréal", "Réception et réexpédition du courrier", "Crédits journaliers optionnels", "Accès optionnel aux salles de réunion", "Accueil bilingue"],
    },
    cta: { en: "Request virtual-office pricing", fr: "Demander un tarif" },
    metaTitle: { en: "Virtual Office in Montreal | CO WORK.CA", fr: "Bureau virtuel à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Montreal virtual office with prestigious business address and mail handling — no desk required.",
      fr: "Bureau virtuel à Montréal avec adresse d'affaires prestigieuse et gestion du courrier, sans bureau.",
    },
  },
  {
    slug: "event-space",
    path: { en: "/event-space/montreal-qc", fr: "/fr/espace-evenement/montreal-qc" },
    name: { en: "Event Space", fr: "Espace événementiel" },
    tagline: {
      en: "Host a launch, panel, or workshop in central Montreal.",
      fr: "Organisez un lancement, un panel ou un atelier au centre de Montréal.",
    },
    description: {
      en: "Bookable event space for up to 80 guests in Old Montreal. Sound, AV, bar service and catering coordination available.",
      fr: "Espace événementiel pour jusqu'à 80 invités dans le Vieux-Montréal. Sonorisation, audiovisuel, service de bar et coordination traiteur disponibles.",
    },
    priceLabel: { en: "Quote on request", fr: "Devis sur demande" },
    billing: { en: "By event", fr: "Par événement" },
    features: {
      en: ["Capacity up to ~80 guests", "Sound & AV equipment", "Bar service available", "Catering coordination", "Furniture and layout options"],
      fr: ["Capacité jusqu'à ~80 invités", "Équipement son et AV", "Service de bar disponible", "Coordination traiteur", "Options de mobilier et disposition"],
    },
    cta: { en: "Request an event quote", fr: "Demander un devis" },
    metaTitle: { en: "Event Space in Montreal | CO WORK.CA", fr: "Espace événementiel à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Bookable event space in Old Montreal for launches, panels, and workshops. Capacity ~80.",
      fr: "Espace événementiel réservable dans le Vieux-Montréal pour lancements, panels et ateliers. Capacité ~80.",
    },
  },
  {
    slug: "team-suite",
    path: { en: "/team-suite/montreal-qc", fr: "/fr/suite-equipe/montreal-qc" },
    name: { en: "Team Suite", fr: "Suite d'équipe" },
    tagline: {
      en: "A custom multi-office suite for growing teams.",
      fr: "Une suite personnalisée pour les équipes en croissance.",
    },
    description: {
      en: "A configurable suite of private offices, meeting space, and a dedicated lounge — built for teams of 20 to 100+.",
      fr: "Une suite configurable de bureaux privés, salle de réunion et salon dédié — pensée pour les équipes de 20 à plus de 100 personnes.",
    },
    priceLabel: { en: "Custom pricing", fr: "Tarification personnalisée" },
    billing: { en: "Annual terms", fr: "Conditions annuelles" },
    features: {
      en: ["Multiple connected private offices", "Dedicated meeting room", "Private kitchen / lounge option", "Custom branding allowed", "Dedicated account manager"],
      fr: ["Plusieurs bureaux privés connectés", "Salle de réunion dédiée", "Option cuisine/salon privé", "Image de marque personnalisée", "Gestionnaire de compte dédié"],
    },
    cta: { en: "Talk to our team", fr: "Parler à notre équipe" },
    metaTitle: { en: "Team Suite in Montreal | CO WORK.CA", fr: "Suite d'équipe à Montréal | CO WORK.CA" },
    metaDescription: {
      en: "Custom multi-office team suites in Montreal for teams of 20 to 100+. Configurable layouts, annual terms.",
      fr: "Suites d'équipe multi-bureaux personnalisées à Montréal, pour 20 à plus de 100 personnes. Disposition configurable, conditions annuelles.",
    },
  },
];

export function productBySlug(slug: ProductSlug): ProductPage {
  const p = products.find((p) => p.slug === slug);
  if (!p) throw new Error(`Unknown product slug: ${slug}`);
  return p;
}

// ---------- Locations (real address values to be supplied by operator) ----------

export const locations: LocationPage[] = [
  {
    slug: "downtown-montreal",
    path: { en: "/locations/downtown-montreal", fr: "/fr/emplacements/centre-ville-montreal" },
    name: { en: "Downtown Sainte-Catherine", fr: "Centre-ville Sainte-Catherine" },
    neighborhood: { en: "Downtown Montreal", fr: "Centre-ville de Montréal" },
    intro: {
      en: "Our Downtown Sainte-Catherine location sits in the heart of Montreal's commercial corridor — minutes from major metro stations, restaurants, and shopping.",
      fr: "Notre emplacement Sainte-Catherine au centre-ville se trouve au cœur du corridor commercial de Montréal, à quelques minutes des principales stations de métro, restaurants et boutiques.",
    },
    transit: { en: "Walking distance to McGill, Peel, and Place-des-Arts metro stations.", fr: "À distance de marche des stations de métro McGill, Peel et Place-des-Arts." },
    hours: { en: "Mon–Fri 8:00 – 18:00 · Members 24/7", fr: "Lun–Ven 8 h – 18 h · Membres 24/7" },
    address: { en: "Address available on request — book a tour for details.", fr: "Adresse sur demande — réservez une visite pour plus de détails." },
    amenities: {
      en: ["Fast Wi-Fi", "Meeting rooms", "Phone booths", "Coffee bar", "Bike storage"],
      fr: ["Wi-Fi rapide", "Salles de réunion", "Cabines téléphoniques", "Comptoir café", "Stationnement à vélo"],
    },
    metaTitle: { en: "Downtown Montreal Coworking — Sainte-Catherine | CO WORK.CA", fr: "Coworking Centre-ville Montréal — Sainte-Catherine | CO WORK.CA" },
    metaDescription: {
      en: "Coworking, private offices, and meeting rooms on Sainte-Catherine in Downtown Montreal. Day passes and memberships.",
      fr: "Coworking, bureaux privés et salles de réunion sur Sainte-Catherine au centre-ville de Montréal. Laissez-passer et abonnements.",
    },
  },
  {
    slug: "old-montreal",
    path: { en: "/locations/old-montreal", fr: "/fr/emplacements/vieux-montreal" },
    name: { en: "Old Montreal Saint-Antoine", fr: "Vieux-Montréal Saint-Antoine" },
    neighborhood: { en: "Old Montreal", fr: "Vieux-Montréal" },
    intro: {
      en: "Our Old Montreal location combines historic architecture with modern coworking design — ideal for client meetings and small events.",
      fr: "Notre emplacement du Vieux-Montréal combine architecture historique et design moderne — idéal pour les rencontres clients et petits événements.",
    },
    transit: { en: "Short walk to Square-Victoria–OACI and Place-d'Armes metro stations.", fr: "À quelques pas des stations Square-Victoria–OACI et Place-d'Armes." },
    hours: { en: "Mon–Fri 8:00 – 18:00 · Members 24/7", fr: "Lun–Ven 8 h – 18 h · Membres 24/7" },
    address: { en: "Address available on request — book a tour for details.", fr: "Adresse sur demande — réservez une visite pour plus de détails." },
    amenities: {
      en: ["Historic district", "Event space", "Client-friendly lounge", "Parking nearby", "Meeting rooms"],
      fr: ["Quartier historique", "Espace événementiel", "Salon accueillant pour clients", "Stationnement à proximité", "Salles de réunion"],
    },
    metaTitle: { en: "Old Montreal Coworking — Saint-Antoine | CO WORK.CA", fr: "Coworking Vieux-Montréal — Saint-Antoine | CO WORK.CA" },
    metaDescription: {
      en: "Old Montreal coworking, private offices, and event space on Saint-Antoine. Historic district, modern workspace.",
      fr: "Coworking, bureaux privés et espace événementiel dans le Vieux-Montréal, sur Saint-Antoine. Quartier historique, espace moderne.",
    },
  },
  {
    slug: "place-ville-marie",
    path: { en: "/locations/place-ville-marie", fr: "/fr/emplacements/place-ville-marie" },
    name: { en: "Place Ville-Marie District", fr: "Quartier Place Ville-Marie" },
    neighborhood: { en: "Ville-Marie", fr: "Ville-Marie" },
    intro: {
      en: "Our Place Ville-Marie District location is built for teams — meeting-heavy floors, lounge zones, and skyline views.",
      fr: "Notre emplacement Place Ville-Marie est pensé pour les équipes — étages dédiés aux réunions, salons et vues sur la ville.",
    },
    transit: { en: "Direct access to McGill and Bonaventure metro stations.", fr: "Accès direct aux stations McGill et Bonaventure." },
    hours: { en: "Mon–Fri 8:00 – 18:00 · Members 24/7", fr: "Lun–Ven 8 h – 18 h · Membres 24/7" },
    address: { en: "Address available on request — book a tour for details.", fr: "Adresse sur demande — réservez une visite pour plus de détails." },
    amenities: {
      en: ["Central business district", "Skyline views", "Meeting rooms", "Lounge areas", "Underground city access"],
      fr: ["Quartier des affaires", "Vues sur la ville", "Salles de réunion", "Salons", "Accès à la ville souterraine"],
    },
    metaTitle: { en: "Place Ville-Marie Coworking | CO WORK.CA", fr: "Coworking Place Ville-Marie | CO WORK.CA" },
    metaDescription: {
      en: "Place Ville-Marie coworking, private offices, and meeting rooms with skyline views and direct metro access.",
      fr: "Coworking, bureaux privés et salles de réunion à Place Ville-Marie avec vues sur la ville et accès direct au métro.",
    },
  },
];

export function locationBySlug(slug: LocationSlug): LocationPage {
  const l = locations.find((l) => l.slug === slug);
  if (!l) throw new Error(`Unknown location slug: ${slug}`);
  return l;
}

// ---------- Static legal/info pages ----------

export type StaticPage = {
  key: "about" | "contact" | "privacy" | "terms" | "accessibility" | "login";
  path: LangPair<string>;
  title: LangPair<string>;
  description: LangPair<string>;
};

export const staticPages: StaticPage[] = [
  {
    key: "about",
    path: { en: "/about", fr: "/fr/a-propos" },
    title: { en: "About CO WORK.CA", fr: "À propos de CO WORK.CA" },
    description: {
      en: "CO WORK.CA is a Montreal-based coworking and flexible-office brand serving freelancers, founders, and growing teams across Quebec.",
      fr: "CO WORK.CA est une marque montréalaise de coworking et de bureaux flexibles au service des pigistes, fondateurs et équipes en croissance du Québec.",
    },
  },
  {
    key: "contact",
    path: { en: "/contact", fr: "/fr/contact" },
    title: { en: "Contact CO WORK.CA", fr: "Contactez CO WORK.CA" },
    description: {
      en: "Get in touch with the CO WORK.CA Montreal team about coworking, private offices, meeting rooms, or partnerships.",
      fr: "Communiquez avec l'équipe CO WORK.CA Montréal pour le coworking, les bureaux privés, les salles de réunion ou les partenariats.",
    },
  },
  {
    key: "privacy",
    path: { en: "/privacy", fr: "/fr/confidentialite" },
    title: { en: "Privacy Policy | CO WORK.CA", fr: "Politique de confidentialité | CO WORK.CA" },
    description: {
      en: "How CO WORK.CA collects, uses, and protects personal information from website visitors, leads, and members.",
      fr: "Comment CO WORK.CA recueille, utilise et protège les renseignements personnels des visiteurs, des prospects et des membres.",
    },
  },
  {
    key: "terms",
    path: { en: "/terms", fr: "/fr/conditions" },
    title: { en: "Terms of Use | CO WORK.CA", fr: "Conditions d'utilisation | CO WORK.CA" },
    description: {
      en: "Terms governing your use of the CO WORK.CA website and any workspace request forms or services offered through it.",
      fr: "Conditions régissant l'utilisation du site CO WORK.CA et des formulaires ou services offerts.",
    },
  },
  {
    key: "accessibility",
    path: { en: "/accessibility", fr: "/fr/accessibilite" },
    title: { en: "Accessibility | CO WORK.CA", fr: "Accessibilité | CO WORK.CA" },
    description: {
      en: "CO WORK.CA's commitment to accessible workspaces and an accessible website for all visitors.",
      fr: "L'engagement de CO WORK.CA envers des espaces de travail et un site web accessibles à tous.",
    },
  },
  {
    key: "login",
    path: { en: "/login", fr: "/fr/connexion" },
    title: { en: "Log in | CO WORK.CA", fr: "Connexion | CO WORK.CA" },
    description: {
      en: "Sign in to the CO WORK.CA team area to manage workspace leads and bookings.",
      fr: "Connectez-vous à l'espace CO WORK.CA pour gérer les prospects et les demandes.",
    },
  },
];

export function staticPage(key: StaticPage["key"]): StaticPage {
  const p = staticPages.find((p) => p.key === key);
  if (!p) throw new Error(`Unknown static page: ${key}`);
  return p;
}

// All public, indexable URLs (used by sitemap + prerender list)
export function allPublicPaths(): string[] {
  return [
    "/",
    "/coworking-space/montreal-qc",
    "/fr/espace-coworking/montreal-qc",
    ...staticPages.flatMap((p) => [p.path.en, p.path.fr]),
    ...products.flatMap((p) => [p.path.en, p.path.fr]),
    ...locations.flatMap((l) => [l.path.en, l.path.fr]),
  ];
}
