import type { TicketStatus } from '@/types/tonde';
import type { Guichet, QueueTicket } from '../queue/queue-types';
import { compareCallOrder, getQueueWaitMs } from '../queue/queue-utils';

export type DashboardPeriod = 'jour' | 'semaine' | 'mois';

export interface AffluencePoint {
  label: string;
  fullLabel: string;
  current: number;
  previous: number;
}

export const PERIOD_META: Record<DashboardPeriod, {
  tab: string;
  unit: string;
  compareLabel: string;
  legendCurrent: string;
  legendPrevious: string;
}> = {
  jour: {
    tab: 'Jour',
    unit: 'tickets créés sur la journée',
    compareLabel: 'Comparer à la veille',
    legendCurrent: 'Aujourd’hui',
    legendPrevious: 'Hier',
  },
  semaine: {
    tab: 'Semaine',
    unit: 'tickets sur 7 jours',
    compareLabel: 'Comparer à la semaine précédente',
    legendCurrent: 'Cette semaine',
    legendPrevious: 'Semaine préc.',
  },
  mois: {
    tab: 'Mois',
    unit: 'tickets sur 30 jours',
    compareLabel: 'Comparer au mois précédent',
    legendCurrent: 'Ce mois',
    legendPrevious: 'Mois préc.',
  },
};

const JOUR_LABELS = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const JOUR_CURRENT = [16, 31, 49, 67, 82, 61, 43, 38, 59, 73, 56, 30];
const JOUR_PREVIOUS = [13, 26, 44, 61, 70, 55, 39, 34, 51, 65, 50, 27];

const SEMAINE_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const SEMAINE_CURRENT = [368, 402, 384, 425, 468, 176, 0];
const SEMAINE_PREVIOUS = [341, 378, 390, 396, 441, 162, 0];

/** Profils déterministes (zéro Math.random / Date.now au module) : SSR === client. */
export function getAffluenceSeries(period: DashboardPeriod): { points: AffluencePoint[]; total: number; peakLabel: string } {
  const points: AffluencePoint[] = period === 'jour'
    ? JOUR_LABELS.map((label, i) => ({ label, fullLabel: `Créneau de ${label}`, current: JOUR_CURRENT[i], previous: JOUR_PREVIOUS[i] }))
    : period === 'semaine'
      ? SEMAINE_LABELS.map((label, i) => ({ label, fullLabel: label, current: SEMAINE_CURRENT[i], previous: SEMAINE_PREVIOUS[i] }))
      : Array.from({ length: 30 }, (_, i) => {
          const dow = i % 7;
          const base = dow === 6 ? 8 : dow === 5 ? 96 : 350;
          const current = Math.max(0, base + Math.round(Math.sin(i * 1.7) * 26 + Math.cos(i * 0.6) * 14));
          return {
            label: `${i + 1}`,
            fullLabel: `Jour ${i + 1}`,
            current,
            previous: Math.max(0, Math.round(current * 0.92 + Math.sin(i * 0.9) * 10)),
          };
        });
  const total = points.reduce((acc, p) => acc + p.current, 0);
  const peak = points.reduce((best, p) => (p.current > best.current ? p : best), points[0]);
  return { points, total, peakLabel: period === 'mois' ? `Jour ${peak.label}` : peak.label };
}

export interface DashboardKpis {
  doneCount: number;
  totalCount: number;
  doneShare: number;
  avgWaitMs: number;
  avgTmtMs: number;
  onlineCount: number;
  pauseCount: number;
  closedCount: number;
  guichetTotal: number;
}

/** Mêmes formules que QueueRailContent pour ne jamais contredire le rail de droite. */
export function computeSessionKpis(tickets: QueueTicket[], guichets: Guichet[], now: number): DashboardKpis {
  const totalCount = tickets.length;
  const doneCount = tickets.filter((t) => t.status === 'DONE').length;
  const avgWaitMs = totalCount ? tickets.reduce((acc, t) => acc + getQueueWaitMs(t, now), 0) / totalCount : 0;
  const servedForTmt = tickets.filter((t) => t.servingAt && (t.status === 'DONE' || t.status === 'INCOMPLETE' || t.status === 'SERVING'));
  const avgTmtMs = servedForTmt.length
    ? servedForTmt.reduce((acc, t) => acc + ((t.completedAt ?? now) - (t.servingAt ?? now)), 0) / servedForTmt.length
    : 0;
  return {
    doneCount,
    totalCount,
    doneShare: totalCount ? Math.round((doneCount / totalCount) * 100) : 0,
    avgWaitMs,
    avgTmtMs,
    onlineCount: guichets.filter((g) => g.state === 'online').length,
    pauseCount: guichets.filter((g) => g.state === 'pause').length,
    closedCount: guichets.filter((g) => g.state === 'closed').length,
    guichetTotal: guichets.length,
  };
}

export function sparklinePoints(values: number[], width = 64, height = 24): string {
  if (!values.length) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((v, i) => {
      const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * (width - 4) + 2;
      const y = height - 2 - ((v - min) / span) * (height - 5);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function selectOverviewTickets(tickets: QueueTicket[], statusFilter: TicketStatus | 'ALL'): QueueTicket[] {
  if (statusFilter !== 'ALL') {
    const rows = tickets.filter((t) => t.status === statusFilter);
    const sorted = statusFilter === 'WAITING' ? rows.sort(compareCallOrder) : rows.sort((a, b) => b.createdAt - a.createdAt);
    return sorted.slice(0, 8);
  }
  // Tri figé hors `now` : les lignes ne sautent pas sous la souris chaque seconde.
  const waiting = tickets.filter((t) => t.status === 'WAITING').sort(compareCallOrder);
  const inFlow = tickets
    .filter((t) => t.status === 'CALLED' || t.status === 'SERVING')
    .sort((a, b) => (a.calledAt ?? a.createdAt) - (b.calledAt ?? b.createdAt));
  return [...waiting, ...inFlow].slice(0, 8);
}
