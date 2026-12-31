'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { MODULE_REGISTRY } from '@/lib/modules';
import { saveQueueTicketIndex } from '@/lib/admin-ticket-index';
import { useTondeStore } from '@/store/tonde-store';
import { AdminButton } from '@/components/admin/ui/admin-button';
import type { TicketStatus } from '@/types/tonde';
import { getQueuePermissions, type QueueFilters, type QueueLayoutMode, type SavedView } from '@/components/admin/queue/queue-types';
import { filterTickets, useNow } from '@/components/admin/queue/queue-utils';
import { exportTicketsCsv } from '@/components/admin/queue/queue-export';
import { useQueueState } from '@/components/admin/queue/use-queue-state';
import { useQueueOverlays } from '@/components/admin/queue/use-queue-overlays';
import { QueuePageHeader } from '@/components/admin/queue/queue-page-header';
import { QueueToolbar } from '@/components/admin/queue/queue-toolbar';
import { TicketsTable } from '@/components/admin/queue/tickets-table';
import { BulkActionBar } from '@/components/admin/queue/bulk-action-bar';
import { KanbanBoard } from '@/components/admin/queue/kanban-board';
import { GuichetsView } from '@/components/admin/queue/guichets-view';
import { QueueRailCompactDrawer, QueueRailDesktop } from '@/components/admin/queue/queue-rail';
import { QueueOverlays } from '@/components/admin/queue/queue-overlays';
import { QueuePageSkeleton } from '@/components/admin/queue/queue-skeleton';

const INITIAL_FILTERS: QueueFilters = { view: 'ALL', service: [], priority: [], guichet: [], channel: [], arrival: 'all', slaOnly: false, search: '' };

function QueuePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeBranch, role, sla, enabledModules } = useTondeStore();
  const permissions = useMemo(() => getQueuePermissions(role), [role]);
  const moduleAllowed = enabledModules.includes('queue') && MODULE_REGISTRY.queue.roles.includes(role);

  const q = useQueueState(activeBranch, permissions);
  const o = useQueueOverlays(q, activeBranch);
  const now = useNow(1000);

  const [filters, setFilters] = useState<QueueFilters>(INITIAL_FILTERS);
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [layoutMode, setLayoutMode] = useState<QueueLayoutMode>('table');
  const [railOpen, setRailOpen] = useState(true);
  const [railDrawerOpen, setRailDrawerOpen] = useState(false);
  const setCreateOpen = o.setCreateOpen;
  const searchParam = searchParams.get('search');
  const newParam = searchParams.get('new');

  useEffect(() => {
    if (!searchParam && !newParam) return;
    if (searchParam) setFilters((f) => ({ ...f, view: 'ALL', search: searchParam }));
    if (newParam === '1' && permissions.canCreate) setCreateOpen(true);
    router.replace('/queue', { scroll: false });
  }, [searchParam, newParam, permissions.canCreate, setCreateOpen, router]);

  useEffect(() => {
    saveQueueTicketIndex(q.tickets.map((t) => ({ code: t.code, service: t.service, client: t.clientName, status: t.status })));
  }, [q.tickets]);

  const patchFilters = useCallback((patch: Partial<QueueFilters>) => setFilters((f) => ({ ...f, ...patch })), []);
  const resetFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);
  const slaMs = sla.maxWaitMinutes * 60_000;
  const filtered = useMemo(
    () => filterTickets(q.tickets, filters, savedViews, slaMs, now),
    [q.tickets, filters, savedViews, slaMs, now],
  );
  const hasActiveFilters =
    filters.view !== 'ALL' || filters.service.length > 0 || filters.priority.length > 0 || filters.guichet.length > 0 ||
    filters.channel.length > 0 || filters.arrival !== 'all' || filters.slaOnly || Boolean(filters.search.trim());
  const shortBranchLabel = activeBranch.name.split(' — ').pop() ?? activeBranch.name;
  const guichetCodeById = (id: string | null) => (id ? q.guichets.find((g) => g.id === id)?.code ?? '—' : '—');
  const resetKey = `${filters.view}|${filters.service.join(',')}|${filters.priority.join(',')}|${filters.guichet.join(',')}|${filters.channel.join(',')}|${filters.arrival}|${filters.slaOnly}|${filters.search}`;

  if (!moduleAllowed || !permissions.canViewQueue) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[4px] border border-[#E5E8EF] bg-white p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#64708A]"><ShieldAlert size={20} /></span>
          <h1 className="mt-4 text-[18px] font-semibold text-brand-soil">Accès restreint</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64708A]">{!enabledModules.includes('queue') ? 'Le module Files d’attente est désactivé pour cette institution.' : 'Votre rôle actuel ne dispose pas de l’accès au module Files d’attente.'}</p>
          <AdminButton variant="primary" className="mt-5" onClick={() => router.push('/dashboard')}>Retour à l’aperçu</AdminButton>
        </div>
      </div>
    );
  }
  const handleAddSavedView = (preset: SavedView['preset'], label: string) => {
    const existing = savedViews.find((v) => v.preset === preset);
    if (existing) { patchFilters({ view: existing.id }); return; }
    const view: SavedView = { id: `sv-${Date.now()}-${preset}`, label, preset };
    setSavedViews((prev) => [...prev, view]);
    patchFilters({ view: view.id });
    toast.success(`Vue « ${label} » ajoutée`);
  };
  const handleRemoveSavedView = (id: string) => {
    setSavedViews((prev) => prev.filter((v) => v.id !== id));
    if (filters.view === id) patchFilters({ view: 'ALL' });
  };

  const railProps = {
    tickets: q.tickets, guichets: q.guichets, sla, now, activeView: filters.view,
    onSelectStatus: (s: TicketStatus | 'ALL') => { patchFilters({ view: s }); setLayoutMode('table'); },
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-7">
      <QueuePageHeader
        branchLabel={shortBranchLabel}
        branchCode={activeBranch.code}
        filteredCount={filtered.length}
        totalCount={q.tickets.length}
        permissions={permissions}
        onCreate={() => setCreateOpen(true)}
        onExport={(scope) => {
          const rows = scope === 'all' ? q.tickets : filtered;
          exportTicketsCsv(rows, Date.now(), scope === 'all' ? 'tous' : 'vue-filtree');
          toast.success(`${rows.length} tickets exportés en CSV`);
        }}
      />

      <div className="mt-6 space-y-4">
        <QueueToolbar
          tickets={q.tickets} filters={filters} onFiltersChange={patchFilters} onResetFilters={resetFilters}
          hasActiveFilters={hasActiveFilters} services={q.services} guichets={q.guichets}
          layoutMode={layoutMode} onLayoutModeChange={setLayoutMode}
          railOpen={railOpen}
          onToggleRail={() => (window.innerWidth >= 1400 ? setRailOpen((v) => !v) : setRailDrawerOpen(true))}
          liveSimEnabled={q.liveSimEnabled} onToggleSim={() => q.setLiveSimEnabled(!q.liveSimEnabled)}
          savedViews={savedViews} onAddSavedView={handleAddSavedView} onRemoveSavedView={handleRemoveSavedView}
        />

        {q.pendingArrivals.length > 0 && (
          <div className="sticky top-3 z-20 mx-auto flex w-fit items-center gap-2 rounded-[4px] bg-[#0B0F17] px-3.5 py-1.5 text-[12px] text-white shadow-[0_10px_28px_-10px_rgba(10,14,26,0.45)]">
            <span>+ {q.pendingArrivals.length} nouveau{q.pendingArrivals.length > 1 ? 'x' : ''} ticket{q.pendingArrivals.length > 1 ? 's' : ''}</span>
            <button type="button" onClick={q.flushPendingArrivals} className="font-semibold text-brand-sprout hover:underline cursor-pointer">Afficher</button>
          </div>
        )}

        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            {layoutMode === 'table' && (
              <>
                <TicketsTable
                  tickets={filtered} guichets={q.guichets} now={now} maxWaitMinutes={sla.maxWaitMinutes}
                  maxHandleMinutes={sla.maxHandleMinutes} view={filters.view} recentIds={q.recentIds}
                  permissions={permissions} actions={o.uiActions} selectedIds={q.selectedIds}
                  onSelectionChange={q.setSelectedIds} onResetFilters={resetFilters}
                  hasActiveFilters={hasActiveFilters} resetKey={resetKey}
                />
                <BulkActionBar
                  selectedIds={q.selectedIds} permissions={permissions} onClear={() => q.setSelectedIds([])}
                  onTransfer={o.handleOpenTransfer}
                  onChangePriority={(ids, p) => q.changePriority(ids, p)}
                  onCall={(ids) => {
                    const waiting = ids.filter((id) => q.tickets.find((t) => t.id === id)?.status === 'WAITING');
                    if (!waiting.length) { toast.info('Aucun ticket « En attente » dans la sélection.'); return; }
                    waiting.forEach((id) => q.callTicket(id));
                  }}
                  onExport={(ids) => {
                    const rows = q.tickets.filter((t) => ids.includes(t.id));
                    exportTicketsCsv(rows, Date.now(), 'selection');
                    toast.success(`${rows.length} tickets exportés en CSV`);
                  }}
                  onMarkAbsent={(ids) => q.markAbsent(ids)}
                />
              </>
            )}
            {layoutMode === 'status' && (
              <KanbanBoard
                tickets={filtered} guichetCodeById={guichetCodeById} now={now}
                maxWaitMinutes={sla.maxWaitMinutes} maxHandleMinutes={sla.maxHandleMinutes}
                recentIds={q.recentIds} permissions={permissions} actions={o.uiActions}
              />
            )}
            {layoutMode === 'guichets' && (
              <GuichetsView guichets={q.guichets} tickets={q.tickets} sla={sla} now={now} permissions={permissions}
                onOpenGuichet={o.setGuichetDrawerId} onPreviewTicket={o.handleOpenPreview} onCallNext={q.callNextForGuichet} onSetGuichetState={q.setGuichetState} />
            )}
          </div>
          <QueueRailDesktop {...railProps} open={railOpen} />
        </div>
      </div>

      <QueueRailCompactDrawer
        {...railProps}
        onSelectStatus={(s) => { railProps.onSelectStatus(s); setRailDrawerOpen(false); }}
        open={railDrawerOpen}
        onOpenChange={setRailDrawerOpen}
      />
      <QueueOverlays o={o} q={q} permissions={permissions} sla={sla} now={now} branchLabel={shortBranchLabel} branchCode={activeBranch.code} />
    </div>
  );
}

export default function QueuePage() {
  return (
    <Suspense fallback={<QueuePageSkeleton />}>
      <QueuePageContent />
    </Suspense>
  );
}
