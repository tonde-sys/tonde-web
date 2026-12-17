/**
 * Contenu partagé entre la navigation (méga-menus) et les sections de la landing.
 * Une seule source : un secteur ou une fonctionnalité ajouté ici apparaît
 * à la fois dans le menu et dans la page, avec la même ancre.
 */
import type { ElementType } from "react";
import {
  Activity,
  ArrowLeftRight,
  BellRing,
  Building2,
  CalendarCheck,
  CalendarClock,
  FileDown,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Keyboard,
  Landmark,
  ListOrdered,
  MessageSquareText,
  Network,
  RadioTower,
  Smartphone,
  Ticket,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────
// TEINTES
// ─────────────────────────────────────────────────────────────────

export type Tone = "violet" | "cyan" | "emerald" | "rose" | "amber" | "sky" | "fuchsia" | "orange";

/** Pastille d'icône sur fond sombre. */
export const toneOnDark: Record<Tone, string> = {
  violet: "bg-[#6C47FF]/18 text-[#A894FF] ring-[#6C47FF]/30",
  cyan: "bg-[#00D4FF]/12 text-[#00D4FF] ring-[#00D4FF]/25",
  emerald: "bg-emerald-400/12 text-emerald-300 ring-emerald-400/25",
  rose: "bg-rose-400/12 text-rose-300 ring-rose-400/25",
  amber: "bg-amber-400/12 text-amber-300 ring-amber-400/25",
  sky: "bg-sky-400/12 text-sky-300 ring-sky-400/25",
  fuchsia: "bg-fuchsia-400/12 text-fuchsia-300 ring-fuchsia-400/25",
  orange: "bg-orange-400/12 text-orange-300 ring-orange-400/25",
};

// ─────────────────────────────────────────────────────────────────
// FONCTIONNALITÉS — groupées par étape du parcours
// ─────────────────────────────────────────────────────────────────

export type Feature = {
  label: string;
  /** Version courte, pour le méga-menu. */
  short: string;
  body: string;
  icon: ElementType;
  tone: Tone;
};

export type FeatureGroup = {
  id: "accueillir" | "servir" | "piloter";
  step: string;
  title: string;
  menuLead: string;
  heading: string;
  body: string;
  features: Feature[];
};

export const featureGroups: FeatureGroup[] = [
  {
    id: "accueillir",
    step: "01",
    title: "Accueillir",
    menuLead: "L’usager rejoint la file, sur place ou à distance.",
    heading: "L’usager rejoint la file, sur place ou à distance.",
    body: "Ticket immédiat ou rendez-vous planifié : chacun choisit son mode d’arrivée, et tous convergent vers la même file.",
    features: [
      {
        label: "Ticket sur mobile",
        short: "Sans rester bloqué sur place",
        body: "Pris depuis l’app ou un lien web, le ticket suit l’usager : il peut s’éloigner sans perdre sa place.",
        icon: Smartphone,
        tone: "cyan",
      },
      {
        label: "Borne d’accueil",
        short: "Un ticket en trois gestes",
        body: "Ticket papier ou QR code, avec le choix du service et de la priorité dès l’entrée.",
        icon: Ticket,
        tone: "violet",
      },
      {
        label: "Rendez-vous en ligne",
        short: "Créneaux et rappels automatiques",
        body: "Créneaux réservables par service et par agence, avec rappel automatique avant l’heure.",
        icon: CalendarCheck,
        tone: "amber",
      },
      {
        label: "SMS & WhatsApp",
        short: "Prévenu quand son tour approche",
        body: "L’usager est averti quand son tour approche, même sans smartphone.",
        icon: MessageSquareText,
        tone: "emerald",
      },
    ],
  },
  {
    id: "servir",
    step: "02",
    title: "Servir",
    menuLead: "Le guichet appelle et traite, sans friction.",
    heading: "Le guichet appelle et traite, sans friction.",
    body: "Le poste agent est conçu pour la vitesse : une touche pour appeler, des règles de priorité appliquées toutes seules, des transferts sans nouveau ticket.",
    features: [
      {
        label: "Appel au clavier",
        short: "Le ticket suivant en une touche",
        body: "Le ticket suivant s’appelle en une touche, et l’écran de salle l’affiche à la même seconde.",
        icon: Keyboard,
        tone: "sky",
      },
      {
        label: "Priorités & services",
        short: "Urgences, VIP, personnes âgées",
        body: "Urgences, personnes âgées, clients prioritaires : les règles s’appliquent automatiquement.",
        icon: ListOrdered,
        tone: "amber",
      },
      {
        label: "Rendez-vous et sans rendez-vous",
        short: "Une seule file du jour",
        body: "Les créneaux réservés s’insèrent dans la file du jour, sans double gestion pour l’agent.",
        icon: CalendarClock,
        tone: "violet",
      },
      {
        label: "Transfert de guichet",
        short: "Le dossier suit l’usager",
        body: "Le dossier suit l’usager d’un service à l’autre, sans reprendre de ticket.",
        icon: ArrowLeftRight,
        tone: "fuchsia",
      },
    ],
  },
  {
    id: "piloter",
    step: "03",
    title: "Piloter",
    menuLead: "La direction mesure et décide.",
    heading: "La direction mesure, compare et décide.",
    body: "Ce qui se passait dans la salle d’attente devient visible : temps, abandons, performance par agence et par guichet, en direct et en rapport.",
    features: [
      {
        label: "KPIs temps réel",
        short: "Affluence, attente, abandons",
        body: "Temps d’attente, temps de service et abandons, agence par agence, mis à jour en continu.",
        icon: Activity,
        tone: "cyan",
      },
      {
        label: "Alertes d’affluence",
        short: "Avant que la salle ne sature",
        body: "Un seuil franchi déclenche une alerte avant que la salle ne sature.",
        icon: BellRing,
        tone: "rose",
      },
      {
        label: "Vue multi-agences",
        short: "Tout le réseau sur un écran",
        body: "Comparez vos sites, repérez les heures de pointe et ajustez les effectifs.",
        icon: Network,
        tone: "violet",
      },
      {
        label: "Exports Excel & PDF",
        short: "Le reporting de direction",
        body: "Des rapports prêts pour le comité de direction, sans retraitement manuel.",
        icon: FileDown,
        tone: "emerald",
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────
// SECTEURS
// ─────────────────────────────────────────────────────────────────

export type Sector = {
  slug: string;
  label: string;
  /** Accroche courte, pour le méga-menu. */
  short: string;
  headline: string;
  body: string;
  uses: string[];
  icon: ElementType;
  tone: Tone;
};

export const sectors: Sector[] = [
  {
    slug: "banques",
    label: "Banques",
    short: "Des agences fluides, des clients qui reviennent",
    headline: "des agences fluides, du dépôt au crédit",
    body: "Séparez les opérations rapides des rendez-vous conseil, absorbez les pics de fin de mois et suivez la performance de chaque agence.",
    uses: ["Caisse", "Conseil sur rendez-vous", "Multi-agences"],
    icon: Landmark,
    tone: "emerald",
  },
  {
    slug: "microfinance",
    label: "Microfinance",
    short: "Servir vite, même avec peu de guichets",
    headline: "servir vite avec peu de guichets",
    body: "Les jours de remboursement ne débordent plus : tickets à distance, priorités pour les groupes et rappels SMS pour étaler les arrivées.",
    uses: ["Remboursements", "Groupes solidaires", "SMS"],
    icon: HandCoins,
    tone: "amber",
  },
  {
    slug: "sante",
    label: "Hôpitaux & cliniques",
    short: "Moins d’attente, plus de soins",
    headline: "moins d’attente, plus de soins",
    body: "Orientez dès l’accueil vers le bon service, faites passer les urgences en priorité et réunissez patients sans rendez-vous et consultations planifiées.",
    uses: ["Orientation", "Urgences prioritaires", "Consultations"],
    icon: HeartPulse,
    tone: "rose",
  },
  {
    slug: "administrations",
    label: "Administrations",
    short: "Des services publics qui respectent le citoyen",
    headline: "des services publics qui respectent le citoyen",
    body: "État civil, passeports, impôts : chaque guichet affiche sa file, le citoyen sait quand revenir et la direction mesure enfin le service rendu.",
    uses: ["État civil", "Documents d’identité", "Impôts"],
    icon: Building2,
    tone: "sky",
  },
  {
    slug: "universites",
    label: "Universités",
    short: "Inscriptions sans files interminables",
    headline: "des inscriptions sans files interminables",
    body: "Semaines d’inscription, scolarité, retrait de documents : créneaux réservables et file à distance pour éviter les foules devant les bureaux.",
    uses: ["Inscriptions", "Scolarité", "Retrait de documents"],
    icon: GraduationCap,
    tone: "violet",
  },
  {
    slug: "telecoms",
    label: "Télécoms",
    short: "Absorber l’affluence des boutiques",
    headline: "absorber l’affluence des boutiques",
    body: "Cartes SIM, réclamations, mobile money : triez les demandes dès l’entrée et réservez des créneaux pour les clients entreprises.",
    uses: ["Cartes SIM", "Mobile money", "Clients entreprises"],
    icon: RadioTower,
    tone: "cyan",
  },
];

export const sectorAnchor = (slug: string) => `secteur-${slug}`;
