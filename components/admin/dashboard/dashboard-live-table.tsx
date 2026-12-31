import Link from 'next/link';
import { ArrowRight, ListOrdered, X } from 'lucide-react';
import type { TicketStatus } from '@/types/tonde';
import { PriorityBadge, TICKET_STATUS_LABELS, TicketStatusBadge } from '@/components/admin/ui/admin-badge';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { cn } from '@/lib/utils';
import type { QueueTicket } from '../queue/queue-types';
import {
  formatDurationFr, getQueueWaitMs, getSinceCallMs,
} from '../queue/queue-utils';
import { selectOverviewTickets } from './dashboard-metrics';

const TH_CLASS = 'h-9 px-1.5 text-[12px] font-medium text-[#64708A] first:pl-0 last:pr-0';
const TD_CLASS = 'px-1.5 py-2.5 first:pl-0 last:pr-0';

export function DashboardLiveTable({
  tickets, statusFilter, onClearStatusFilter, now, maxWaitMinutes, maxHandleMinutes, onPreviewTicket,
}: {
  tickets: QueueTicket[];
  statusFilter: TicketStatus | 'ALL';
  onClearStatusFilter: () => void;
  now: number;
  maxWaitMinutes: number;
  maxHandleMinutes: number;
  onPreviewTicket: (ticketId: string) => void;
}) {
  const rows = selectOverviewTickets(tickets, statusFilter);

  return (
    <section aria-label="File d’attente — aperçu" className="border-t border-[#EEF1F6] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[13px] font-bold text-brand-soil">File d’attente</h2>
          {statusFilter !== 'ALL' && (
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#F1F3F7] px-2 py-0.5 text-[11.5px] font-medium text-brand-soil">
              <span>{TICKET_STATUS_LABELS[statusFilter]}</span>
              <button
                type="button"
                onClick={onClearStatusFilter}
                aria-label="Retirer le filtre de statut"
                className="cursor-pointer text-[#64708A] transition-colors hover:text-brand-soil"
              >
                <X size={11} />
              </button>
            </span>
          )}
        </div>
        <Link href="/queue" className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-soil transition-colors hover:text-brand-forest">
          Ouvrir la page Files <ArrowRight size={12} />
        </Link>
      </div>

      <div className="bg-white">
        <div className={cn('relative overflow-x-auto', SCROLLBAR_LIGHT)}>
          <table className="w-full min-w-[480px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E5E8EF]">
                <th className={TH_CLASS}>Ticket</th>
                <th className={TH_CLASS}>Service</th>
                <th className={TH_CLASS}>Priorité</th>
                <th className={TH_CLASS}>Attente</th>
                <th className={TH_CLASS}>Statut</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8">
                    <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#94A3B8]">
                        <ListOrdered size={18} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <p className="mt-3 text-[14px] font-semibold text-brand-soil">Aucun ticket dans cette vue</p>
                      <p className="mt-1 text-[12px] text-[#64708A]">Aucun ticket de session ne correspond au statut sélectionné.</p>
                      <AdminButton variant="secondary" size="sm" className="mt-4" onClick={onClearStatusFilter}>
                        Réinitialiser le filtre
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((t) => {
                  const inCall = t.status === 'CALLED' || t.status === 'SERVING';
                  const ms = inCall ? getSinceCallMs(t, now) : getQueueWaitMs(t, now);
                  const limitMs = (inCall ? maxHandleMinutes : maxWaitMinutes) * 60_000;
                  const overdue = (t.status === 'WAITING' || inCall) && ms > limitMs;

                  return (
                    <tr
                      key={t.id}
                      tabIndex={0}
                      onClick={() => onPreviewTicket(t.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onPreviewTicket(t.id);
                        }
                      }}
                      className="h-11 cursor-pointer border-b border-[#EEF1F6] outline-none transition-colors last:border-b-0 hover:bg-[#F8FAFC] focus-visible:bg-[#F8FAFC]"
                    >
                      <td className={cn(TD_CLASS, 'whitespace-nowrap')}>
                        <span className="font-mono text-[12.5px] font-semibold text-brand-soil">{t.code}</span>
                      </td>
                      <td className={TD_CLASS}>
                        <p className="max-w-[190px] truncate text-[12.5px] text-brand-soil" title={t.service}>{t.service}</p>
                      </td>
                      <td className={cn(TD_CLASS, 'whitespace-nowrap')}><PriorityBadge priority={t.priority} /></td>
                      <td className={cn(TD_CLASS, 'whitespace-nowrap text-[12.5px] tabular-nums', overdue ? 'font-medium text-[#BE123C]' : 'text-brand-soil')}>
                        {formatDurationFr(ms)}
                      </td>
                      <td className={cn(TD_CLASS, 'whitespace-nowrap')}><TicketStatusBadge status={t.status} /></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#94A3B8]">
        <span>{rows.length} ticket{rows.length > 1 ? 's' : ''} affiché{rows.length > 1 ? 's' : ''}</span>
        <span className="hidden sm:inline">Clic sur une ligne : aperçu rapide · bouton ↗ : fiche complète</span>
      </div>
    </section>
  );
}
