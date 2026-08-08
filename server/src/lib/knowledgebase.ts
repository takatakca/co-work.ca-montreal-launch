// Deterministic server-side workspace matching. Mirrors the frontend knowledgebase
// so the API keeps working with no AI provider key configured.
export type Lang = 'en' | 'fr';

export type Recommendation = {
  kind: 'product' | 'location';
  key: string;
  label: string;
  reason: string;
  score: number;
};

const PRODUCTS: Array<{
  key: string;
  en: string;
  fr: string;
  keywords: string[];
  minTeam?: number;
  maxTeam?: number;
}> = [
  { key: 'day_pass', en: 'Day Pass', fr: 'Laissez-passer journalier', keywords: ['day', 'drop in', 'one day', 'journee', 'journée', 'passe'], maxTeam: 3 },
  { key: 'coworking_membership', en: 'Coworking Membership', fr: 'Abonnement coworking', keywords: ['membership', 'monthly', 'abonnement', 'mensuel', 'hot desk'], maxTeam: 5 },
  { key: 'dedicated_desk', en: 'Dedicated Desk', fr: 'Poste dédié', keywords: ['dedicated', 'desk', 'poste', 'bureau fixe'], maxTeam: 4 },
  { key: 'private_office', en: 'Private Office', fr: 'Bureau privé', keywords: ['private office', 'office', 'bureau prive', 'bureau privé', 'closed office'], minTeam: 2 },
  { key: 'meeting_room', en: 'Meeting Room', fr: 'Salle de réunion', keywords: ['meeting', 'boardroom', 'reunion', 'réunion', 'salle'] },
  { key: 'virtual_office', en: 'Virtual Office', fr: 'Bureau virtuel', keywords: ['virtual', 'mail', 'address', 'virtuel', 'adresse'] },
  { key: 'event_space', en: 'Event Space', fr: 'Espace événementiel', keywords: ['event', 'workshop', 'evenement', 'événement', 'atelier'] },
  { key: 'team_suite', en: 'Team Suite', fr: 'Suite d\u2019équipe', keywords: ['team suite', 'suite', 'equipe', 'équipe'], minTeam: 8 },
];

const NEIGHBORHOODS: Array<{ key: string; en: string; fr: string; keywords: string[] }> = [
  { key: 'downtown-montreal', en: 'Downtown Montreal', fr: 'Centre-ville de Montréal', keywords: ['downtown', 'centre-ville', 'centre ville', 'ville-marie'] },
  { key: 'old-montreal', en: 'Old Montreal', fr: 'Vieux-Montréal', keywords: ['old montreal', 'vieux', 'vieux-montreal', 'vieux-montréal'] },
  { key: 'place-ville-marie', en: 'Place Ville Marie', fr: 'Place Ville Marie', keywords: ['place ville marie', 'pvm', 'mcgill'] },
];

function normalize(input: string) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function teamSize(text: string): number | null {
  const digits = text.match(/(\d{1,3})\s*(people|person|pers|employees|staff|personnes|employes)?/);
  if (digits?.[1]) return Number(digits[1]);
  const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six_fr: 6, dix: 10 };
  for (const [w, n] of Object.entries(words)) if (text.includes(w)) return n;
  return null;
}

export type LocalSearchResult = {
  answer: string;
  detectedIntent: string;
  recommendations: Recommendation[];
  nextActions: Array<{ label: string; action: string }>;
  confidence: number;
  source: 'local-knowledgebase';
};

export function localSearch(query: string, language: Lang): LocalSearchResult {
  const text = normalize(query);
  const size = teamSize(text);

  const products = PRODUCTS.map((p) => {
    let score = 0;
    const reasons: string[] = [];
    for (const k of p.keywords) if (text.includes(normalize(k))) { score += 3; reasons.push(k); }
    if (size !== null) {
      if (p.minTeam && size >= p.minTeam) { score += 2; reasons.push(`team of ${size}`); }
      if (p.maxTeam && size <= p.maxTeam) { score += 2; reasons.push(`team of ${size}`); }
    }
    return {
      kind: 'product' as const,
      key: p.key,
      label: language === 'fr' ? p.fr : p.en,
      reason: reasons.length
        ? language === 'fr'
          ? `Correspond à : ${reasons.join(', ')}`
          : `Matches: ${reasons.join(', ')}`
        : language === 'fr'
          ? 'Option polyvalente à Montréal'
          : 'Flexible Montreal option',
      score,
    };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const locations = NEIGHBORHOODS.map((n) => {
    let score = 0;
    for (const k of n.keywords) if (text.includes(normalize(k))) score += 3;
    return {
      kind: 'location' as const,
      key: n.key,
      label: language === 'fr' ? n.fr : n.en,
      reason: language === 'fr' ? 'Quartier mentionné dans votre recherche' : 'Neighborhood mentioned in your search',
      score,
    };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const recommendations = [...products, ...locations];
  const best = recommendations[0]?.score ?? 0;
  const confidence = Math.max(0, Math.min(1, best / 7));

  const detectedIntent = products[0]?.key ?? (locations[0] ? 'location_lookup' : 'general_enquiry');

  const answer = recommendations.length
    ? language === 'fr'
      ? `D'après votre demande, nous suggérons : ${recommendations.map((r) => r.label).join(', ')}. Notre équipe confirme la disponibilité avant toute réservation.`
      : `Based on your request we suggest: ${recommendations.map((r) => r.label).join(', ')}. Our team confirms availability before anything is finalized.`
    : language === 'fr'
      ? "Nous n'avons pas assez de détails. Précisez la taille de l'équipe, le quartier ou le type d'espace."
      : 'We need a bit more detail — try adding team size, neighborhood, or workspace type.';

  return {
    answer,
    detectedIntent,
    recommendations,
    nextActions: [
      { label: language === 'fr' ? 'Demander la disponibilité' : 'Request availability', action: 'booking_request' },
      { label: language === 'fr' ? 'Planifier une visite' : 'Request a tour', action: 'tour_request' },
    ],
    confidence,
    source: 'local-knowledgebase',
  };
}
