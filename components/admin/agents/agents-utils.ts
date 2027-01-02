import { format } from 'date-fns';
import type { Branch } from '@/types/tonde';
import { formatDurationFr } from '../queue/queue-utils';
import { ROLE_META, STATUS_META, effectiveStatus, type AgentFilters, type AgentRecord, type AgentSortDir, type AgentSortKey, type SavedAgentView } from './agents-types';
import { getBranchShortLabel } from './agents-data';

export const DEFAULT_AGENT_FILTERS: AgentFilters = {
  view: 'all', search: '', agencies: [], roles: [], services: [],
};

export function hasActiveAgentFilters(filters: AgentFilters, lockAgency: boolean): boolean {
  return (
    filters.view !== 'all' ||
    filters.search.trim() !== '' ||
    (!lockAgency && filters.agencies.length > 0) ||
    filters.roles.length > 0 ||
    filters.services.length > 0
  );
}

export function matchesAgentView(
  agent: AgentRecord,
  view: string,
  maxHandleSeconds: number,
): boolean {
  const status = effectiveStatus(agent);
  if (view === 'all') return true;
  if (view === 'online' || view === 'pause' || view === 'offline' || view === 'disabled') return status === view;
  if (view === 'preset:no-guichet') return agent.isActive && agent.guichet === null;
  if (view === 'preset:high-tmt') return agent.tmtSeconds > maxHandleSeconds;
  return true;
}

export function filterAndSortAgents(
  agents: AgentRecord[],
  filters: AgentFilters,
  savedViews: SavedAgentView[],
  maxHandleSeconds: number,
  sortKey: AgentSortKey,
  sortDir: AgentSortDir,
  lockAgencyBranchId: string | null,
): AgentRecord[] {
  const customView = savedViews.find((v) => v.id === filters.view && v.kind === 'custom');
  const snapshot = customView?.kind === 'custom' ? customView.snapshot : null;
  const q = (snapshot ? snapshot.search : filters.search).trim().toLowerCase();
  const effAgencies = lockAgencyBranchId
    ? [lockAgencyBranchId]
    : (snapshot ? snapshot.agencies : filters.agencies);
  const effRoles = snapshot ? snapshot.roles : filters.roles;
  const effServices = snapshot ? snapshot.services : filters.services;

  const rows = agents.filter((a) => {
    if (!snapshot && !matchesAgentView(a, filters.view, maxHandleSeconds)) return false;
    if (effAgencies.length > 0 && !effAgencies.includes(a.branchId)) return false;
    if (effRoles.length > 0 && !effRoles.includes(a.role)) return false;
    if (effServices.length > 0 && !effServices.some((s) => a.services.includes(s))) return false;
    if (q && !`${a.name} ${a.id} ${a.email}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (sortKey === 'default') {
    return rows.sort((a, b) => Number(b.isActive) - Number(a.isActive));
  }
  const dir = sortDir === 'asc' ? 1 : -1;
  return rows.sort((a, b) => {
    if (sortKey === 'name') return dir * a.name.localeCompare(b.name, 'fr');
    if (sortKey === 'tickets') return dir * (a.ticketsToday - b.ticketsToday);
    if (sortKey === 'tmt') return dir * (a.tmtSeconds - b.tmtSeconds);
    return dir * (a.satisfaction - b.satisfaction);
  });
}

export function exportAgentsCsv(agents: AgentRecord[], branches: Branch[], now: number): void {
  const headers = ['Matricule', 'Nom complet', 'Email', 'Rôle', 'Agence', 'Code agence', 'Guichet', 'Statut', 'Services', 'Tickets traités', 'TMT (s)', 'Satisfaction'];
  const lines = agents.map((a) => {
    const branch = branches.find((b) => b.id === a.branchId);
    const status = STATUS_META[effectiveStatus(a)].label;
    return [
      a.id, a.name, a.email, ROLE_META[a.role].label,
      branch ? getBranchShortLabel(branch) : a.branchId, branch?.code ?? '—',
      a.guichet ?? '—', status, a.services.join(' / '),
      String(a.ticketsToday), String(a.tmtSeconds),
      a.satisfaction > 0 ? a.satisfaction.toFixed(1).replace('.', ',') : '—',
    ];
  });
  const csv = [headers, ...lines]
    .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';'))
    .join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tonde-agents-${format(new Date(now), 'HH-mm')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatAgentTmt(tmtSeconds: number): string {
  return tmtSeconds > 0 ? formatDurationFr(tmtSeconds * 1000) : '—';
}
