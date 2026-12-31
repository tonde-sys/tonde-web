import {
  BarChart3, Bookmark, CalendarClock, LayoutDashboard, ListOrdered, MapPin,
  Megaphone, Settings, Shield, Users, type LucideIcon,
} from 'lucide-react';
import type { Language, UserRole } from '@/types/tonde';
import type { ModuleId } from '@/lib/modules';

export type NavLabels = Record<Language, string>;

export interface AdminNavItem {
  to: string;
  module: ModuleId;
  icon: LucideIcon;
  labels: NavLabels;
}

export interface NavGroup {
  key: string;
  title: NavLabels;
  items: AdminNavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    key: 'pilotage',
    title: { FR: 'Pilotage', EN: 'Operations', RN: 'Ibikorwa', SW: 'Uendeshaji' },
    items: [
      { to: '/dashboard', module: 'dashboard', icon: LayoutDashboard, labels: { FR: 'Aperçu', EN: 'Overview', RN: 'Incamake', SW: 'Muhtasari' } },
      { to: '/queue', module: 'queue', icon: ListOrdered, labels: { FR: "Files d'attente", EN: 'Queues', RN: 'Imirongo', SW: 'Foleni' } },
      { to: '/bookings', module: 'bookings', icon: Bookmark, labels: { FR: 'Réservations', EN: 'Bookings', RN: 'Ibisabwe', SW: 'Bukori' } },
      { to: '/slots', module: 'slots', icon: CalendarClock, labels: { FR: 'Créneaux', EN: 'Slots', RN: 'Ibihe', SW: 'Nafasi' } },
      { to: '/broadcast', module: 'queue', icon: Megaphone, labels: { FR: 'Message salle', EN: 'Room message', RN: 'Ubutumwa', SW: 'Ujumbe' } },
    ],
  },
  {
    key: 'organisation',
    title: { FR: 'Organisation', EN: 'Organization', RN: 'Inzego', SW: 'Muundo' },
    items: [
      { to: '/locations', module: 'locations', icon: MapPin, labels: { FR: 'Agences', EN: 'Locations', RN: 'Amashami', SW: 'Matawi' } },
      { to: '/agents', module: 'agents', icon: Users, labels: { FR: 'Agents', EN: 'Agents', RN: 'Abakozi', SW: 'Mawakala' } },
    ],
  },
  {
    key: 'analyse',
    title: { FR: 'Analyse & Système', EN: 'Insights & System', RN: 'Imibare', SW: 'Takwimu' },
    items: [
      { to: '/analytics', module: 'analytics', icon: BarChart3, labels: { FR: 'Statistiques', EN: 'Analytics', RN: 'Imibare', SW: 'Takwimu' } },
      { to: '/rbac', module: 'rbac', icon: Shield, labels: { FR: "Contrôle d'accès", EN: 'Access control', RN: 'Ubumenyi', SW: 'Udhibiti' } },
      { to: '/settings', module: 'settings', icon: Settings, labels: { FR: 'Paramètres', EN: 'Settings', RN: 'Igenamiterere', SW: 'Mipangilio' } },
    ],
  },
];

export const ALL_NAV_ITEMS: AdminNavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const ROLE_DISPLAY_LABELS: Record<UserRole, NavLabels> = {
  SUPER_ADMIN: { FR: 'Super administrateur', EN: 'Super admin', RN: 'Admin mukuru', SW: 'Msimamizi mkuu' },
  ADMIN_ORG: { FR: 'Admin institution', EN: 'Org admin', RN: 'Admin ishira', SW: 'Admin taasisi' },
  ADMIN_AGENCE: { FR: 'Admin agence', EN: 'Branch admin', RN: 'Admin ishami', SW: 'Admin tawi' },
  SUPERVISEUR: { FR: 'Superviseur', EN: 'Supervisor', RN: 'Umukoresha', SW: 'Msimamizi' },
  AGENT: { FR: 'Agent', EN: 'Agent', RN: 'Umukozi', SW: 'Mhudumu' },
  CLIENT: { FR: 'Client', EN: 'Client', RN: 'Umukiriya', SW: 'Mteja' },
};

export const LOGOUT_LABEL: NavLabels = { FR: 'Déconnexion', EN: 'Sign out', RN: 'Gusohoka', SW: 'Toka' };
export const SEARCH_PLACEHOLDER: NavLabels = {
  FR: 'Rechercher…', EN: 'Search…', RN: 'Shakisha…', SW: 'Tafuta…',
};
