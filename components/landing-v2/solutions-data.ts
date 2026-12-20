/**
 * Section Solutions de la landing v2 (doc § 3, `CONTENU.md`).
 * Ne pas confondre avec `lib/landing-content.ts`, utilisé par la landing actuelle.
 */

/** Animation « signature » de la scène, tirée de l'apport principal du secteur. */
export type SolutionSignature = "plate" | "offline" | "slot" | "journey" | "stamp" | "eta";

/**
 * Contenu de la page `/solutions/[slug]` (T12). Absent tant que la page du secteur n'existe pas :
 * seuls les secteurs qui en ont un sont générés.
 */
export type SolutionDetail = {
  /** Fin du `hook`, surlignée dans le titre de la page. */
  mark: string;
  /** Lieux du secteur, tels que dans la parenthèse du doc § 3. */
  places: string[];
  /**
   * Module (slug de `features-data.ts`) lié à chaque apport, dans l'ordre de `contributions`.
   * Liens proposés, à valider par Vital.
   */
  modules: string[];
  /** Ticket affiché dans le téléphone de l'en-tête. */
  phone: { ticket: string; org: string; service: string };
};

export type Solution = {
  slug: string;
  /** Série des tickets : l'initiale du secteur. */
  series: string;
  /** Premier numéro de ticket affiché dans la scène. */
  ticket: number;
  name: string;
  /** Nom court, pour le bouton « Découvrir la solution … ». */
  short: string;
  /** Précision en mono sous le nom du talon. */
  precision: string;
  /**
   * Accroche du panneau : ce que la scène démontre.
   * Absente du document (tirée de l'apport principal) : à valider par Vital.
   */
  hook: string;
  challenge: string;
  contributions: string[];
  /** Services vers lesquels la file se répartit (« ports » de la scène). */
  ports: string[];
  signature: SolutionSignature;
  /** Valeur du champ secteur de la modale démo (`lib/demo-request`, `sectorOptions`). */
  demoSector: string;
  detail?: SolutionDetail;
};

