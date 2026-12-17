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
  | "settings";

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
];
