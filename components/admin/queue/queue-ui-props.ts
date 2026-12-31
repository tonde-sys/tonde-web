import type { PriorityLevel } from '@/types/tonde';
import type { QueueTicket } from './queue-types';

export interface QueueUiActions {
  onOpenDrawer: (ticketId: string) => void;
  onOpenPreview: (ticketId: string) => void;
  onCall: (ticketId: string, preferredGuichetId?: string | null) => void;
  onStartServing: (ids: string[]) => void;
  onComplete: (ids: string[]) => void;
  onMarkIncomplete: (ids: string[]) => void;
  onMarkAbsent: (ids: string[]) => void;
  onChangePriority: (ids: string[], priority: PriorityLevel) => void;
  onTransfer: (ticketIds: string[]) => void;
  onPrint: (ticket: QueueTicket) => void;
}
