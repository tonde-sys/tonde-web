import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SlaThresholds } from '@/types/tonde';
import { GuichetStatusBadge } from '@/components/admin/ui/admin-badge';
import { cn } from '@/lib/utils';
import { getGuichetDisplayStatus } from '../queue/guichets-view';
import type { Guichet, QueueTicket } from '../queue/queue-types';
import {
  formatElapsed, getActiveTicketForGuichet, getServiceMs, getSinceCallMs,
} from '../queue/queue-utils';

export function DashboardGuichetsPanel({
  guichets, tickets, sla, now, onOpenGuichet,
}: {
  guichets: Guichet[];
  tickets: QueueTicket[];
  sla: SlaThresholds;
  now: number;
  onOpenGuichet: (guichetId: string) => void;
}) {
  const onlineCount = guichets.filter((g) => g.state === 'online').length;

  return (
    <section aria-label="État des guichets" className="min-w-0">
      <div className="flex items-center justify-between gap-2 pb-1">
        <h2 className="text-[13px] font-bold text-brand-soil">État des guichets</h2>
        <span className="text-[11px] text-[#94A3B8]">{onlineCount} ouverts sur {guichets.length}</span>
      </div>

      <div>
        {guichets.map((g) => {
          const active = getActiveTicketForGuichet(tickets, g.id);
          const status = getGuichetDisplayStatus(g, tickets, now, sla.maxHandleMinutes);
          const serviceMs = active ? getServiceMs(active, now) : null;
          const chronoMs = active ? (serviceMs ?? getSinceCallMs(active, now)) : null;
          const overdue = chronoMs != null && chronoMs > sla.maxHandleMinutes * 60_000;

          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onOpenGuichet(g.id)}
              aria-label={`Ouvrir le guichet ${g.code}`}
              className="group flex w-full cursor-pointer items-center gap-3 border-b border-[#EEF1F6] py-2.5 text-left transition-colors last:border-b-0 hover:bg-[#F8FAFC] outline-none focus-visible:bg-[#F8FAFC]"
            >
              <span className="w-9 shrink-0 font-mono text-[12px] font-semibold text-brand-soil">{g.code}</span>
              <span className="w-[80px] shrink-0"><GuichetStatusBadge status={status} /></span>
              <span className="min-w-0 flex-1 truncate text-[12px] text-[#475569]" title={g.agentName}>{g.agentName}</span>
              <span className="shrink-0 font-mono text-[12px] font-semibold">
                {active
                  ? <span className="text-brand-soil group-hover:text-brand-forest">{active.code}</span>
                  : <span className="font-normal text-[#CBD5E1]">—</span>}
              </span>
              <span className={cn('w-12 shrink-0 text-right font-mono text-[11.5px] tabular-nums', overdue ? 'font-semibold text-[#BE123C]' : 'text-[#64708A]')}>
                {chronoMs != null ? formatElapsed(chronoMs) : '—'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex justify-end">
        <Link href="/queue" className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-soil transition-colors hover:text-brand-forest">
          Tous les guichets dans Files <ArrowRight size={12} />
        </Link>
      </div>
    </section>
  );
}
