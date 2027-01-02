import type { UserRole } from '@/types/tonde';

export type AgentRole = 'agent' | 'supervisor' | 'admin_agency';
export type AgentStatus = 'online' | 'pause' | 'offline' | 'disabled';
export type PermissionKey =
  | 'can_call' | 'can_transfer' | 'can_pause' | 'can_noshow' | 'can_reports' | 'can_settings';
export type AgentPermissions = Record<PermissionKey, boolean>;

export interface AgentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AgentRole;
  branchId: string;
  services: string[];
  guichet: string | null;
  status: AgentStatus;
  isActive: boolean;
  hiredAt: string;
  shiftHours: string;
  ticketsToday: number;
  tmtSeconds: number;
  satisfaction: number;
  permissions: AgentPermissions;
}

export const ROLE_META: Record<AgentRole, { label: string; color: string }> = {
  agent: { label: 'Agent', color: '#475569' },
  supervisor: { label: 'Superviseur', color: '#6C47FF' },
  admin_agency: { label: 'Admin agence', color: '#0369A1' },
};

export const STATUS_META: Record<AgentStatus, { label: string; dot: string; text: string }> = {
  online: { label: 'En ligne', dot: '#10B981', text: '#047857' },
  pause: { label: 'En pause', dot: '#D97706', text: '#92400E' },
  offline: { label: 'Hors ligne', dot: '#64708A', text: '#475569' },
  disabled: { label: 'Désactivé', dot: '#F43F5E', text: '#BE123C' },
};

export function effectiveStatus(a: Pick<AgentRecord, 'status' | 'isActive'>): AgentStatus {
  return a.isActive ? a.status : 'disabled';
}

export const PERMISSION_DEFS: { key: PermissionKey; label: string; description: string }[] = [
  { key: 'can_call', label: 'Appeler un ticket', description: 'Peut appeler le prochain ticket en file' },
  { key: 'can_transfer', label: 'Transférer', description: 'Peut transférer un ticket vers un autre guichet' },
  { key: 'can_pause', label: 'Mettre en pause', description: 'Peut suspendre temporairement son guichet' },
  { key: 'can_noshow', label: 'Marquer absent', description: 'Peut marquer un client absent après appel' },
  { key: 'can_reports', label: 'Voir les rapports', description: 'Accès aux statistiques et exports d’activité' },
  { key: 'can_settings', label: 'Modifier les paramètres', description: 'Peut modifier la configuration du guichet' },
];

export const ROLE_DESCRIPTIONS: Record<AgentRole, string> = {
  agent: 'Accès guichet — traitement des tickets assignés à sa file.',
  supervisor: 'Supervision de l’équipe et suivi des indicateurs de l’agence.',
  admin_agency: 'Administration complète d’une agence et de ses guichets.',
};

export interface AgentPermissionsMatrix {
  canInvite: boolean;
  canEdit: boolean;
  canEditPermissions: boolean;
  canDeactivate: boolean;
  lockAgency: boolean;
}

export function getAgentPermissions(role: UserRole): AgentPermissionsMatrix {
  const isAdminOrg = role === 'SUPER_ADMIN' || role === 'ADMIN_ORG';
  const canInvite = isAdminOrg || role === 'ADMIN_AGENCE';
  const canEdit = canInvite || role === 'SUPERVISEUR';
  return {
    canInvite,
    canEdit,
    canEditPermissions: canEdit && role !== 'SUPERVISEUR',
    canDeactivate: isAdminOrg,
    lockAgency: role === 'ADMIN_AGENCE',
  };
}

export type AgentColumnKey = 'email' | 'services';
export type AgentSortKey = 'default' | 'name' | 'tickets' | 'tmt' | 'satisfaction';
export type AgentSortDir = 'asc' | 'desc';

export interface AgentFilters {
  view: string;
  search: string;
  agencies: string[];
  roles: AgentRole[];
  services: string[];
}

export type SavedAgentView =
  | { id: string; label: string; kind: 'preset'; preset: 'no-guichet' | 'high-tmt' }
  | { id: string; label: string; kind: 'custom'; snapshot: Omit<AgentFilters, 'view'> };
