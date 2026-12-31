import type { Branch, Language, PriorityLevel } from '@/types/tonde';
import {
  CHANNEL_META, type Guichet, type GuichetBaseState, type QueueTicket, type TicketEvent,
} from './queue-types';
import { formatClock, getServiceMs, getTicketPrefix } from './queue-utils';
import { buildSeedList, type Seed } from './queue-seeds';

export const AGENT_POOL = [
  { id: 'EMP-101', name: 'Isabelle Muhoza' },
  { id: 'EMP-102', name: 'Rodrigue Kabura' },
  { id: 'EMP-103', name: 'Chantal Ndayishimiye' },
  { id: 'EMP-104', name: 'Eric Bizimana' },
  { id: 'EMP-105', name: 'Diane Uwera' },
  { id: 'EMP-106', name: 'Patrick Nsengimana' },
  { id: 'EMP-107', name: 'Marie Karegeya' },
  { id: 'EMP-108', name: 'Jean-Claude Minani' },
];

export const REASSIGN_CANDIDATES = [...AGENT_POOL.map((a) => a.name), 'Aline Hakizimana'];

export function getBranchServices(branch: Branch): string[] {
  const base = [...branch.services];
  if (branch.id === '1') {
    for (const s of ['Dépôt espèces', 'Mobile Money']) if (!base.includes(s)) base.push(s);
  }
  return base.length ? base : ['Accueil'];
}

const SIÈGE_GUICHET_SERVICES: Record<number, string[]> = {
  0: ['Ouverture de compte', 'Prêts & Crédit'],
  1: ['Retrait caisse', 'Dépôt espèces'],
  2: ['Retrait caisse', 'Virements', 'Mobile Money'],
  3: ['Virements', 'Mobile Money'],
  4: ['Ouverture de compte', 'Prêts & Crédit'],
  5: ['Retrait caisse', 'Dépôt espèces', 'Mobile Money'],
  6: ['Ouverture de compte', 'Virements'],
  7: ['VIP Conseil'],
};

export function buildGuichets(branch: Branch, services: string[]): Guichet[] {
  const count = Math.min(8, Math.max(4, branch.countersCount || 8));
  return Array.from({ length: count }, (_, i) => {
    const raw = branch.id === '1'
      ? (SIÈGE_GUICHET_SERVICES[i] ?? [services[i % services.length]])
      : [services[i % services.length], services[(i + 1) % services.length]];
    const covered = Array.from(new Set(raw.filter((s) => services.includes(s))));
    const state: GuichetBaseState = i === 3 ? 'closed' : i === 6 ? 'pause' : 'online';
    const agent = AGENT_POOL[i];
    return {
      id: `g-${String(i + 1).padStart(2, '0')}`,
      code: `G-${String(i + 1).padStart(2, '0')}`,
      agentId: agent.id,
      agentName: agent.name,
      services: covered.length ? covered : [services[0]],
      state,
    };
  });
}

function buildEvents(t: QueueTicket, gCode: string | null, agentName: string | undefined): TicketEvent[] {
  const ev: TicketEvent[] = [
    { id: `${t.id}-0`, type: 'TICKET_CREATED', label: 'Ticket créé', detail: CHANNEL_META[t.channel].label, at: t.createdAt },
  ];
  if (t.calledAt) {
    ev.push({
      id: `${t.id}-c`, type: 'TICKET_CALLED',
      label: gCode ? `Appelé au guichet ${gCode}` : 'Ticket appelé',
      detail: agentName ? `Agent ${agentName}` : undefined, at: t.calledAt,
    });
  }
  if (t.servingAt) {
    ev.push({
      id: `${t.id}-s`, type: 'SERVICE_STARTED', label: 'Prise en charge du visiteur',
      detail: gCode ?? undefined, at: t.servingAt,
    });
  }
  if (t.status === 'DONE' && t.completedAt) {
    const dur = t.servingAt ? (t.completedAt - t.servingAt) : getServiceMs({ ...t, status: 'SERVING' }, t.completedAt) ?? 0;
    ev.push({ id: `${t.id}-d`, type: 'QUEUE_UPDATE', label: 'Service terminé', detail: `Durée ${Math.max(1, Math.round(dur / 60000))} min`, at: t.completedAt });
  }
  if (t.status === 'INCOMPLETE' && t.completedAt) {
    ev.push({ id: `${t.id}-i`, type: 'QUEUE_UPDATE', label: 'Dossier incomplet', detail: t.notes, at: t.completedAt });
  }
  if (t.status === 'ABSENT' && t.completedAt) {
    ev.push({ id: `${t.id}-a`, type: 'TICKET_ABSENT', label: 'Visiteur marqué absent', detail: 'Non présenté après l’appel', at: t.completedAt });
  }
  return ev.sort((a, b) => a.at - b.at);
}

