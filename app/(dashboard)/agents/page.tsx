'use client';

import { Suspense, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { MODULE_REGISTRY } from '@/lib/modules';
import { useTondeStore } from '@/store/tonde-store';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AgentDrawer } from '@/components/admin/agents/agent-drawer';
import { ReassignGuichetModal, ConfirmAgentModal } from '@/components/admin/agents/agent-action-modals';
import { InviteAgentModal } from '@/components/admin/agents/invite-agent-modal';
import { AgentsBulkBar } from '@/components/admin/agents/agents-bulk-bar';
import { AgentsHeader } from '@/components/admin/agents/agents-header';
import { AgentsKpiStrip } from '@/components/admin/agents/agents-kpis';
import { AgentsTable } from '@/components/admin/agents/agents-table';
import { AgentsToolbar } from '@/components/admin/agents/agents-toolbar';
import { AgentsViewsModal } from '@/components/admin/agents/agents-views-modal';
import { AgentsPageSkeleton } from '@/components/admin/agents/agents-skeleton';
import { exportAgentsCsv, hasActiveAgentFilters } from '@/components/admin/agents/agents-utils';
import { getAgentPermissions } from '@/components/admin/agents/agents-types';
import { useAgentsState } from '@/components/admin/agents/use-agents-state';

function AgentsPageContent() {
  const router = useRouter();
  const { branches, activeBranch, role, sla, enabledModules } = useTondeStore();
  const perms = useMemo(() => getAgentPermissions(role), [role]);
  const moduleAllowed = enabledModules.includes('agents') && MODULE_REGISTRY.agents.roles.includes(role);
  const s = useAgentsState(branches, activeBranch, perms, sla.maxHandleMinutes);

  if (!moduleAllowed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white p-6">
        <div className="w-full max-w-md rounded-[4px] border border-[#E5E8EF] bg-white p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#64708A]"><ShieldAlert size={20} /></span>
          <h1 className="mt-4 text-[18px] font-semibold text-brand-soil">Accès restreint</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64708A]">
            {!enabledModules.includes('agents')
              ? 'Le module Agents est désactivé pour cette institution.'
              : 'Votre rôle actuel ne donne pas accès à la gestion des agents.'}
          </p>
          <AdminButton variant="primary" className="mt-5" onClick={() => router.push('/dashboard')}>Ouvrir Aperçu</AdminButton>
        </div>
      </div>
    );
  }

  const serviceOptions = Array.from(new Set(branches.flatMap((b) => b.services))).sort((a, b) => a.localeCompare(b, 'fr'));
  const selectedAgentBranch = s.selectedAgent ? branches.find((b) => b.id === s.selectedAgent?.branchId) : undefined;
  const reassignBranch = s.reassignFirst ? branches.find((b) => b.id === s.reassignFirst?.branchId) : undefined;

  return (
    <div className="bg-white px-4 py-6 sm:px-6 lg:px-7">
      <AgentsHeader
        branchName={activeBranch.name} branchCode={activeBranch.code}
        scopeLabel={`${s.scopedAgents.length} agents · ${s.scopeSub === 'tous périmètres' ? 'tous périmètres' : s.scopeSub}`}
        canInvite={perms.canInvite}
        onExport={() => { exportAgentsCsv(s.filtered, branches, Date.now()); toast.success(`${s.filtered.length} agents exportés en CSV`); }}
        onInvite={() => s.setInviteOpen(true)}
      />

      <div className="mt-6"><AgentsKpiStrip agents={s.scopedAgents} maxHandleMinutes={sla.maxHandleMinutes} scopeSub={s.scopeSub} /></div>

      <div className="mt-5">
        <AgentsToolbar
          filters={s.filters} onChange={s.updateFilters} onResetFilters={s.resetFilters}
          counts={{ all: s.scopedAgents.length, ...s.statusCounts }}
          branches={branches} lockAgency={perms.lockAgency} serviceOptions={serviceOptions}
          savedViews={s.savedViews} onOpenViewsModal={() => s.setViewsOpen(true)}
          visibleCols={s.visibleCols}
          onToggleCol={(key) => s.setVisibleCols((c) => ({ ...c, [key]: !c[key] }))}
          onResetCols={() => s.setVisibleCols({ email: false, services: false })}
        />
      </div>

      <div className="mt-4">
        <AgentsTable
          agents={s.filtered} totalInScope={s.scopedAgents.length} branches={branches}
          maxHandleMinutes={sla.maxHandleMinutes} selectedIds={s.selectedIds} perms={perms}
          visibleCols={s.visibleCols} sortKey={s.sortKey} sortDir={s.sortDir}
          hasFilters={hasActiveAgentFilters(s.filters, perms.lockAgency)}
          onToggleSelect={(id) => s.setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
          onToggleAll={() => {
            const ids = s.filtered.map((a) => a.id);
            s.setSelectedIds(ids.every((id) => s.selectedIds.includes(id))
              ? s.selectedIds.filter((id) => !ids.includes(id))
              : Array.from(new Set([...s.selectedIds, ...ids])));
          }}
          onSort={(key) => {
            if (s.sortKey === key) s.setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
            else { s.setSortKey(key); s.setSortDir(key === 'name' ? 'asc' : 'desc'); }
          }}
          onResetFilters={s.resetFilters}
          onOpen={s.openDrawer}
          onReassign={(id) => s.setReassignIds([id])}
          onResetPin={s.openPinReset}
          onToggleActive={s.handleToggleActive}
        />

        <AgentsBulkBar
          selectedCount={s.selectedIds.length}
          canEdit={perms.canEdit} canDeactivate={perms.canDeactivate}
          hasDisabledSelected={s.bulkSelectedRows.some((a) => !a.isActive)}
          onClear={() => s.setSelectedIds([])}
          onReassign={() => s.setReassignIds([...s.selectedIds])}
          onExport={() => { exportAgentsCsv(s.bulkSelectedRows, branches, Date.now()); toast.success(`${s.bulkSelectedRows.length} agents exportés en CSV`); }}
          onPause={() => {
            const ids = [...s.selectedIds];
            s.updateAgents((list) => list.map((a) => ids.includes(a.id) && a.isActive ? { ...a, status: 'pause' } : a));
            s.setSelectedIds([]);
            toast.success('Agents sélectionnés mis en pause (session démo)');
          }}
          onReactivate={() => s.handleReactivate(s.selectedIds)}
          onDeactivate={() => s.setConfirmCfg({ kind: 'deactivate', ids: [...s.selectedIds], names: s.bulkSelectedRows.map((a) => a.name) })}
        />
      </div>

      <AgentDrawer
        agent={s.selectedAgent} branch={selectedAgentBranch} perms={perms} initialEditing={s.drawerEdit}
        onClose={() => s.setSelectedId(null)}
        onUpdate={(updated) => s.updateAgents((list) => list.map((a) => a.id === updated.id ? updated : a))}
        onReassign={(id) => s.setReassignIds([id])}
        onResetPin={s.openPinReset}
        onToggleActive={s.handleToggleActive}
      />
      <InviteAgentModal
        open={s.inviteOpen} onOpenChange={s.setInviteOpen} branches={branches}
        initialBranchId={activeBranch.id} lockBranch={perms.lockAgency}
        existingAgents={s.agents} onCreate={s.handleCreate}
      />
      <AgentsViewsModal
        open={s.viewsOpen} onOpenChange={s.setViewsOpen} savedViews={s.savedViews}
        onAddPreset={(preset, label, id) => {
          s.setSavedViews((v) => v.some((x) => x.id === id) ? v : [...v, { id, label, kind: 'preset', preset }]);
          s.setFilters((f) => ({ ...f, view: id }));
        }}
        onSaveCurrent={(label) => {
          const id = `sv-${s.savedViews.length + 1}-${s.agents.length}`;
          s.setSavedViews((v) => [...v, {
            id, label, kind: 'custom',
            snapshot: { search: s.filters.search, agencies: s.filters.agencies, roles: s.filters.roles, services: s.filters.services },
          }]);
          s.setFilters((f) => ({ ...f, view: id }));
        }}
        onRemove={(id) => {
          s.setSavedViews((v) => v.filter((x) => x.id !== id));
          if (s.filters.view === id) s.updateFilters({ view: 'all' });
        }}
        onSelect={(id) => s.updateFilters({ view: id })}
      />
      <ReassignGuichetModal
        open={s.reassignIds !== null} onOpenChange={(o) => { if (!o) s.setReassignIds(null); }}
        count={s.reassignIds?.length ?? 0} branches={branches}
        initialBranchId={reassignBranch?.id ?? activeBranch.id} initialGuichet={s.reassignFirst?.guichet ?? null}
        lockBranch={perms.lockAgency} onConfirm={s.handleReassignConfirm}
      />
      <ConfirmAgentModal
        config={s.confirmCfg} onOpenChange={(o) => { if (!o) s.setConfirmCfg(null); }}
        onConfirm={(cfg) => {
          if (cfg.kind === 'deactivate') s.handleDeactivate(cfg.ids);
          else toast.success('Réinitialisation du PIN simulée (session démo uniquement — aucun e-mail envoyé)');
          s.setConfirmCfg(null);
        }}
      />
    </div>
  );
}

export default function AgentsPage() {
  return <Suspense fallback={<AgentsPageSkeleton />}><AgentsPageContent /></Suspense>;
}
