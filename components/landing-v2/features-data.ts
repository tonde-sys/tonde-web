/**
 * Modules de la section Fonctionnalités de la landing v2 (doc § 4, `CONTENU.md`).
 * Utilisé par la section Fonctionnalités (`features.tsx`) et par le pied de page.
 */

/** Cadre du visuel : fenêtre de navigateur (web), téléphone (mobile) ou borne. */
export type FeatureFrame = "browser" | "phone" | "kiosk";

/** Zone de l'image, en pourcentage de l'écran du cadre. */
export type FeatureZone = { x: number; y: number; w: number; h: number };

export type Feature = {
  slug: string;
  /** Nom du module, tel que dans le document. */
  name: string;
  /** Sous-titre français du document (entre parenthèses). */
  subtitle: string;
  /** Les deux points du document. */
  points: [string, string];
  frame: FeatureFrame;
  /**
   * Zones de l'image qui illustrent chacun des deux points : l'animation fait
   * le point sur l'une, puis sur l'autre. Provisoires tant que les captures
   * ne sont pas là : à recaler sur chaque image.
   */
  zones: [FeatureZone, FeatureZone];
  /**
   * Capture du module (Q3, PLAN.md), à déposer dans `public/landing-v2/modules/`.
   * Tant qu'elle manque, le cadre affiche un écran gris.
   */
  image?: string;
};

export const features: Feature[] = [
  {
    slug: "queue-management",
    name: "Queue Management",
    subtitle: "Gestion intelligente des files d'attente",
    points: [
      "Création de files multi-services, règles de priorité, transfert de tickets entre guichets, mise en attente et rappels automatisés.",
      "Gestion fluide des flux physiques et virtuels dans un seul tableau de bord.",
    ],
    frame: "browser",
    zones: [
      { x: 4, y: 8, w: 38, h: 84 },
      { x: 46, y: 8, w: 50, h: 84 },
    ],
  },
  {
    slug: "visitor-management",
    name: "Visitor Management",
    subtitle: "Accueil et traçabilité des visiteurs",
    points: [
      "Enregistrement rapide des visiteurs à l'entrée (motif de visite, hôte concerné, pièce d'identité ou badge si requis).",
      "Notification immédiate de l'agent ou du service concerné et journal de présence sécurisé.",
    ],
    frame: "browser",
    zones: [
      { x: 4, y: 8, w: 46, h: 84 },
      { x: 54, y: 8, w: 42, h: 46 },
    ],
  },
  {
    slug: "workforce",
    name: "Workforce",
    subtitle: "Pilotage des agents et des guichets",
    points: [
      "Ouverture/fermeture dynamique des guichets, affectation des compétences par agent et suivi de la charge de travail en direct.",
      "Rééquilibrage instantané des équipes dès qu'une file dépasse le seuil d'attente cible.",
    ],
    frame: "browser",
    zones: [
      { x: 4, y: 8, w: 92, h: 50 },
      { x: 4, y: 62, w: 60, h: 30 },
    ],
  },
  {
    slug: "appointments-slots",
    name: "Appointments & Slots",
    subtitle: "Rendez-vous et gestion des créneaux",
    points: [
      "Planification de créneaux horaires par service, agence ou praticien avec contrôle de capacité.",
      "Intégration transparente des clients ayant rendez-vous dans la file active le jour J sans friction.",
    ],
    frame: "phone",
    zones: [
      { x: 7, y: 14, w: 86, h: 42 },
      { x: 7, y: 62, w: 86, h: 24 },
    ],
  },
  {
    slug: "analytics",
    name: "Analytics",
    subtitle: "Tableaux de bord et aide à la décision",
    points: [
      "Suivi précis des temps d'attente moyens, durées de traitement, taux d'abandon et heures de pointe.",
      "Rapports exportables par agence, par service ou sur l'ensemble d'un réseau multi-sites.",
    ],
    frame: "browser",
    zones: [
      { x: 4, y: 8, w: 92, h: 26 },
      { x: 4, y: 38, w: 92, h: 54 },
    ],
  },
  {
    slug: "bornes-physiques",
    name: "Bornes physiques",
    subtitle: "Terminaux tactiles et kiosques Android",
    points: [
      "Interface tactile intuitive compatible avec les bornes physiques Android et tablettes durcies.",
      "Impression de tickets papier ou génération de QR code pour suivi instantané sur smartphone, avec mode haute résilience locale.",
    ],
    frame: "kiosk",
    zones: [
      { x: 8, y: 16, w: 84, h: 50 },
      { x: 18, y: 70, w: 64, h: 24 },
    ],
  },
  {
    slug: "queue-engine",
    name: "Queue Engine temps réel",
    subtitle: "Le cœur technologique offline-first",
    points: [
      "Moteur événementiel basse latence synchronisant instantanément bornes, mobiles, postes agents et écrans TV.",
      "Architecture 100\u00a0% offline-first\u00a0: les opérations continuent localement sans internet et se resynchronisent automatiquement dès le rétablissement du réseau.",
    ],
    frame: "browser",
    zones: [
      { x: 4, y: 8, w: 56, h: 84 },
      { x: 64, y: 8, w: 32, h: 84 },
    ],
  },
];
