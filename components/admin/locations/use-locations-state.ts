'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Branch, BranchSchedule } from '@/types/tonde';
import type { BranchStatus, LocationFilters, LocationSortKey, LocationView, SavedLocationView } from './locations-types';
import { DEFAULT_LOCATION_FILTERS } from './locations-types';
import {
  exportBranchesCsv, filterAndSortBranches, formValuesToBranchPatch,
  hasActiveLocationFilters, type BranchFormValues,
} from './locations-utils';

export function useLocationsState(params: {
  branches: Branch[];
  activeBranchId: string;
  lockAgency: boolean;
  canEdit: boolean;
  maxWaitMinutes: number;
  setActiveBranchId: (id: string) => void;
  addBranch: (b: Omit<Branch, 'id' | 'waitingTickets' | 'avgWaitMinutes' | 'avgHandleMinutes' | 'noShowRate' | 'satisfaction'>) => void;
  updateBranch: (id: string, patch: Partial<Branch>) => void;
}) {
  const {
    branches, activeBranchId, lockAgency, maxWaitMinutes,
    setActiveBranchId, addBranch, updateBranch,
  } = params;

  const [filters, setFilters] = useState<LocationFilters>(DEFAULT_LOCATION_FILTERS);
  const [sortKey, setSortKey] = useState<LocationSortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [mode, setMode] = useState<'table' | 'map'>('table');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerEdit, setDrawerEdit] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [fitNonce, setFitNonce] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [savedViews, setSavedViews] = useState<SavedLocationView[]>([]);
  const [activeView, setActiveView] = useState<SavedLocationView | null>(null);
  const [scheduleTargets, setScheduleTargets] = useState<Branch[] | null>(null);
  const [closeTargets, setCloseTargets] = useState<Branch[] | null>(null);

  const scopedBranches = useMemo(
    () => (lockAgency ? branches.filter((b) => b.id === activeBranchId) : branches),
    [branches, lockAgency, activeBranchId],
  );

  const counts = useMemo(() => ({
    all: scopedBranches.length,
    active: scopedBranches.filter((b) => b.status === 'active').length,
    maintenance: scopedBranches.filter((b) => b.status === 'maintenance').length,
    closed: scopedBranches.filter((b) => b.status === 'closed').length,
  }), [scopedBranches]);

  const filtered = useMemo(
    () => filterAndSortBranches(
      scopedBranches, filters, sortKey, sortDir, undefined,
      activeView?.preset, maxWaitMinutes,
    ),
    [scopedBranches, filters, sortKey, sortDir, activeView, maxWaitMinutes],
  );

  const selectedRows = useMemo(
    () => scopedBranches.filter((b) => selectedIds.includes(b.id)),
    [scopedBranches, selectedIds],
  );
  const selectedBranch = selectedId ? branches.find((b) => b.id === selectedId) ?? null : null;
  const previewBranch = previewId ? filtered.find((b) => b.id === previewId) ?? null : null;
  const cityOptions = useMemo(
    () => Array.from(new Set(scopedBranches.map((b) => b.city))).sort((a, b) => a.localeCompare(b, 'fr')),
    [scopedBranches],
  );

  const updateFilters = (patch: Partial<LocationFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const resetFilters = () => {
    setFilters(DEFAULT_LOCATION_FILTERS);
    setActiveView(null);
  };

  const openDrawer = (id: string, edit = false) => {
    setPreviewId(null);
    setDrawerEdit(edit);
    setSelectedId(id);
  };

  const handleSort = (key: LocationSortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const applyStatus = (ids: string[], status: BranchStatus) => {
    ids.forEach((id) => updateBranch(id, { status }));
    const label = status === 'active' ? 'réactivée(s)' : status === 'maintenance' ? 'passée(s) en maintenance' : 'fermée(s) temporairement';
    toast.success(`${ids.length} agence(s) ${label} (session démo)`);
  };

  const requestStatus = (ids: string[], status: BranchStatus) => {
    if (status === 'closed') {
      setCloseTargets(branches.filter((b) => ids.includes(b.id)));
      return;
    }
    applyStatus(ids, status);
  };

  const pilotBranch = (id: string) => {
    setActiveBranchId(id);
    toast.success('Agence de pilotage mise à jour dans le store local (session démo)');
  };

  const handleCreate = (values: BranchFormValues) => {
    const patch = formValuesToBranchPatch(values);
    addBranch({
      ...patch,
      status: 'active',
      activeCounters: Math.max(1, patch.countersCount - 1),
    });
    resetFilters();
    toast.success(`Agence ${patch.code} ajoutée au store local (session démo, non persistée)`);
  };

  const handleSave = (id: string, values: BranchFormValues) => {
    const current = branches.find((b) => b.id === id);
    const patch = formValuesToBranchPatch(values, current?.schedule.sunday ?? 'Fermé');
    updateBranch(id, {
      ...patch,
      activeCounters: Math.min(current?.activeCounters ?? patch.countersCount, patch.countersCount),
    });
    toast.success('Agence mise à jour dans le store local (session démo)');
  };

  const handleScheduleConfirm = (schedule: BranchSchedule) => {
    const ids = (scheduleTargets ?? []).map((b) => b.id);
    ids.forEach((id) => updateBranch(id, { schedule }));
    toast.success(`Horaires mis à jour pour ${ids.length} agence(s) (session démo)`);
    setScheduleTargets(null);
  };

  return {
    filters, updateFilters, resetFilters, sortKey, sortDir, mode, setMode,
    selectedIds, setSelectedIds, selectedId, drawerEdit, previewBranch, previewId, fitNonce, setFitNonce,
    createOpen, setCreateOpen, viewsOpen, setViewsOpen, savedViews, setSavedViews,
    activeView, setActiveView, scheduleTargets, setScheduleTargets, closeTargets, setCloseTargets,
    scopedBranches, filtered, counts, selectedRows, selectedBranch, cityOptions,
    openDrawer, closeDrawer: () => setSelectedId(null), setPreviewId,
    handleSort, requestStatus, pilotBranch, handleCreate, handleSave, handleScheduleConfirm,
    applyStatus, hasActiveFilters: hasActiveLocationFilters(filters) || activeView !== null,
  };
}
