import type { Branch } from '@/types/tonde';

/** Coordonnées GPS des agences du store par code d’agence (aucun import Leaflet ici → sûr côté SSR). */
export const BRANCH_COORDS: Record<string, [number, number]> = {
  'BUJ-001': [-3.3822, 29.3622],
  'BUJ-002': [-3.3701, 29.3594],
  'GIT-001': [-3.4264, 29.9308],
  'GOM-001': [-1.659, 29.22],
  'NGO-001': [-2.9075, 29.7945],
};

export const MAP_LEGEND_ITEMS: { color: string; label: string }[] = [
  { color: '#10B981', label: '< 10 min' },
  { color: '#D97706', label: '10 – 20 min' },
  { color: '#F43F5E', label: '> 20 min' },
  { color: '#64708A', label: 'Maintenance' },
];

export function getBranchMarkerColor(branch: Branch): string {
  if (branch.status === 'maintenance') return '#64708A';
  if (branch.avgWaitMinutes < 10) return '#10B981';
  if (branch.avgWaitMinutes <= 20) return '#D97706';
  return '#F43F5E';
}

export function getBranchShortName(branch: Branch): string {
  if (branch.code === 'BUJ-001') return 'Siège';
  return branch.city || branch.name;
}
