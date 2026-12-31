import type { PriorityLevel, TicketStatus } from '@/types/tonde';
import { cn } from '@/lib/utils';

interface DotTone {
  label: string;
  dot: string;
  text: string;
}

const TICKET_STATUS_TONES: Record<TicketStatus, DotTone> = {
  WAITING: { label: 'En attente', dot: '#D97706', text: '#92400E' },
  CALLED: { label: 'Appelé', dot: '#06B6D4', text: '#0E7490' },
  SERVING: { label: 'En service', dot: '#10B981', text: '#047857' },
  DONE: { label: 'Terminé', dot: '#64708A', text: '#475569' },
  ABSENT: { label: 'Absent', dot: '#F43F5E', text: '#BE123C' },
  INCOMPLETE: { label: 'Incomplet', dot: '#EA580C', text: '#C2410C' },
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = Object.fromEntries(
  Object.entries(TICKET_STATUS_TONES).map(([k, v]) => [k, v.label]),
) as Record<TicketStatus, string>;

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = Object.fromEntries(
  Object.entries(TICKET_STATUS_TONES).map(([k, v]) => [k, v.dot]),
) as Record<TicketStatus, string>;

export type GuichetStatus = 'online' | 'pause' | 'closed' | 'overflow';

const GUICHET_TONES: Record<GuichetStatus, DotTone> = {
  online: { label: 'En ligne', dot: '#10B981', text: '#047857' },
  pause: { label: 'En pause', dot: '#D97706', text: '#92400E' },
  closed: { label: 'Fermé', dot: '#64708A', text: '#475569' },
  overflow: { label: 'Débordé', dot: '#F43F5E', text: '#BE123C' },
};

const PRIORITY_BADGES: Record<Exclude<PriorityLevel, 'standard'>, DotTone> = {
  priority: { label: 'Prioritaire', dot: '#6C47FF', text: '#6C47FF' },
  vip: { label: 'VIP', dot: '#0284C7', text: '#0369A1' },
  urgent: { label: 'Urgent', dot: '#F43F5E', text: '#BE123C' },
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  standard: 'Standard',
  priority: 'Prioritaire',
  urgent: 'Urgent',
  vip: 'VIP',
};

/** Mote v1.2 : pastille 6px + texte coloré, SANS fond pilule ni padding horizontal (façon `✓ Paid`). */
function DotBadge({ tone, className }: { tone: DotTone; className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-[12px] font-medium leading-none whitespace-nowrap', className)}
      style={{ color: tone.text }}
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
