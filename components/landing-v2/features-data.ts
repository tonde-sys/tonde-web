/**
 * Modules de la section Fonctionnalités de la landing v2 (doc § 4, `CONTENU.md`).
 * Utilisé par le pied de page ; la section Fonctionnalités (T6) complétera ces données.
 */

export type Feature = {
  slug: string;
  /** Nom du module, tel que dans le document. */
  name: string;
};

export const features: Feature[] = [
  { slug: "queue-management", name: "Queue Management" },
  { slug: "visitor-management", name: "Visitor Management" },
  { slug: "workforce", name: "Workforce" },
  { slug: "appointments-slots", name: "Appointments & Slots" },
  { slug: "analytics", name: "Analytics" },
  { slug: "bornes-physiques", name: "Bornes physiques" },
  { slug: "queue-engine", name: "Queue Engine temps réel" },
];
