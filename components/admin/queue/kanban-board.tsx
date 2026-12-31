'use client';

import type { TicketStatus } from '@/types/tonde';
import { TICKET_STATUS_COLORS, TICKET_STATUS_LABELS, PriorityBadge } from '@/components/admin/ui/admin-badge';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { cn } from '@/lib/utils';
import type { QueuePermissions, QueueTicket } from './queue-types';
import { compareCallOrder, formatElapsed, getQueueWaitMs, getSinceCallMs } from './queue-utils';
import { TicketActionMenu } from './ticket-action-menu';
import type { QueueUiActions } from './queue-ui-props';

const COLUMNS: TicketStatus[] = ['WAITING', 'CALLED', 'SERVING'];

export function KanbanBoard({
  tickets, guichetCodeById, now, maxWaitMinutes, maxHandleMinutes, recentIds, permissions, actions,
}: {
  tickets: QueueTicket[];
  guichetCodeById: (id: string | null) => string;
  now: number;
  maxWaitMinutes: number;
  maxHandleMinutes: number;
  recentIds: string[];
  permissions: QueuePermissions;
  actions: QueueUiActions;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((status) => {
        const items = tickets.filter((t) => t.status === status).sort(status === 'WAITING' ? compareCallOrder : (a, b) => (a.calledAt ?? 0) - (b.calledAt ?? 0));
        return (
          <section key={status} aria-label={TICKET_STATUS_LABELS[status]} className="flex min-h-[320px] flex-col rounded-[4px] border border-[#E5E8EF] bg-white">
            <header className="flex items-center justify-between border-b border-[#EEF1F6] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: TICKET_STATUS_COLORS[status] }} aria-hidden="true" />
                <h2 className="text-[13px] font-semibold text-brand-soil">{TICKET_STATUS_LABELS[status]}</h2>
              </div>
              <span className="rounded-[3px] bg-[#F3F4F6] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#64708A]">{items.length}</span>
            </header>

            <div className="flex-1 space-y-2 bg-[#FAFAFA] p-2.5">
              {items.length === 0 && (
                <div className="flex h-32 items-center justify-center rounded-[4px] border border-dashed border-[#E5E8EF] text-[12px] text-[#94A3B8]">
                  Aucun ticket
                </div>
              )}
              {items.map((t) => {
                const elapsed = status === 'WAITING' ? getQueueWaitMs(t, now) : getSinceCallMs(t, now);
                const limit = (status === 'WAITING' ? maxWaitMinutes : maxHandleMinutes) * 60_000;
                const overdue = elapsed > limit;
                return (
                  <article
                    key={t.id}
                    onClick={() => actions.onOpenDrawer(t.id)}
                    className="cursor-pointer rounded-[4px] border border-[#E5E8EF] bg-white p-3 transition-colors hover:border-[#CBD5E1]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[12.5px] font-semibold text-brand-soil">{t.code}</span>
                        {recentIds.includes(t.id) && <span className="h-1.5 w-1.5 rounded-full bg-brand-sprout" aria-label="Nouveau ticket" />}
                      </div>
                      <div className="flex items-center gap-1">
                        <PriorityBadge priority={t.priority} />
                        <div onClick={(e) => e.stopPropagation()}>
                          <TicketActionMenu ticket={t} permissions={permissions} actions={actions} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <AvatarInitials name={t.clientName} size={20} />
                      <span className={cn('truncate text-[12px]', t.clientName ? 'font-medium text-brand-soil' : 'text-[#64708A]')}>
                        {t.clientName ?? 'Anonyme'}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[#64708A]">{t.service}</p>

                    <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F3F7] pt-2.5">
                      <span className="flex items-center gap-2 text-[11px]">
                        <span className={cn('font-mono tabular-nums', overdue ? 'font-semibold text-[#BE123C]' : 'text-[#475569]')}>
                          {formatElapsed(elapsed)}
                        </span>
                        {status !== 'WAITING' && t.guichetId && <span className="font-mono text-[#94A3B8]">{guichetCodeById(t.guichetId)}</span>}
                      </span>
                      {permissions.canCall && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (status === 'WAITING' || status === 'CALLED') actions.onCall(t.id);
                            else actions.onComplete([t.id]);
                          }}
                          className="rounded-[4px] bg-[#0B0F17] px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
                        >
                          {status === 'WAITING' ? 'Appeler' : status === 'CALLED' ? 'Appelé · Rappel' : 'Terminer'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
