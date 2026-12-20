/**
 * Page `/ressources` (T12e) : À propos (doc § 5.1), Notre histoire (§ 5.2). La FAQ (§ 5.3)
 * est dans `sections.tsx` (`Faq`), déplacée depuis la page d'accueil.
 *
 * Le doc ne donne que l'angle et les messages clés : les textes sont rédigés à partir
 * de ces lignes. Texte à valider par Vital.
 */

/**
 * Informations facultatives, à compléter ou corriger par Vital.
 * Valeurs provisoires : supprimer une ligne la retire de la page.
 */
export const companyFacts: Array<{ label: string; value: string }> = [
  { label: "Fondée", value: "2025" },
  { label: "Siège", value: "Bujumbura, Burundi" },
  { label: "Marchés", value: "Burundi · RDC" },
  { label: "Plateformes", value: "Android · TV · mobile · web" },
];

export const about = {
  title: "Une entreprise technologique",
  titleEnd: "pour l'accueil du public en Afrique.",
  paragraphs: [
    "TONDE conçoit l'infrastructure qui organise l'accueil du public\u00a0: files d'attente, rendez-vous, visiteurs et guichets. Notre ambition est de moderniser l'expérience usager des institutions africaines, des agences bancaires aux hôpitaux et aux administrations.",
    "Nous construisons pour les conditions réelles du terrain\u00a0: un réseau qui peut tomber, des équipes qui doivent prendre l'outil en main en une journée, et des usagers dont le temps compte.",
  ],
  pillars: [
    {
      title: "Fiable sur le terrain",
      text: "Une ingénierie pensée pour la fiabilité opérationnelle, la simplicité d'adoption par les équipes terrain et le respect du temps des citoyens et des clients.",
    },
    {
      title: "Hybride par conception",
      text: "Le logiciel cloud s'allie à une résilience locale et à une compatibilité matérielle universelle\u00a0: Android, écrans TV, mobile et web.",
    },
  ],
};

export type HistoryStep = {
  /** Repère en mono au-dessus de l'étape. Facultatif : Vital peut le remplacer par une année. */
  when: string;
  title: string;
  text: string;
};

export const history = {
  title: "Née d'un constat",
  titleEnd: "vécu sur le terrain.",
  steps: [
    {
      when: "Le constat",
      title: "Des heures perdues dans des files opaques",
      text: "Des usagers qui attendent sans savoir combien de temps, des agents sous pression, et des outils importés qui s'arrêtent à la première coupure réseau ou électrique.",
    },
    {
      when: "La conviction",
      title: "La fluidité ne doit pas dépendre de la fibre",
      text: "TONDE naît d'une idée simple\u00a0: un service fluide ne doit pas dépendre d'une connexion fibre parfaite. Quand le réseau tombe, la file doit continuer.",
    },
    {
      when: "Le moteur",
      title: "Un moteur de file d'attente résilient",
      text: "Premier socle\u00a0: un moteur qui tourne en local, appelle les tickets sans interruption et se resynchronise dès le retour du réseau.",
    },
    {
      when: "Aujourd'hui",
      title: "Une plateforme complète d'orchestration",
      text: "Le moteur est devenu une plateforme\u00a0: files, rendez-vous, accueil des visiteurs, pilotage des guichets et analyses, sur bornes, mobiles, postes agents et écrans TV.",
    },
  ] satisfies HistoryStep[],
};
