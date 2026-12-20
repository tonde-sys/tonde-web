/**
 * Modules de la section Fonctionnalités de la landing v2 (doc § 4, `CONTENU.md`).
 * Utilisé par la section Fonctionnalités (`features.tsx`) et par le pied de page.
 */

/**
 * Cadre du visuel : fenêtre de navigateur (web), téléphone (mobile), borne (tablette
 * sur pied, en paysage) ou tableau de bord direction recréé en code (`admin-screen.tsx`).
 */
export type FeatureFrame = "browser" | "phone" | "kiosk" | "admin";

/**
 * Zone de la capture, en pourcentage de l'image (de l'écran tant qu'elle manque).
 * `tap` : point que le doigt ou le curseur touche dans le tutoriel (centre de la zone par défaut).
 */
export type FeatureZone = { x: number; y: number; w: number; h: number; tap?: { x: number; y: number } };

/** Capture du module, dans `public/landing-v2/modules/`, avec ses dimensions en pixels. */
export type FeatureImage = { src: string; width: number; height: number };

/**
 * Geste propre au module, joué à l'étape 2 du tutoriel :
 * cloche qui sonne (`bell`, position en % de l'image), file rééquilibrée (`rebalance`,
 * pastille posée en haut à droite de la zone 2) ou ticket papier qui sort de la borne (`print`).
 */
export type FeatureExtra = { kind: "bell"; x: number; y: number } | { kind: "rebalance" } | { kind: "print" };

/** Une capacité détaillée sur la page du module. */
export type FeatureCapability = { title: string; text: string };

/**
 * Contenu de la page `/fonctionnalites/[slug]` (T12d). Le doc § 4 ne donne que deux lignes
 * par module : l'introduction et les capacités sont rédigées à partir de ces lignes.
 * Texte à valider par Vital.
 */
