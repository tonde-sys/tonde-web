import type { Branch, UserRole } from '@/types/tonde';

export type BranchStatus = Branch['status'];
export type LocationView = 'all' | BranchStatus;
export type LocationSortKey = 'name' | 'waiting' | 'awt' | 'counters';

export const BRANCH_STATUS_META: Record<BranchStatus, { label: string; dot: string; text: string }> = {
  active: { label: 'Active', dot: '#10B981', text: '#047857' },
  maintenance: { label: 'Maintenance', dot: '#D97706', text: '#92400E' },
  closed: { label: 'Fermée', dot: '#F43F5E', text: '#BE123C' },
};

export interface LocationPermissions {
  canCreate: boolean;
  canEdit: boolean;
  canChangeStatus: boolean;
  lockAgency: boolean;
}

export function getLocationPermissions(role: UserRole): LocationPermissions {
  return {
    canCreate: role === 'SUPER_ADMIN' || role === 'ADMIN_ORG',
    canEdit: role === 'SUPER_ADMIN' || role === 'ADMIN_ORG' || role === 'ADMIN_AGENCE',
    canChangeStatus: role === 'SUPER_ADMIN' || role === 'ADMIN_ORG' || role === 'ADMIN_AGENCE',
    lockAgency: role === 'ADMIN_AGENCE',
  };
}

export interface LocationFilters {
  search: string;
  view: LocationView;
  cities: string[];
  statuses: BranchStatus[];
}

export const DEFAULT_LOCATION_FILTERS: LocationFilters = {
  search: '',
  view: 'all',
  cities: [],
  statuses: [],
};

export interface SavedLocationView {
  id: string;
  label: string;
  preset?: 'sla' | 'busy';
  snapshot?: { search: string; cities: string[]; statuses: BranchStatus[] };
}