function materialize(s: Seed, idx: number, guichets: Guichet[], now: number): QueueTicket {
  const createdAt = Math.round(now - s.minAgo * 60_000);
  const g = s.g ? guichets.find((x) => x.code === s.g) : undefined;
  const t: QueueTicket = {
    id: `tk-${String(idx + 1).padStart(3, '0')}`,
    code: s.code,
    service: s.service,
    extraServices: s.extra ? [s.extra] : [],
    priority: s.priority ?? 'standard',
    status: s.status,
    channel: s.channel ?? 'borne',
    clientName: s.client ?? null,
    clientPhone: s.client ? `+257 79 ${String(310 + ((idx * 7) % 89)).padStart(3, '0')} ${String(100 + ((idx * 137) % 899)).slice(0, 3)}` : null,
    lang: s.lang ?? (idx % 7 === 0 ? 'RN' : idx % 11 === 0 ? 'SW' : 'FR') as Language,
    hasAppointment: Boolean(s.rdv),
    appointmentTime: s.rdv ? formatClock(createdAt - 4 * 60_000) : null,
    notes: s.notes,
    guichetId: g?.id ?? null,
    createdAt,
    calledAt: s.calledIn != null ? Math.round(createdAt + s.calledIn * 60_000) : null,
    servingAt: s.servingIn != null ? Math.round(createdAt + s.servingIn * 60_000) : null,
    completedAt: s.endIn != null ? Math.round(createdAt + s.endIn * 60_000) : null,
    events: [],
  };
  t.events = buildEvents(t, g?.code ?? null, g?.agentName);
  return t;
}

export function buildDemoTickets(branch: Branch, guichets: Guichet[], services: string[], now: number): QueueTicket[] {
  return buildSeedList(branch.id, services, guichets).map((s, idx) => materialize(s, idx, guichets, now));
}

/** Recale tous les timestamps après hydratation pour afficher les vraies heures de la journée. */
export function rebaseTicketTimestamps(tickets: QueueTicket[], delta: number): QueueTicket[] {
  if (!delta) return tickets;
  const shift = (v: number | null) => (v == null ? null : v + delta);
  return tickets.map((t) => {
    const createdAt = t.createdAt + delta;
    return {
      ...t,
      createdAt,
      calledAt: shift(t.calledAt),
      servingAt: shift(t.servingAt),
      completedAt: shift(t.completedAt),
      appointmentTime: t.appointmentTime ? formatClock(createdAt - 4 * 60_000) : null,
      events: t.events.map((e) => ({ ...e, at: e.at + delta })),
    };
  });
}

export function nextCodeForService(service: string, priority: PriorityLevel, tickets: QueueTicket[]): string {
  const prefix = getTicketPrefix(service, priority);
  let max = 0;
  for (const t of tickets) {
    if (!t.code.startsWith(`${prefix}-`)) continue;
    const n = Number.parseInt(t.code.slice(prefix.length + 1), 10);
    if (!Number.isNaN(n) && n > max) max = n;
  }
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}
