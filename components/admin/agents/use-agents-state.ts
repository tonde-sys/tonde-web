'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Branch } from '@/types/tonde';
import { buildInitialAgents, defaultPermissionsForRole, getBranchShortLabel } from './agents-data';
import { DEFAULT_AGENT_FILTERS, filterAndSortAgents } from './agents-utils';
import type { ConfirmAgentConfig } from './agent-action-modals';
import type { NewAgentInput } from './invite-agent-modal';
import {
  effectiveStatus,
  type AgentColumnKey, type AgentFilters, type AgentPermissions, type AgentPermissionsMatrix,
  type AgentRecord, type AgentSortDir, type AgentSortKey, type SavedAgentView,
} from './agents-types';

function clearedPermissions(): AgentPermissions {
  return { can_call: false, can_transfer: false, can_pause: false, can_noshow: false, can_reports: false, can_settings: false };
}

export function useAgentsState(branches: Branch[], activeBranch: Branch, perms: AgentPermissionsMatrix, maxHandleMinutes: number) {
  const [agents, setAgents] = useState<AgentRecord[]>(() => buildInitialAgents(branches));
  const [filters, setFilters] = useState<AgentFilters>(DEFAULT_AGENT_FILTERS);
  const [savedViews, setSavedViews] = useState<SavedAgentView[]>([]);
  const [visibleCols, setVisibleCols] = useState<Record<AgentColumnKey, boolean>>({ email: false, services: false });
  const [sortKey, setSortKey] = useState<AgentSortKey>('default');
  const [sortDir, setSortDir] = useState<AgentSortDir>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerEdit, setDrawerEdit] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [reassignIds, setReassignIds] = useState<string[] | null>(null);
  const [confirmCfg, setConfirmCfg] = useState<ConfirmAgentConfig | null>(null);

  const scopedAgents = useMemo(
    () => (perms.lockAgency ? agents.filter((a) => a.branchId === activeBranch.id) : agents),
    [agents, perms.lockAgency, activeBranch.id],
  );
  const filtered = useMemo(
    () => filterAndSortAgents(scopedAgents, filters, savedViews, maxHandleMinutes * 60, sortKey, sortDir, perms.lockAgency ? activeBranch.id : null),
    [scopedAgents, filters, savedViews, maxHandleMinutes, sortKey, sortDir, perms.lockAgency, activeBranch.id],
  );

  const updateFilters = (patch: Partial<AgentFilters>) => {
    setFilters((f) => {
      const manual = ('search' in patch || 'agencies' in patch || 'roles' in patch || 'services' in patch) && f.view.startsWith('sv-');
      return { ...f, ...patch, ...(manual ? { view: 'all' } : {}) };
    });
  };
  const resetFilters = () => setFilters({ ...DEFAULT_AGENT_FILTERS, agencies: perms.lockAgency ? [activeBranch.id] : [] });
  const openDrawer = (id: string, edit = false) => { setSelectedId(id); setDrawerEdit(edit); };
  const updateAgents = (updater: (list: AgentRecord[]) => AgentRecord[]) => setAgents((prev) => updater(prev));

  const handleDeactivate = (ids: string[]) => {
    updateAgents((list) => list.map((a) => ids.includes(a.id)
      ? { ...a, isActive: false, status: 'disabled', guichet: null, permissions: clearedPermissions() } : a));
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    toast.success(`${ids.length > 1 ? `${ids.length} comptes désactivés` : 'Compte désactivé'} (session démo, non persisté)`);
  };
  const handleReactivate = (ids: string[]) => {
    updateAgents((list) => list.map((a) => ids.includes(a.id) ? { ...a, isActive: true, status: 'offline' } : a));
    setSelectedIds([]);
    toast.success('Compte réactivé en statut Hors ligne (session démo)');
  };
  const handleToggleActive = (id: string) => {
    const target = agents.find((a) => a.id === id);
    if (!target) return;
    if (target.isActive) setConfirmCfg({ kind: 'deactivate', ids: [id], names: [target.name] });
    else handleReactivate([id]);
  };
  const openPinReset = (id: string) => {
    const target = agents.find((a) => a.id === id);
    if (target) setConfirmCfg({ kind: 'pin', ids: [id], names: [target.name] });
  };
  const handleReassignConfirm = (branchId: string, guichet: string | null) => {
    const ids = reassignIds ?? [];
    const targetBranch = branches.find((b) => b.id === branchId);
    updateAgents((list) => list.map((a) => ids.includes(a.id)
      ? { ...a, branchId, guichet, shiftHours: targetBranch?.schedule.weekdays ?? a.shiftHours, status: a.branchId !== branchId && a.isActive ? 'offline' : a.status }
      : a));
    setSelectedIds([]);
    toast.success(`${ids.length} agent${ids.length > 1 ? 's' : ''} réaffecté${ids.length > 1 ? 's' : ''} (session démo)`);
  };
  const handleCreate = (input: NewAgentInput) => {
    const maxNum = agents.reduce((m, a) => Math.max(m, Number(a.id.replace(/\D/g, '')) || 0), 100);
    const num = maxNum + 1;
    const branch = branches.find((b) => b.id === input.branchId);
    const created: AgentRecord = {
      ...input, id: `EMP-${num}`,
      phone: `+257 79 60 ${String(Math.floor(num / 10)).slice(-2)} ${String(num % 100).padStart(2, '0')}`,
      status: 'offline', isActive: true, ticketsToday: 0, tmtSeconds: 0, satisfaction: 0,
      hiredAt: new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date()),
      shiftHours: branch?.schedule.weekdays ?? '07:30 – 17:30',
      permissions: defaultPermissionsForRole(input.role),
    };
    updateAgents((list) => [created, ...list]);
    setFilters({ ...DEFAULT_AGENT_FILTERS });
    setSortKey('default');
    toast.success(`${created.name} ajouté(e) à la session démo (${created.id}, non enregistré sur le serveur)`);
  };

  const statusCounts = scopedAgents.reduce(
    (acc, a) => { acc[effectiveStatus(a)] += 1; return acc; },
    { online: 0, pause: 0, offline: 0, disabled: 0 } as Record<ReturnType<typeof effectiveStatus>, number>,
  );
  const selectedAgent = agents.find((a) => a.id === selectedId) ?? null;
  const reassignFirst = reassignIds?.length ? agents.find((a) => a.id === reassignIds[0]) : undefined;
  const filterBranch = !perms.lockAgency && filters.agencies.length === 1 ? branches.find((b) => b.id === filters.agencies[0]) : undefined;
  const scopeSub = filterBranch ? `Agence ${getBranchShortLabel(filterBranch)}` : perms.lockAgency ? `Périmètre ${getBranchShortLabel(activeBranch)}` : 'tous périmètres';
  const bulkSelectedRows = agents.filter((a) => selectedIds.includes(a.id));

  return {
    agents, filters, savedViews, visibleCols, sortKey, sortDir, selectedIds, drawerEdit,
    scopedAgents, filtered, statusCounts, scopeSub, perms, selectedAgent, reassignFirst,
    bulkSelectedRows, inviteOpen, viewsOpen, reassignIds, confirmCfg,
    setInviteOpen, setViewsOpen, setReassignIds, setConfirmCfg, setSelectedIds, setSelectedId, setDrawerEdit,
    updateFilters, resetFilters, openDrawer, updateAgents, setSavedViews, setFilters, setSortKey, setSortDir, setVisibleCols,
    handleDeactivate, handleReactivate, handleToggleActive, openPinReset, handleReassignConfirm, handleCreate,
  };
}
