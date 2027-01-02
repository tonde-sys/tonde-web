'use client';

import { Suspense, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { MODULE_REGISTRY } from '@/lib/modules';
import { useTondeStore } from '@/store/tonde-store';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { getLocationPermissions, type LocationView, type SavedLocationView } from '@/components/admin/locations/locations-types';
import { exportBranchesCsv } from '@/components/admin/locations/locations-utils';
import { useLocationsState } from '@/components/admin/locations/use-locations-state';
import { LocationsHeader } from '@/components/admin/locations/locations-header';
import { LocationsKpiStrip } from '@/components/admin/locations/locations-kpis';
import { LocationsToolbar } from '@/components/admin/locations/locations-toolbar';
import { LocationsTable } from '@/components/admin/locations/locations-table';
import { LocationsBulkBar } from '@/components/admin/locations/locations-bulk-bar';
import { LocationMapPanel } from '@/components/admin/locations/location-map-panel';
import { BranchDrawer } from '@/components/admin/locations/branch-drawer';
import { BranchFormModal } from '@/components/admin/locations/branch-form-modal';
import { BranchScheduleModal } from '@/components/admin/locations/branch-schedule-modal';
import { LocationConfirmModal } from '@/components/admin/locations/location-confirm-modal';
import { LocationsViewsModal } from '@/components/admin/locations/locations-views-modal';
import { LocationsPageSkeleton } from '@/components/admin/locations/locations-skeleton';

function LocationsPageContent() {
  const router = useRouter();
  const {
    branches, activeBranch, setActiveBranchId, addBranch, updateBranch,
    role, sla, enabledModules,
  } = useTondeStore();

  const perms = useMemo(() => getLocationPermissions(role), [role]);
  const moduleAllowed = enabledModules.includes('locations') && MODULE_REGISTRY.locations.roles.includes(role);

  const s = useLocationsState({
    branches, activeBranchId: activeBranch.id, lockAgency: perms.lockAgency,
    canEdit: perms.canEdit, maxWaitMinutes: sla.maxWaitMinutes,
    setActiveBranchId, addBranch, updateBranch,
  });
  if (!moduleAllowed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white p-6">
        <div className="w-full max-w-md rounded-[4px] border border-[#E5E8EF] bg-white p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#64708A]">
            <ShieldAlert size={20} />
          </span>
          <h1 className="mt-4 text-[18px] font-semibold text-brand-soil">Accès restreint</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64708A]">
            {!enabledModules.includes('locations')
              ? 'Le module Agences est désactivé pour cette institution.'
              : 'Votre rôle actuel ne donne pas accès au référentiel des agences.'}
          </p>
          <AdminButton variant="primary" className="mt-5" onClick={() => router.push('/dashboard')}>Ouvrir Aperçu</AdminButton>
        </div>
      </div>
    );
  }

  const selectSavedView = (view: SavedLocationView) => {
    s.setActiveView(view);
    if (view.snapshot) s.updateFilters({ ...view.snapshot, view: 'all' });
    else s.updateFilters({ search: '', cities: [], statuses: [], view: 'all' });
    s.setViewsOpen(false);
  };

  return (
    <div className="bg-white px-4 py-6 sm:px-6 lg:px-7">
      <LocationsHeader
        scopeLabel={perms.lockAgency ? `Périmètre limité à ${activeBranch.code}` : `${s.scopedBranches.length} établissements dans le référentiel`}
        canCreate={perms.canCreate}
        onExport={() => { exportBranchesCsv(s.filtered); toast.success(`${s.filtered.length} agence(s) exportée(s) en CSV`); }}
        onCreate={() => s.setCreateOpen(true)}
      />

      <div className="mt-6">
        <LocationsKpiStrip branches={s.scopedBranches} scopeSub={perms.lockAgency ? activeBranch.city : `${new Set(s.scopedBranches.map((b) => b.city)).size} villes`} />
      </div>

      <div className="mt-5">
        <LocationsToolbar
          tabsValue={s.activeView ? s.activeView.id : s.filters.view}
          onTabsChange={(v) => { s.setActiveView(null); s.updateFilters({ view: v as LocationView }); }}
          counts={s.counts}
          filters={s.filters}
          onChangeFilters={(patch) => { s.setActiveView(null); s.updateFilters(patch); }}
          onResetFilters={s.resetFilters}
          cityOptions={s.cityOptions}
          onOpenViewsModal={() => s.setViewsOpen(true)}
          mode={s.mode}
          onModeChange={(m) => { s.setMode(m); if (m === 'map') s.setFitNonce((n) => n + 1); }}
          showReset={s.hasActiveFilters}
        />
      </div>

      <div className="mt-4">
        {s.mode === 'table' ? (
          <>
            <LocationsTable
              branches={s.filtered}
              totalInScope={s.scopedBranches.length}
              canEdit={perms.canEdit}
              canChangeStatus={perms.canChangeStatus}
              selectedIds={s.selectedIds}
              activeBranchId={activeBranch.id}
              maxWaitMinutes={sla.maxWaitMinutes}
              sortKey={s.sortKey}
              sortDir={s.sortDir}
              hasFilters={s.hasActiveFilters}
              onToggleSelect={(id) => s.setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
              onToggleAll={() => {
                const ids = s.filtered.map((b) => b.id);
                const allIn = ids.every((id) => s.selectedIds.includes(id));
                s.setSelectedIds(allIn ? s.selectedIds.filter((id) => !ids.includes(id)) : Array.from(new Set([...s.selectedIds, ...ids])));
              }} onSort={s.handleSort}
              onResetFilters={s.resetFilters}
              onOpen={s.openDrawer}
              onPilot={s.pilotBranch}
              onStatus={(id, st) => s.requestStatus([id], st)}
            />
            <LocationsBulkBar
              selectedCount={s.selectedIds.length}
              canEdit={perms.canEdit}
              onClear={() => s.setSelectedIds([])}
              onSchedule={() => s.setScheduleTargets(s.selectedRows)}
              onExport={() => { exportBranchesCsv(s.selectedRows); toast.success(`${s.selectedRows.length} agence(s) exportée(s) en CSV`); }}
              onStatus={(st) => {
                const ids = [...s.selectedIds];
                s.setSelectedIds([]); s.requestStatus(ids, st);
              }}
            />
          </>
        ) : (
          <LocationMapPanel
            branches={s.filtered} previewBranch={s.previewBranch} pilotBranchId={activeBranch.id} fitNonce={s.fitNonce}
            onSelectMarker={(id) => s.setPreviewId(id)}
            onClosePreview={() => s.setPreviewId(null)}
            onOpenDrawer={(id) => s.openDrawer(id)}
            onPilot={s.pilotBranch}
          />
        )}
      </div>

      <BranchDrawer
        branch={s.selectedBranch}
        canEdit={perms.canEdit}
        canChangeStatus={perms.canChangeStatus}
        activeBranchId={activeBranch.id}
        initialEditing={s.drawerEdit}
        onClose={s.closeDrawer}
        onSave={s.handleSave}
        onOpenSchedule={(b) => s.setScheduleTargets([b])}
        onStatus={(id, st) => s.requestStatus([id], st)}
        onPilot={s.pilotBranch} />
      <BranchFormModal
        open={s.createOpen} onOpenChange={s.setCreateOpen} initial={null} existingBranches={branches}
        onCreate={s.handleCreate} onSave={s.handleSave}
      />
      <BranchScheduleModal
        open={s.scheduleTargets !== null} onOpenChange={(open) => { if (!open) s.setScheduleTargets(null); }}
        targets={s.scheduleTargets ?? []} onConfirm={s.handleScheduleConfirm}
      />
      <LocationConfirmModal
        open={s.closeTargets !== null} onOpenChange={(open) => { if (!open) s.setCloseTargets(null); }}
        names={(s.closeTargets ?? []).map((b) => b.code)}
        onConfirm={() => {
          const ids = (s.closeTargets ?? []).map((b) => b.id);
          if (ids.length) s.applyStatus(ids, 'closed');
          s.setCloseTargets(null);
        }}
      />
      <LocationsViewsModal
        open={s.viewsOpen} onOpenChange={s.setViewsOpen}
        savedViews={s.savedViews} activeViewId={s.activeView?.id ?? null} filters={s.filters}
        onSelectView={selectSavedView}
        onAddPreset={(preset, label) => {
          const id = `preset-${preset}`;
          const view: SavedLocationView = s.savedViews.find((v) => v.id === id) ?? { id, label, preset };
          s.setSavedViews((list) => (list.some((v) => v.id === id) ? list : [...list, view]));
          selectSavedView(view);
        }}
        onSaveCurrent={(label) => {
          const view: SavedLocationView = { id: `sv-${s.savedViews.length + 1}`, label, snapshot: { search: s.filters.search, cities: s.filters.cities, statuses: s.filters.statuses } };
          s.setSavedViews((list) => [...list, view]);
          s.setActiveView(view); s.setViewsOpen(false);
          toast.success('Vue enregistrée localement');
        }}
        onRemove={(id) => {
          s.setSavedViews((list) => list.filter((v) => v.id !== id));
          if (s.activeView?.id === id) s.setActiveView(null);
        }}
      />
    </div>
  );
}

export default function LocationsPage() {
  return <Suspense fallback={<LocationsPageSkeleton />}><LocationsPageContent /></Suspense>;
}
