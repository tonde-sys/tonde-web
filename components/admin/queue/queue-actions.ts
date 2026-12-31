import type { Language, PriorityLevel } from '@/types/tonde';
import { PRIORITY_LABELS } from '@/components/admin/ui/admin-badge';
import {
  CHANNEL_META, type Guichet, type QueueTicket, type TicketChannel, type TicketEvent, type TicketEventType,
} from './queue-types';
import { getActiveTicketForGuichet } from './queue-utils';

let eventSeq = 0;

export function makeEvent(
  type: TicketEventType,
  label: string,
  detail: string | undefined,
  at: number,
): TicketEvent {
  eventSeq += 1;
  return { id: `ev-${at.toString(36)}-${eventSeq}`, type, label, detail, at };
}

export function withEvent(
  t: QueueTicket,
  type: TicketEventType,
  label: string,
  detail: string | undefined,
  now: number,
): QueueTicket {
  return { ...t, events: [...t.events, makeEvent(type, label, detail, now)] };
}

export function findBestGuichetForTicket(
  guichets: Guichet[],
  tickets: QueueTicket[],
  ticket: QueueTicket,
  preferredGuichetId?: string | null,
): Guichet | null {
  const free = guichets.filter(
    (g) => g.state === 'online' && !getActiveTicketForGuichet(tickets, g.id),
  );
  if (preferredGuichetId) {
    const pref = free.find((g) => g.id === preferredGuichetId);
    if (pref) return pref;
  }
  const preferredTarget = ticket.guichetId ? free.find((g) => g.id === ticket.guichetId) : undefined;
  if (preferredTarget && preferredTarget.services.includes(ticket.service)) return preferredTarget;
  return free.find((g) => g.services.includes(ticket.service)) ?? free[0] ?? null;
}

export function applyCall(t: QueueTicket, g: Guichet, now: number, isRecall = false): QueueTicket {
  const next: QueueTicket = {
    ...t,
    status: 'CALLED',
    guichetId: g.id,
    calledAt: now,
    servingAt: null,
    completedAt: null,
  };
  return withEvent(
    next,
    'TICKET_CALLED',
    isRecall ? `Ticket rappelé au guichet ${g.code}` : `Appelé au guichet ${g.code}`,
    `Agent ${g.agentName}`,
    now,
  );
}

export function applyServing(t: QueueTicket, now: number, gCode: string): QueueTicket {
  return withEvent({ ...t, status: 'SERVING', servingAt: now }, 'SERVICE_STARTED', 'Prise en charge du visiteur', gCode, now);
}

export function applyComplete(
  t: QueueTicket,
  outcome: 'DONE' | 'INCOMPLETE',
  now: number,
  note?: string,
): QueueTicket {
  const next: QueueTicket = {
    ...t,
    status: outcome,
    completedAt: now,
    notes: outcome === 'INCOMPLETE' ? (note?.trim() || t.notes || 'Dossier incomplet signalé par l’agent') : t.notes,
  };
  // L'énumération WS officielle ne contient pas TICKET_COMPLETED : la fin de service émet QUEUE_UPDATE.
  return outcome === 'DONE'
    ? withEvent(next, 'QUEUE_UPDATE', 'Service terminé', 'Le client est servi', now)
    : withEvent(next, 'QUEUE_UPDATE', 'Dossier incomplet', next.notes, now);
}

export function applyAbsent(t: QueueTicket, now: number): QueueTicket {
  return withEvent({ ...t, status: 'ABSENT', completedAt: now }, 'TICKET_ABSENT', 'Visiteur marqué absent', 'Non présenté après l’appel', now);
}

export function applyPriority(t: QueueTicket, priority: PriorityLevel, now: number): QueueTicket {
  return withEvent({ ...t, priority }, 'PRIORITY_CHANGED', 'Priorité modifiée', `Nouvelle priorité : ${PRIORITY_LABELS[priority]}`, now);
}

export interface ManualTicketInput {
  service: string;
  priority: PriorityLevel;
  channel: TicketChannel;
  clientName: string;
  clientPhone: string;
  lang: Language;
  hasAppointment: boolean;
  notes: string;
  preferredGuichetId: string;
}

export function buildManualTicket(
  input: ManualTicketInput,
  code: string,
  id: string,
  now: number,
): QueueTicket {
  const base: QueueTicket = {
    id, code, service: input.service, extraServices: [], priority: input.priority, status: 'WAITING',
    channel: input.channel, clientName: input.clientName.trim() || null,
    clientPhone: input.clientPhone.trim() || null, lang: input.lang,
    hasAppointment: input.hasAppointment,
    appointmentTime: input.hasAppointment ? new Date(now + 15 * 60_000).toTimeString().slice(0, 5) : null,
    notes: input.notes.trim() || undefined, guichetId: input.preferredGuichetId || null,
    createdAt: now, calledAt: null, servingAt: null, completedAt: null, events: [],
  };
  return withEvent(base, 'TICKET_CREATED', 'Ticket créé au guichet d’accueil', CHANNEL_META[input.channel].label, now);
}

export function applyTransfer(
  t: QueueTicket,
  targetService: string,
  targetGuichet: Guichet | null,
  now: number,
): QueueTicket {
  const next: QueueTicket = {
    ...t,
    service: targetService,
    status: 'WAITING',
    guichetId: targetGuichet?.id ?? null,
    calledAt: null,
    servingAt: null,
    completedAt: null,
  };
  return withEvent(
    next,
    'TICKET_TRANSFERRED',
    `Transféré vers ${targetService}`,
    targetGuichet ? `Réorientation proposée vers ${targetGuichet.code}` : 'File du service cible',
    now,
  );
}
