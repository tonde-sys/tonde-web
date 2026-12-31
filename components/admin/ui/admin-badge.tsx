import type { PriorityLevel, TicketStatus } from '@/types/tonde';
import { cn } from '@/lib/utils';

interface DotTone {
  label: string;
  dot: string;
  bg: string;
  text: string;
}

const TICKET_STATUS_TONES: Record<TicketStatus, DotTone> = {
  WAITING: { label: 'En attente', dot: '#D97706', bg: 'rgba(245,158,11,0.12)', text: '#92400E' },
  CALLED: { label: 'Appelé', dot: '#06B6D4', bg: 'rgba(0,212,255,0.13)', text: '#0E7490' },
  SERVING: { label: 'En service', dot: '#10B981', bg: 'rgba(16,185,129,0.11)', text: '#047857' },
  DONE: { label: 'Terminé', dot: '#64708A', bg: 'rgba(100,112,138,0.11)', text: '#475569' },
  ABSENT: { label: 'Absent', dot: '#F43F5E', bg: 'rgba(244,63,94,0.10)', text: '#BE123C' },
  INCOMPLETE: { label: 'Incomplet', dot: '#EA580C', bg: 'rgba(234,88,12,0.11)', text: '#C2410C' },
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = Object.fromEntries(
  Object.entries(TICKET_STATUS_TONES).map(([k, v]) => [k, v.label]),
) as Record<TicketStatus, string>;

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = Object.fromEntries(
  Object.entries(TICKET_STATUS_TONES).map(([k, v]) => [k, v.dot]),
) as Record<TicketStatus, string>;

export type GuichetStatus = 'online' | 'pause' | 'closed' | 'overflow';

const GUICHET_TONES: Record<GuichetStatus, DotTone> = {
  online: { label: 'En ligne', dot: '#10B981', bg: 'rgba(16,185,129,0.11)', text: '#047857' },
  pause: { label: 'En pause', dot: '#D97706', bg: 'rgba(245,158,11,0.12)', text: '#92400E' },
  closed: { label: 'Fermé', dot: '#64708A', bg: 'rgba(100,112,138,0.11)', text: '#475569' },
  overflow: { label: 'Débordé', dot: '#F43F5E', bg: 'rgba(244,63,94,0.10)', text: '#BE123C' },
};

const PRIORITY_BADGES: Record<Exclude<PriorityLevel, 'standard'>, DotTone> = {
  priority: { label: 'Prioritaire', dot: '#6C47FF', bg: 'rgba(108,71,255,0.10)', text: '#6C47FF' },
  vip: { label: 'VIP', dot: '#0284C7', bg: 'rgba(2,132,199,0.10)', text: '#0369A1' },
  urgent: { label: 'Urgent', dot: '#F43F5E', bg: 'rgba(244,63,94,0.10)', text: '#BE123C' },
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  standard: 'Standard',
  priority: 'Prioritaire',
  urgent: 'Urgent',
  vip: 'VIP',
};

function DotBadge({ tone, className }: { tone: DotTone; className?: string }) {
  return (
    <span
      className={cn('inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium leading-none whitespace-nowrap', className)}
      style={{ backgroundColor: tone.bg, color: tone.text }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: tone.dot }} aria-hidden="true" />
      {tone.label}
    </span>
  );
}

export function TicketStatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return <DotBadge tone={TICKET_STATUS_TONES[status]} className={className} />;
}

export function GuichetStatusBadge({ status }: { status: GuichetStatus }) {
  return <DotBadge tone={GUICHET_TONES[status]} />;
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  if (priority === 'standard') {
    return <span className="text-[12px] text-[#64708A]">Standard</span>;
  }
  return <DotBadge tone={PRIORITY_BADGES[priority]} />;
}
