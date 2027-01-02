'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PanelRight, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import type { TicketStatus } from '@/types/tonde';
import { MODULE_REGISTRY } from '@/lib/modules';
import { saveQueueTicketIndex } from '@/lib/admin-ticket-index';
import { useTondeStore } from '@/store/tonde-store';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { getQueuePermissions } from '@/components/admin/queue/queue-types';
import { useNow } from '@/components/admin/queue/queue-utils';
import { exportTicketsCsv } from '@/components/admin/queue/queue-export';
import { useQueueState } from '@/components/admin/queue/use-queue-state';
import { useQueueOverlays } from '@/components/admin/queue/use-queue-overlays';
import { QueueRailCompactDrawer, QueueRailDesktop } from '@/components/admin/queue/queue-rail';
import { QueueOverlays } from '@/components/admin/queue/queue-overlays';
import { DashboardHeader } from '@/components/admin/dashboard/dashboard-header';
import { DashboardKpiStrip } from '@/components/admin/dashboard/dashboard-kpis';
import { DashboardAffluence } from '@/components/admin/dashboard/dashboard-affluence';
import { DashboardAgencyMap } from '@/components/admin/dashboard/dashboard-map';
import { DashboardGuichetsPanel } from '@/components/admin/dashboard/dashboard-guichets-panel';
import { DashboardAlertsPanel } from '@/components/admin/dashboard/dashboard-alerts-panel';
import { DashboardLiveTable } from '@/components/admin/dashboard/dashboard-live-table';
import { DashboardPageSkeleton } from '@/components/admin/dashboard/dashboard-skeleton';
import { computeSessionKpis, selectOverviewTickets } from '@/components/admin/dashboard/dashboard-metrics';
import { buildDashboardAlerts, type DashboardAlert } from '@/components/admin/dashboard/dashboard-alerts';

function DashboardPageContent() {
  const router = useRouter();
  const { activeBranch, branches, setActiveBranchId, role, sla, enabledModules } = useTondeStore();
  const permissions = useMemo(() => getQueuePermissions(role), [role]);
  const moduleAllowed = enabledModules.includes('dashboard') && MODULE_REGISTRY.dashboard.roles.includes(role);

  const q = useQueueState(activeBranch, permissions);
  const o = useQueueOverlays(q, activeBranch);
  const now = useNow(1000);

  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'ALL'>('ALL');
  const [railOpen, setRailOpen] = useState(true);
  const [railDrawerOpen, setRailDrawerOpen] = useState(false);

  useEffect(() => {
    saveQueueTicketIndex(q.tickets.map((t) => ({ code: t.code, service: t.service, client: t.clientName, status: t.status })));
  }, [q.tickets]);

  const kpis = useMemo(() => computeSessionKpis(q.tickets, q.guichets, now), [q.tickets, q.guichets, now]);
  const alerts = useMemo(
    () => buildDashboardAlerts(q.tickets, q.guichets, sla, now),
    [q.tickets, q.guichets, sla, now],
  );

  const openGuichet = useCallback((guichetId: string) => {
    o.setDrawerId(null);
    o.setPreviewId(null);
    o.setGuichetDrawerId(guichetId);
  }, [o.setDrawerId, o.setPreviewId, o.setGuichetDrawerId]);

  const openAlert = useCallback((alert: DashboardAlert) => {
    if (alert.target.kind === 'ticket') o.handleOpenPreview(alert.target.ticketId);
    else openGuichet(alert.target.guichetId);
  }, [o.handleOpenPreview, openGuichet]);

  if (!moduleAllowed || !permissions.canViewQueue) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[4px] border border-[#E5E8EF] bg-white p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#64708A]"><ShieldAlert size={20} /></span>
          <h1 className="mt-4 text-[18px] font-semibold text-brand-soil">Accès restreint</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64708A]">
            {!enabledModules.includes('dashboard')
              ? 'Le module Aperçu est désactivé pour cette institution.'
              : 'Votre rôle actuel ne dispose pas de l’accès à la page Aperçu.'}
          </p>
          <AdminButton variant="primary" className="mt-5" onClick={() => router.push('/queue')}>Ouvrir Files d’attente</AdminButton>
        </div>
      </div>
    );
  }

  const shortBranchLabel = activeBranch.name.split(' — ').pop() ?? activeBranch.name;
  const railProps = {
    tickets: q.tickets,
    guichets: q.guichets,
    sla,
    now,
    activeView: statusFilter as string,
    onSelectStatus: (s: TicketStatus | 'ALL') => {
      setStatusFilter(s);
      setRailDrawerOpen(false);
    },
  };

  return (
    <div className="bg-white px-4 py-6 sm:px-6 lg:px-7">
      <DashboardHeader
        branchName={activeBranch.name}
        branchCode={activeBranch.code}
        onExport={() => {
          const rows = selectOverviewTickets(q.tickets, statusFilter);
          exportTicketsCsv(rows, Date.now(), 'apercu');
          toast.success(`${rows.length} tickets exportés en CSV`);
        }}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11.5px] text-[#94A3B8]">Session démo · cliquez un ticket pour l’aperçu rapide</p>
        <AdminButton
          variant="secondary"
          icon={PanelRight}
          aria-pressed={railOpen}
          onClick={() => (window.innerWidth >= 1400 ? setRailOpen((v) => !v) : setRailDrawerOpen(true))}
        >
          Synthèse
        </AdminButton>
      </div>

      <div className="mt-5 flex items-start gap-6">
        <div className="min-w-0 flex-1 space-y-6">
          <DashboardKpiStrip kpis={kpis} maxWaitMinutes={sla.maxWaitMinutes} maxHandleMinutes={sla.maxHandleMinutes} />
          <DashboardAffluence />
          <DashboardAgencyMap
            branches={branches}
            activeBranchId={activeBranch.id}
            onSelectBranch={(branchId) => {
              const target = branches.find((b) => b.id === branchId);
              if (!target || target.id === activeBranch.id) return;
              setActiveBranchId(branchId);
              toast.success(`Agence active : ${target.name}`);
            }}
          />
          <section className="grid gap-6 border-t border-[#EEF1F6] pt-5 lg:grid-cols-2">
            <DashboardGuichetsPanel
              guichets={q.guichets}
              tickets={q.tickets}
              sla={sla}
              now={now}
              onOpenGuichet={openGuichet}
            />
            <DashboardAlertsPanel alerts={alerts} now={now} onOpenAlert={openAlert} />
          </section>
          <DashboardLiveTable
            tickets={q.tickets}
            statusFilter={statusFilter}
            onClearStatusFilter={() => setStatusFilter('ALL')}
            now={now}
            maxWaitMinutes={sla.maxWaitMinutes}
            maxHandleMinutes={sla.maxHandleMinutes}
            onPreviewTicket={o.handleOpenPreview}
          />
        </div>
        <QueueRailDesktop {...railProps} open={railOpen} />
      </div>

      <QueueRailCompactDrawer {...railProps} open={railDrawerOpen} onOpenChange={setRailDrawerOpen} />
      <QueueOverlays
        o={o}
        q={q}
        permissions={permissions}
        sla={sla}
        now={now}
        branchLabel={shortBranchLabel}
        branchCode={activeBranch.code}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <DashboardPageContent />
    </Suspense>
  );
}