export type FeatureDetail = {
  /** Phrase d'introduction sous le titre. */
  intro: string;
  capabilities: FeatureCapability[];
};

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
   * Zones de la capture qui illustrent chacun des deux points : sur la landing, le cadre
   * cyan fait le point sur l'une puis sur l'autre ; sur la page du module, ce sont les deux
   * étapes du tutoriel. Inutilisées pour le cadre `admin`.
   */
  zones: [FeatureZone, FeatureZone];
  /** Capture du module (Q3, PLAN.md). Tant qu'elle manque, le cadre affiche un écran gris. */
  image?: FeatureImage;
  extra?: FeatureExtra;
  /** Absent de la section Fonctionnalités de la landing (la page du module reste). */
  hiddenOnLanding?: boolean;
  detail: FeatureDetail;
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
    detail: {
      intro:
        "Toutes vos files, physiques et virtuelles, réunies dans un seul tableau de bord. Chaque service a sa file, ses règles de priorité et ses rappels.",
      capabilities: [
        {
          title: "Files multi-services",
          text: "Une file par service, chacune avec ses propres règles. Le client prend le bon ticket dès son arrivée.",
        },
        {
          title: "Règles de priorité",
          text: "Vous décidez qui passe en priorité\u00a0: rendez-vous, personnes vulnérables, clients VIP. La file s'ordonne d'elle-même.",
        },
        {
          title: "Transfert et mise en attente",
          text: "L'agent transfère un ticket vers un autre guichet, ou le met en attente pour le rappeler plus tard.",
        },
        {
          title: "Rappels automatisés",
          text: "Le client est rappelé automatiquement, sans que l'agent ait à le chercher dans la salle.",
        },
        {
          title: "Physique et virtuel, un seul écran",
          text: "Les tickets pris à la borne, à l'accueil ou sur mobile arrivent dans la même file et se pilotent depuis le même tableau de bord.",
        },
      ],
    },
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
    detail: {
      intro:
        "L'accueil sait qui entre, pour qui et pourquoi. Chaque visite est enregistrée, l'hôte est prévenu et la présence est consignée.",
      capabilities: [
        {
          title: "Enregistrement à l'entrée",
          text: "Le motif de la visite et l'hôte concerné se saisissent en quelques secondes à l'accueil.",
        },
        {
          title: "Identité selon vos règles",
          text: "Pièce d'identité ou badge, demandés seulement là où votre établissement l'exige.",
        },
        {
          title: "Hôte prévenu",
          text: "L'agent ou le service concerné reçoit une notification dès que son visiteur est enregistré.",
        },
        {
          title: "Journal de présence sécurisé",
          text: "Chaque entrée est consignée dans un journal sécurisé\u00a0: vous savez qui est sur place, et depuis quand.",
        },
      ],
    },
    frame: "browser",
    // Zone 01 : colonnes « Motif de visite / Personne visitée » ; zone 02 : « Heure d'arrivée / Statut ».
    zones: [
      { x: 31.6, y: 41, w: 21, h: 27.5, tap: { x: 37, y: 52.2 } },
      { x: 52, y: 41, w: 17, h: 27.5, tap: { x: 63.5, y: 47.7 } },
    ],
    image: { src: "/landing-v2/modules/visitor-management.png", width: 1672, height: 941 },
    extra: { kind: "bell", x: 88, y: 4.3 },
  },
  {
    slug: "workforce",
    name: "Workforce",
    subtitle: "Pilotage des agents et des guichets",
    points: [
      "Ouverture/fermeture dynamique des guichets, affectation des compétences par agent et suivi de la charge de travail en direct.",
      "Rééquilibrage instantané des équipes dès qu'une file dépasse le seuil d'attente cible.",
    ],
    detail: {
      intro:
        "Vos guichets s'ouvrent et se ferment selon l'affluence, et chaque agent sert les démarches qu'il maîtrise.",
      capabilities: [
        {
          title: "Guichets ouverts à la demande",
          text: "Un guichet s'ouvre quand l'affluence monte et se ferme quand elle retombe, sans réorganiser tout l'accueil.",
        },
        {
          title: "Compétences par agent",
          text: "Chaque agent est affecté aux services qu'il maîtrise\u00a0: il ne reçoit que les tickets qu'il sait traiter.",
        },
        {
          title: "Charge de travail en direct",
          text: "Vous voyez en temps réel ce que traite chaque agent et chaque guichet.",
        },
        {
          title: "Rééquilibrage au seuil",
          text: "Vous fixez un seuil d'attente cible par file. Dès qu'une file le dépasse, les équipes sont rééquilibrées.",
        },
      ],
    },
    frame: "browser",
    // Zone 01 : « État des agents » ; zone 02 : « Plannings et affectations ».
    zones: [
      { x: 15.8, y: 34, w: 31.4, h: 38.6, tap: { x: 38.4, y: 55.7 } },
      { x: 47.8, y: 34, w: 50.8, h: 38.6, tap: { x: 71.3, y: 67.9 } },
    ],
    image: { src: "/landing-v2/modules/workforce.png", width: 1536, height: 1024 },
    extra: { kind: "rebalance" },
  },
  {
    slug: "appointments-slots",
    name: "Appointments & Slots",
    subtitle: "Rendez-vous et gestion des créneaux",
    points: [
      "Planification de créneaux horaires par service, agence ou praticien avec contrôle de capacité.",
      "Intégration transparente des clients ayant rendez-vous dans la file active le jour J sans friction.",
    ],
    detail: {
      intro:
        "Les rendez-vous se planifient à l'avance et rejoignent la file du jour, sans créer une seconde file à gérer.",
      capabilities: [
        {
          title: "Créneaux par service, agence ou praticien",
          text: "Chaque service, chaque agence ou chaque praticien publie ses propres créneaux horaires.",
        },
        {
          title: "Contrôle de capacité",
          text: "Chaque créneau a une capacité fixée\u00a0: on ne réserve pas plus de rendez-vous que l'équipe ne peut en recevoir.",
        },
        {
          title: "Entrée dans la file le jour J",
          text: "À son arrivée, le client qui a rendez-vous entre dans la file active, sans démarche de plus.",
        },
        {
          title: "Une seule file à piloter",
          text: "Clients avec et sans rendez-vous sont servis dans la même file, selon vos règles de priorité.",
        },
      ],
    },
    frame: "phone",
    // Zone 01 : le choix du service ; zone 02 : le créneau 09:30 « Complet » (contrôle de capacité).
    zones: [
      { x: 3.5, y: 17.4, w: 93, h: 37, tap: { x: 50, y: 22.4 } },
      { x: 3.5, y: 66, w: 93, h: 18, tap: { x: 40, y: 77 } },
    ],
    image: { src: "/landing-v2/modules/appointments-slots.png", width: 780, height: 1688 },
  },
  {
    slug: "analytics",
    name: "Analytics",
    subtitle: "Tableaux de bord et aide à la décision",
    points: [
      "Suivi précis des temps d'attente moyens, durées de traitement, taux d'abandon et heures de pointe.",
      "Rapports exportables par agence, par service ou sur l'ensemble d'un réseau multi-sites.",
    ],
    detail: {
      intro:
        "Les chiffres de votre accueil, mesurés en continu\u00a0: temps d'attente, durées de traitement, abandons et heures de pointe.",
      capabilities: [
        {
          title: "Temps d'attente moyens",
          text: "Combien de temps vos clients attendent, par file, par service et par agence.",
        },
        {
          title: "Durées de traitement",
          text: "Le temps passé au guichet pour chaque démarche, pour repérer celles qui ralentissent la file.",
        },
        {
          title: "Taux d'abandon",
          text: "La part des clients qui quittent la file avant d'être servis.",
        },
        {
          title: "Heures de pointe",
          text: "Les moments où l'affluence monte, pour placer les bons effectifs au bon moment.",
        },
        {
          title: "Rapports exportables",
          text: "Par agence, par service ou pour tout un réseau multi-sites, à partager avec la direction.",
        },
      ],
    },
    // Tableau de bord direction recréé en code, qui s'anime seul : pas de capture ni de zones.
    frame: "admin",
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
    detail: {
      intro:
        "Une borne tactile à l'entrée\u00a0: le client choisit son service et repart avec un ticket papier ou un QR code, même quand le réseau tombe.",
      capabilities: [
        {
          title: "Interface tactile intuitive",
          text: "De grands boutons et peu d'écrans\u00a0: le client choisit son service sans aide.",
        },
        {
          title: "Bornes Android et tablettes durcies",
          text: "L'interface fonctionne sur les bornes physiques Android comme sur les tablettes durcies.",
        },
        {
          title: "Ticket papier ou QR code",
          text: "Le client repart avec un ticket imprimé, ou scanne un QR code pour suivre son tour sur smartphone.",
        },
        {
          title: "Haute résilience locale",
          text: "Si la connexion est coupée, la borne continue de délivrer des tickets.",
        },
      ],
    },
    frame: "kiosk",
    // Zone 01 : les six tuiles tactiles ; zone 02 : la première rangée (ticket, RDV, QR code).
    zones: [
      { x: 2.2, y: 35, w: 71.3, h: 51.4, tap: { x: 37.8, y: 77 } },
      { x: 2.2, y: 35, w: 71.3, h: 25.6, tap: { x: 14, y: 47.8 } },
    ],
    image: { src: "/landing-v2/modules/bornes-physiques.png", width: 1672, height: 941 },
    extra: { kind: "print" },
  },
  {
    slug: "queue-engine",
    name: "Queue Engine temps réel",
    subtitle: "Le cœur technologique offline-first",
    points: [
      "Moteur événementiel basse latence synchronisant instantanément bornes, mobiles, postes agents et écrans TV.",
      "Architecture 100\u00a0% offline-first\u00a0: les opérations continuent localement sans internet et se resynchronisent automatiquement dès le rétablissement du réseau.",
    ],
    detail: {
      intro:
        "Le moteur qui relie tout\u00a0: chaque événement d'une file arrive en temps réel sur les bornes, les mobiles, les postes agents et les écrans TV, avec ou sans internet.",
      capabilities: [
        {
          title: "Moteur événementiel basse latence",
          text: "Un ticket pris, appelé ou transféré est diffusé à l'instant sur tous les écrans concernés.",
        },
        {
          title: "Tous les terminaux synchronisés",
          text: "Bornes, mobiles, postes agents et écrans TV affichent le même état de la file, au même moment.",
        },
        {
          title: "100\u00a0% offline-first",
          text: "Sans internet, les opérations continuent localement\u00a0: on prend et on appelle des tickets comme d'habitude.",
        },
        {
          title: "Resynchronisation automatique",
          text: "Dès le retour du réseau, tout se resynchronise automatiquement, sans rien ressaisir.",
        },
      ],
    },
    frame: "browser",
    zones: [
      { x: 4, y: 8, w: 56, h: 84 },
      { x: 64, y: 8, w: 32, h: 84 },
    ],
    // L'Écosystème de la landing l'explique déjà (décision de Vital) : seule sa page reste.
    hiddenOnLanding: true,
  },
];

export const getFeature = (slug: string) => features.find((feature) => feature.slug === slug);