export const solutions: Solution[] = [
  {
    slug: "automobile",
    series: "A",
    ticket: 31,
    name: "Automobile & Stations-service",
    short: "Automobile",
    precision: "stations, ateliers, concessions",
    hook: "Une file par plaque, plus de bouchon devant la station.",
    challenge:
      "Des files de véhicules qui bloquent la circulation autour des stations, un accueil atelier engorgé et aucune visibilité sur l'avancement des réparations.",
    contributions: [
      "Ticket numérique lié à la plaque, pris à distance sur mobile ou sur la borne d'entrée.",
      "Files séparées par carburant et par profil\u00a0: Essence, Gasoil, Flottes (entreprises, ONG, ambulances).",
      "Files par motif à l'atelier (révision, diagnostic, pièces) et suivi du véhicule sur mobile.",
    ],
    ports: ["Essence", "Gasoil", "Flottes"],
    signature: "plate",
    demoSector: "autre",
    detail: {
      mark: "plus de bouchon devant la station.",
      places: ["Stations de carburant", "Concessions", "Ateliers mécaniques", "Centres de contrôle technique", "Pièces détachées"],
      modules: ["bornes-physiques", "queue-management", "visitor-management"],
      phone: { ticket: "A-031", org: "Station Horizon • Centre-ville", service: "Essence" },
    },
  },
  {
    slug: "banques-microfinance",
    series: "B",
    ticket: 42,
    name: "Banques & Microfinance",
    short: "Banques & Microfinance",
    precision: "agences, IMF, transferts",
    hook: "Le réseau tombe, la file continue.",
    challenge:
      "Une affluence massive en début et fin de mois, des halls sous tension et des clients mal orientés entre caisse, crédit et service client.",
    contributions: [
      "Routage par type d'opération dès la borne, l'accueil ou le smartphone.",
      "Priorités gérées\u00a0: clients VIP, personnes vulnérables, rendez-vous programmés.",
      "Continuité garantie en mode offline-first, même quand le réseau est instable.",
    ],
    ports: ["Caisse", "Crédit", "Service client"],
    signature: "offline",
    demoSector: "banques",
    detail: {
      mark: "la file continue.",
      places: ["Agences bancaires", "IMF", "Caisses", "Transferts"],
      modules: ["queue-management", "appointments-slots", "queue-engine"],
      phone: { ticket: "B-042", org: "Banque Horizon • Agence Centre-ville", service: "Caisse" },
    },
  },
  {
    slug: "education",
    series: "E",
    ticket: 24,
    name: "Éducation",
    short: "Éducation",
    precision: "universités, scolarité, examens",
    hook: "Le créneau réservé passe à son heure.",
    challenge:
      "Des files interminables devant la scolarité, la comptabilité ou les secrétariats pendant les inscriptions et les retraits de relevés.",
    contributions: [
      "Réservation de créneaux et ticket à distance, par service académique ou administratif.",
      "Alertes en temps réel sur mobile\u00a0: plus d'heures d'attente sur place.",
      "Analyse des pics saisonniers pour dimensionner les guichets à la rentrée.",
    ],
    ports: ["Scolarité", "Comptabilité", "Secrétariat"],
    signature: "slot",
    demoSector: "universites",
    detail: {
      mark: "passe à son heure.",
      places: ["Universités", "Instituts supérieurs", "Scolarité", "Examens"],
      modules: ["appointments-slots", "queue-engine", "analytics"],
      phone: { ticket: "E-024", org: "Université Horizon • Campus central", service: "Scolarité" },
    },
  },
  {
    slug: "hopitaux-cliniques",
    series: "H",
    ticket: 17,
    name: "Hôpitaux & Cliniques",
    short: "Hôpitaux & Cliniques",
    precision: "consultations, labo, pharmacie",
    hook: "Un seul ticket pour tout le parcours patient.",
    challenge:
      "Des salles d'attente saturées, des patients fatigués sans visibilité et des ruptures de parcours entre l'accueil, le médecin, le laboratoire et la pharmacie.",
    contributions: [
      "Parcours patient multi-étapes, avec degrés d'urgence et priorités médicales.",
      "Affichage clair et discret sur écrans TV et mobile pour apaiser les salles d'attente.",
      "Fonctionnement local ininterrompu en cas de coupure internet.",
    ],
    ports: ["Accueil", "Consultation", "Labo", "Pharmacie"],
    signature: "journey",
    demoSector: "sante",
    detail: {
      mark: "tout le parcours patient.",
      places: ["Consultations", "Triage", "Laboratoire", "Imagerie", "Pharmacie"],
      modules: ["queue-management", "queue-engine", "queue-engine"],
      phone: { ticket: "H-017", org: "Clinique Horizon • Site principal", service: "Consultation" },
    },
  },
  {
    slug: "secteur-public",
    series: "P",
    ticket: 58,
    name: "Secteur public",
    short: "Secteur public",
    precision: "mairies, impôts, état civil",
    hook: "Chaque passage horodaté, chaque ordre traçable.",
    challenge:
      "Une attente imprévisible, des guichets surchargés aux heures d'ouverture et un besoin de transparence dans l'ordre de passage.",
    contributions: [
      "Tickets attribués de façon équitable, horodatée et traçable, par démarche.",
      "Écrans d'appel centralisés et suivi mobile pour un accueil citoyen digne et ordonné.",
      "Indicateurs de performance par guichet pour piloter la qualité du service public.",
    ],
    ports: ["État civil", "Passeports", "Impôts"],
    signature: "stamp",
    demoSector: "administrations",
    detail: {
      mark: "chaque ordre traçable.",
      places: ["Administrations", "Mairies", "Impôts", "États civils", "Guichets citoyens"],
      modules: ["queue-management", "queue-engine", "analytics"],
      phone: { ticket: "P-058", org: "Mairie Horizon • Guichet citoyen", service: "État civil" },
    },
  },
  {
    slug: "telecom",
    series: "T",
    ticket: 36,
    name: "Télécom",
    short: "Télécom",
    precision: "SIM/KYC, mobile money, SAV",
    hook: "Le client sait quand revenir.",
    challenge:
      "Des pics d'affluence pendant les campagnes, les incidents réseau ou les opérations mobile money, avec des flux grand public et entreprises mélangés.",
    contributions: [
      "Files séparées\u00a0: SIM/KYC, assistance technique, mobile money, espace B2B.",
      "Temps d'attente estimé en direct\u00a0: le client revient au bon moment.",
      "Synchronisation automatique dès le retour de la connectivité.",
    ],
    ports: ["SIM/KYC", "Assistance", "Mobile money", "Espace B2B"],
    signature: "eta",
    demoSector: "telecoms",
    detail: {
      mark: "quand revenir.",
      places: ["Agences opérateurs", "Identification SIM/KYC", "Mobile money", "SAV"],
      modules: ["queue-management", "queue-engine", "queue-engine"],
      phone: { ticket: "T-036", org: "Opérateur Horizon • Agence Centre-ville", service: "SIM/KYC" },
    },
  },
];

export const getSolution = (slug: string) => solutions.find((solution) => solution.slug === slug);

/**
 * Secteurs qui utilisent un module, déduits du lien apport → module (`detail.modules`),
 * avec les apports concernés. Suivra les liens tant qu'ils ne sont pas validés.
 */
export const solutionsUsing = (moduleSlug: string) =>
  solutions.flatMap((solution) => {
    const modules = solution.detail?.modules ?? [];
    const contributions = solution.contributions.filter((_, index) => modules[index] === moduleSlug);
    return contributions.length ? [{ solution, contributions }] : [];
  });

export const otherSector = {
  title: "Vous ne voyez pas votre secteur\u00a0?",
  titleEnd: "Quel que soit votre secteur, nous avons une solution.",
  description:
    "L'architecture modulaire de TONDE s'adapte à tout environnement recevant du public ou gérant des créneaux\u00a0: compagnies d'assurance, agences de voyage, centres logistiques, cliniques spécialisées ou services internes d'entreprise.",
  cta: "Échanger avec un expert métier",
};
