/**
 * Registre des modules du dashboard — Lot B.
 *
 * Chaque module correspond à un écran du dashboard. La liste est alignée
 * sur le registre `MODULE_REGISTRY` du backend (`app/schemas/rbac.py`) :
 * la même `module_id` identifie le module côté backend et frontend.
 */

export type ModuleId =
  | "dashboard"
  | "queue"
  | "slots"
  | "bookings"
  | "rdv"
  | "analytics"
  | "agents"
  | "locations"
  | "settings"
  | "rbac";

export interface ModuleMeta {
  id: ModuleId;
  /** Icône lucide (composant React). Importée par le consumer. */
  icon: string;
  /** Rôle minimum requis pour accéder au module (rôles ORG_WIDE du backend). */
  minRole: "ADMIN_ORG" | "SUPER_ADMIN";
  /** Rôles autorisés : ORG_WIDE_ROLES + ce module-ci. */
  roles: string[];
}

export const MODULE_REGISTRY: Record<ModuleId, ModuleMeta> = {
  dashboard: {
    id: "dashboard",
    icon: "LayoutDashboard",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR", "AGENT"],
  },
  queue: {
    id: "queue",
    icon: "ListOrdered",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR", "AGENT"],
  },
  slots: {
    id: "slots",
    icon: "CalendarClock",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  bookings: {
    id: "bookings",
    icon: "Bookmark",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  rdv: {
    id: "rdv",
    icon: "BarChart3",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  analytics: {
    id: "analytics",
    icon: "BarChart3",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  agents: {
    id: "agents",
    icon: "Users",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  locations: {
    id: "locations",
    icon: "MapPin",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  settings: {
    id: "settings",
    icon: "Settings",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG", "ADMIN_AGENCE", "SUPERVISEUR"],
  },
  rbac: {
    id: "rbac",
    icon: "Shield",
    minRole: "ADMIN_ORG",
    roles: ["SUPER_ADMIN", "ADMIN_ORG"],
  },
};

/** Modules activés par défaut pour une institution (démo). */
export const DEFAULT_ENABLED_MODULES: ModuleId[] = [
  "dashboard",
  "queue",
  "slots",
  "bookings",
  "rdv",
  "analytics",
  "agents",
  "locations",
  "settings",
  "rbac",
];

/** Mettre à jour l'UI RBAC : labels et descriptions par module. */
export const MODULE_LABELS: Record<ModuleId, { label: string; description: string }> = {
  dashboard: { label: "Aperçu", description: "Tableau de bord de synthèse de l'institution" },
  queue: { label: "Files d'attente", description: "Gestion des flux de visiteurs et guichets" },
  slots: { label: "Créneaux", description: "Créneaux horaires et disponibilités par service" },
  bookings: { label: "Réservations", description: "Réservations de créneaux par les clients" },
  rdv: { label: "Statistiques RDV", description: "Statistiques et taux de complétion des rendez-vous" },
  analytics: { label: "Statistiques", description: "Analyses et indicateurs de performance" },
  agents: { label: "Agents", description: "Gestion des agents et de leurs rôles" },
  locations: { label: "Agences", description: "Agences, guichets et configurations" },
  settings: { label: "Paramètres", description: "Paramètres généraux de l'institution" },
  rbac: { label: "Contrôle d'accès", description: "Modules et permissions des utilisateurs" },
};
