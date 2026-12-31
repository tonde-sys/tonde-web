import type { SlaThresholds } from '@/types/tonde';
import type { Guichet, QueueTicket } from '../queue/queue-types';
import { compareCallOrder } from '../queue/queue-utils';

export type AlertTone = 'critical' | 'warning' | 'info';

export const ALERT_TONE_DOT: Record<AlertTone, string> = {
  critical: '#F43F5E',
  warning: '#D97706',
  info: '#6C47FF',
};

export type AlertTarget =
  | { kind: 'ticket'; ticketId: string }
  | { kind: 'guichet'; guichetId: string };

export interface DashboardAlert {
  key: string;
  tone: AlertTone;
  message: string;
  at: number;
  target: AlertTarget;
}

/** Alertes dérivées de l'état de session courant (aucun endpoint simulé). */
export function buildDashboardAlerts(
  tickets: QueueTicket[],
  guichets: Guichet[],
  sla: SlaThresholds,
  now: number,
): DashboardAlert[] {
  const slaMs = sla.maxWaitMinutes * 60_000;
  const overdue: DashboardAlert[] = tickets
    .filter((t) => t.status === 'WAITING' && now - t.createdAt > slaMs)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, 2)
    .map((t) => ({
      key: `sla-${t.id}`,
      tone: 'critical',
      message: `Seuil d’attente dépassé : ${t.code} (${t.service})`,
      at: t.createdAt + slaMs,
      target: { kind: 'ticket', ticketId: t.id },
    }));

  const pauses: DashboardAlert[] = guichets
    .filter((g) => g.state === 'pause')
    .map((g) => ({
      key: `pause-${g.id}`,
      tone: 'warning',
      message: `${g.code} en pause — ${g.agentName}`,
      at: now - 6 * 60_000,
      target: { kind: 'guichet', guichetId: g.id },
    }));

  const priorityWaiting: DashboardAlert[] = tickets
    .filter((t) => t.status === 'WAITING' && (t.priority === 'urgent' || t.priority === 'vip'))
    .sort(compareCallOrder)
    .slice(0, 1)
    .map((t) => ({
      key: `prio-${t.id}`,
      tone: 'info',
      message: `Prioritaire en file : ${t.code} · ${t.priority === 'urgent' ? 'Urgent' : 'VIP'} (${t.service})`,
      at: now - Math.min(now - t.createdAt, 13 * 60_000),
      target: { kind: 'ticket', ticketId: t.id },
    }));

  const closed: DashboardAlert[] = guichets
    .filter((g) => g.state === 'closed')
    .slice(0, 1)
    .map((g) => ({
      key: `closed-${g.id}`,
      tone: 'info',
      message: `${g.code} fermé — charge répartie sur ${guichets.filter((x) => x.state === 'online').length} guichets ouverts`,
      at: now - 22 * 60_000,
      target: { kind: 'guichet', guichetId: g.id },
    }));

  return [...overdue, ...pauses, ...priorityWaiting, ...closed];
}

export function formatRelativeMinutes(ms: number): string {
  const m = Math.max(0, Math.floor(ms / 60_000));
  if (m < 1) return 'à l’instant';
  if (m < 60) return `il y a ${m} min`;
  return `il y a ${Math.floor(m / 60)} h`;
}
