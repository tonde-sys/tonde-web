'use client';

import type { SlaThresholds, TicketStatus } from '@/types/tonde';
import { TICKET_STATUS_COLORS, TICKET_STATUS_LABELS } from '@/components/admin/ui/admin-badge';
import { RadialGauge } from '@/components/admin/ui/radial-gauge';
import { AdminDrawer } from '@/components/admin/ui/admin-drawer';
import { cn } from '@/lib/utils';
import type { Guichet, QueueTicket } from './queue-types';
import {
  formatDurationFr, getActiveTicketForGuichet, getQueueWaitMs, getServiceIcon,
} from './queue-utils';

const STATUS_ORDER: TicketStatus[] = ['WAITING', 'CALLED', 'SERVING', 'DONE', 'ABSENT', 'INCOMPLETE'];

export interface RailProps {
  tickets: QueueTicket[];
  guichets: Guichet[];
  sla: SlaThresholds;
  now: number;
  activeView: string;
  onSelectStatus: (status: TicketStatus | 'ALL') => void;
}

export function QueueRailContent({ tickets, guichets, sla, now, activeView, onSelectStatus }: RailProps) {
  const total = tickets.length;
  const countOf = (s: TicketStatus) => tickets.filter((t) => t.status === s).length;
  const doneCount = countOf('DONE');
  const absentCount = countOf('ABSENT');
  const incompleteCount = countOf('INCOMPLETE');
  const openGuichets = guichets.filter((g) => g.state === 'online');
  const freeGuichets = openGuichets.filter((g) => !getActiveTicketForGuichet(tickets, g.id));
  const openPct = guichets.length ? Math.round((openGuichets.length / guichets.length) * 100) : 0;

  const avgWait = total ? tickets.reduce((acc, t) => acc + getQueueWaitMs(t, now), 0) / total : 0;
  const servedForTmt = tickets.filter((t) => t.servingAt && (t.status === 'DONE' || t.status === 'INCOMPLETE' || t.status === 'SERVING'));
  const avgTmt = servedForTmt.length
    ? servedForTmt.reduce((acc, t) => acc + ((t.completedAt ?? now) - (t.servingAt ?? now)), 0) / servedForTmt.length
    : 0;
  const closedAttempts = doneCount + absentCount + incompleteCount;
  const noShowPct = closedAttempts ? (absentCount / closedAttempts) * 100 : 0;
  const slaMs = sla.maxWaitMinutes * 60_000;
  const slaOk = total ? Math.round((tickets.filter((t) => getQueueWaitMs(t, now) <= slaMs).length / total) * 100) : 100;
  const vipUrgentWaiting = tickets.filter((t) => t.status === 'WAITING' && (t.priority === 'vip' || t.priority === 'urgent')).length;

  const serviceCounts = new Map<string, { total: number; waiting: number }>();
  for (const t of tickets) {
    const entry = serviceCounts.get(t.service) ?? { total: 0, waiting: 0 };
    entry.total += 1;
    if (t.status === 'WAITING') entry.waiting += 1;
    serviceCounts.set(t.service, entry);
  }
  const topServices = [...serviceCounts.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 4);

  const microKpis: { value: string; label: string; alert?: boolean }[] = [
    { value: formatDurationFr(avgWait), label: 'Temps d’attente moyen' },
    { value: formatDurationFr(avgTmt), label: 'Temps de service moyen' },
    { value: `${noShowPct.toFixed(1).replace('.', ',')} %`, label: 'Taux d’absence', alert: noShowPct > sla.maxNoShowPercent },
    { value: `${slaOk} %`, label: 'SLA respecté' },
    { value: String(vipUrgentWaiting), label: 'VIP / urgents en file' },
    { value: String(freeGuichets.length), label: 'Guichets libres' },
  ];

  return (
    <div className="rounded-xl border border-[#E5E8EF] bg-white p-4">
      <section className="pb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]">Capacité d’accueil</h2>
          <span className="text-[11px] text-[#94A3B8]">Cette session</span>
        </div>
        <RadialGauge
          percent={openPct}
          value={`${openPct} %`}
          label={`guichets ouverts (${openGuichets.length}/${guichets.length})`}
          className="mt-3"
        />
        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#F1F3F7] pt-3">
          <div>
            <p className="text-[15px] font-semibold tabular-nums text-brand-soil">{doneCount}</p>
            <p className="mt-0.5 text-[11px] text-[#64708A]">Tickets servis</p>
          </div>
          <div>
            <p className="text-[15px] font-semibold tabular-nums text-brand-soil">{absentCount}</p>
            <p className="mt-0.5 text-[11px] text-[#64708A]">Absences</p>
          </div>
        </div>
      </section>

      <section className="border-t border-[#EEF1F6] py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]">Statuts des tickets</h2>
          <span className="text-[11px] text-[#94A3B8]">{total} au total</span>
        </div>
        <div className="mt-3 flex h-1.5 w-full gap-[2px] overflow-hidden rounded-full bg-[#F1F3F7]">
          {total > 0 && STATUS_ORDER.map((s) => {
            const c = countOf(s);
            if (!c) return null;
            return (
              <div
                key={s}
                title={`${TICKET_STATUS_LABELS[s]} : ${c}`}
                style={{ width: `${(c / total) * 100}%`, backgroundColor: TICKET_STATUS_COLORS[s] }}
              />
            );
          })}
        </div>
        <ul className="mt-3 space-y-1">
          {STATUS_ORDER.map((s) => {
            const c = countOf(s);
            const pct = total ? Math.round((c / total) * 100) : 0;
            const active = activeView === s;
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => onSelectStatus(active ? 'ALL' : s)}
                  className={cn(
                    '-mx-1.5 flex w-[calc(100%+12px)] items-center justify-between rounded-md px-1.5 py-1 text-[12px] transition-colors cursor-pointer',
                    active ? 'bg-brand-forest/[0.06]' : 'hover:bg-[#F8FAFC]',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: TICKET_STATUS_COLORS[s] }} aria-hidden="true" />
                    <span className={cn(active ? 'font-semibold text-brand-soil' : 'text-[#475569]')}>{TICKET_STATUS_LABELS[s]}</span>
                  </span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <span className="text-[11px] text-[#94A3B8]">{c}</span>
                    <span className="w-8 text-right font-medium text-brand-soil">{pct} %</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="border-t border-[#EEF1F6] py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]">Aperçu</h2>
          <span className="text-[11px] text-[#94A3B8]">Calculé en direct</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
          {microKpis.map((k) => (
            <div key={k.label}>
              <p className={cn('text-[15px] font-semibold tabular-nums text-brand-soil', k.alert && 'text-[#BE123C]')}>{k.value}</p>
              <p className="mt-0.5 text-[11px] leading-tight text-[#64708A]">{k.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[#EEF1F6] pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64708A]">Top services</h2>
          <span className="text-[11px] text-[#94A3B8]">Volume session</span>
        </div>
        <ul className="mt-3 space-y-3">
          {topServices.map(([service, stats]) => {
            const Icon = getServiceIcon(service);
            return (
              <li key={service} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F1F3F7] text-[#64708A]">
                    <Icon size={14} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium leading-tight text-brand-soil">{service}</p>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">{stats.waiting} en attente</p>
                  </div>
                </div>
                <span className="text-[13px] font-semibold tabular-nums text-brand-soil">{stats.total}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function QueueRailDesktop(props: RailProps & { open: boolean }) {
  const { open, ...rest } = props;
  if (!open) return null;
  return (
    <aside className="hidden w-[300px] shrink-0 min-[1400px]:block" aria-label="Synthèse de l’agence">
      <QueueRailContent {...rest} />
    </aside>
  );
}

export function QueueRailCompactDrawer(props: RailProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { open, onOpenChange, ...rest } = props;
  return (
    <AdminDrawer open={open} onOpenChange={onOpenChange} title="Synthèse de l’agence" subtitle="Indicateurs calculés sur la session courante">
      <QueueRailContent {...rest} />
    </AdminDrawer>
  );
}
