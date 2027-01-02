import type { Branch, SlaThresholds } from '@/types/tonde';

export type AnalyticsPeriod = 'today' | 'yesterday' | '7d' | '30d';

export const PERIOD_LABELS: Record<AnalyticsPeriod, string> = {
  today: 'Aujourd’hui',
  yesterday: 'Hier',
  '7d': '7 derniers jours',
  '30d': '30 derniers jours',
};

export interface AnalyticsKpi {
  key: string;
  value: string;
  label: string;
  sub: string;
  delta: string;
  good: boolean;
}

export interface AgencyPerfRow {
  id: string;
  code: string;
  name: string;
  tickets: number;
  awtSeconds: number;
  ahtSeconds: number;
  noShow: number;
  slaRate: number;
  satisfaction: number;
}

export interface AnalyticsData {
  kpis: AnalyticsKpi[];
  affluence: { label: string; created: number; served: number; prev: number }[];
  totalCreated: number;
  slaScore: number;
  slaBuckets: { range: string; count: number; over: boolean }[];
  agencyRows: AgencyPerfRow[];
  services: { name: string; volume: number; pct: number }[];
  hourly: { hour: string; created: number; served: number; awt: number }[];
  satisfaction: { stars: number; pct: number }[];
  avgSatisfaction: number;
  reviewCount: number;
}

export function formatSecondsFr(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${String(rem).padStart(2, '0')}s`;
}

const PERIOD_CONFIG: Record<AnalyticsPeriod, { days: number; factor: number; seed: number; n: number }> = {
  today: { days: 1, factor: 1, seed: 3, n: 12 },
  yesterday: { days: 1, factor: 0.94, seed: 7, n: 12 },
  '7d': { days: 7, factor: 6.4, seed: 11, n: 7 },
  '30d': { days: 30, factor: 26, seed: 19, n: 6 },
};

const SERVICE_NAMES = [
  'Retrait caisse', 'Ouverture de compte', 'Dépôt espèces',
  'Virements', 'Prêts & Crédit', 'VIP Conseil',
];

export function buildAnalyticsData(
  period: AnalyticsPeriod,
  selectedBranchIds: string[],
  branches: Branch[],
  sla: SlaThresholds,
  lockBranchId?: string,
): AnalyticsData {
  const allowed = lockBranchId ? branches.filter((b) => b.id === lockBranchId) : branches;
  const scope = selectedBranchIds.length
    ? allowed.filter((b) => selectedBranchIds.includes(b.id))
    : allowed;
  const effective = scope.length ? scope : allowed;
  const scopeCounters = effective.reduce((s, b) => s + b.countersCount, 0);

  const cfg = PERIOD_CONFIG[period];
  const avg = (fn: (b: Branch) => number) =>
    effective.reduce((s, b) => s + fn(b), 0) / Math.max(1, effective.length);

  const awtSec = avg((b) => b.avgWaitMinutes) * 60 + (cfg.seed % 5) * 7;
  const ahtSec = avg((b) => b.avgHandleMinutes) * 60 + (cfg.seed % 4) * 11;
  const noShow = avg((b) => b.noShowRate);
  const prevAwt = awtSec * (period === '30d' ? 1.19 : 1.12);
  const prevAht = ahtSec * 1.08;
  const prevNoShow = noShow + 0.7;
  const baseDailyTickets = Math.round(effective.reduce((s, b) => s + b.waitingTickets, 0) * 13 + scopeCounters * 95);
  const totalCreated = Math.round(baseDailyTickets * cfg.factor * cfg.factor * 0.02 + baseDailyTickets * cfg.factor * 0.16);
  const prevCreated = Math.round(totalCreated / 1.14);

  const kpis: AnalyticsKpi[] = [
    {
      key: 'created', value: totalCreated.toLocaleString('fr-FR'), label: 'Tickets créés',
      sub: `${effective.length} agence${effective.length > 1 ? 's' : ''} · ${PERIOD_LABELS[period]}`,
      delta: `${totalCreated >= prevCreated ? '+' : ''}${(((totalCreated - prevCreated) / Math.max(1, prevCreated)) * 100).toFixed(1).replace('.', ',')} %`,
      good: totalCreated >= prevCreated,
    },
    {
      key: 'awt', value: formatSecondsFr(awtSec), label: 'Temps d’attente moyen (AWT)',
      sub: `Objectif ≤ ${sla.maxWaitMinutes} min`,
      delta: `${(((awtSec - prevAwt) / prevAwt) * 100).toFixed(1).replace('.', ',')} %`, good: awtSec <= prevAwt,
    },
    {
      key: 'aht', value: formatSecondsFr(ahtSec), label: 'Temps de traitement (AHT)',
      sub: `Objectif ≤ ${sla.maxHandleMinutes} min`,
      delta: `${(((ahtSec - prevAht) / prevAht) * 100).toFixed(1).replace('.', ',')} %`, good: ahtSec <= prevAht,
    },
    {
      key: 'noshow', value: `${noShow.toFixed(1).replace('.', ',')} %`, label: 'Taux d’absence (No-show)',
      sub: `Tolérance max ${sla.maxNoShowPercent} %`,
      delta: `${(noShow - prevNoShow >= 0 ? '+' : '−') + Math.abs(noShow - prevNoShow).toFixed(1).replace('.', ',')} pt`, good: noShow <= prevNoShow,
    },
  ];

  const affluence = Array.from({ length: cfg.n }, (_, i) => {
    const label = period === 'today' || period === 'yesterday' ? `${String(7 + i).padStart(2, '0')}h` : period === '7d' ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][i] : `Sem. ${i * 5 + 1}`;
    const wave = [0.8, 1.05, 0.95, 1.18, 1.28, 0.62, 0.75, 1.0, 1.12, 0.9, 1.04, 0.88][i % 12];
    const created = Math.max(5, Math.round((totalCreated / cfg.n) * wave));
    const served = Math.max(4, Math.round(created * (0.86 + ((i + cfg.seed) % 5) * 0.025)));
    const prev = Math.max(4, Math.round(created * 0.9));
    return { label, created, served, prev };
  });

  const slaScore = Math.min(99, Math.max(68, Math.round(100 - awtSec / 60 * 2.2 + 2)));
  const bucketShares = [0.26, 0.29, 0.21, 0.16, 0.08];
  const slaBuckets = [
    { range: '0–5 min', max: 5 },
    { range: '5–10 min', max: 10 },
    { range: '10–15 min', max: 15 },
    { range: '15–30 min', max: 30 },
    { range: '> 30 min', max: Infinity },
  ].map((b, i) => ({
    range: b.range,
    count: Math.round(totalCreated * bucketShares[i]),
    over: [0, 5, 10, 15, 30][i] >= sla.maxWaitMinutes,
  }));

  let ticketSum = 0;
  const agencyRows: AgencyPerfRow[] = [...effective].sort((a, b) => a.avgWaitMinutes - b.avgWaitMinutes).map((b, i, arr) => {
    const tickets = i === arr.length - 1 ? Math.max(0, totalCreated - ticketSum) : Math.max(1, Math.round(totalCreated * (b.countersCount / Math.max(1, scopeCounters))));
    ticketSum += tickets;
    return {
    id: b.id, code: b.code, name: b.name, tickets, awtSeconds: b.avgWaitMinutes * 60 + (b.code.charCodeAt(0) % 9) * 4, ahtSeconds: b.avgHandleMinutes * 60 + 25,
    noShow: b.noShowRate, slaRate: Math.min(99, Math.max(70, Math.round(100 - b.avgWaitMinutes * 2.1))), satisfaction: b.satisfaction,
    };
  });

  const weights = [0.31, 0.14, 0.24, 0.12, 0.12, 0.07];
  const services = SERVICE_NAMES.map((name, i) => ({ name, volume: Math.round(totalCreated * weights[i] * 0.94), pct: Math.round(weights[i] * 94) }));
  const maxSvc = services.reduce((s, x) => s + x.volume, 0);
  services.forEach((s) => { s.pct = Math.round((s.volume / Math.max(1, maxSvc)) * 100); });

  const hourly = Array.from({ length: 12 }, (_, i) => {
    const wave = [0.85, 1.15, 1.3, 1.1, 0.92, 0.88, 0.74, 0.95, 1.22, 1.14, 0.9, 0.65][i];
    const baseHour = Math.max(6, Math.round((totalCreated / cfg.n / 10) * wave));
    return {
      hour: `${String(7 + i).padStart(2, '0')}h`,
      created: baseHour,
      served: Math.round(baseHour * 0.9),
      awt: Math.max(3, Math.round((awtSec / 60) * (0.75 + wave * 0.25))),
    };
  });

  const satisfaction = [
    { stars: 5, pct: 66 }, { stars: 4, pct: 22 }, { stars: 3, pct: 7 }, { stars: 2, pct: 3 }, { stars: 1, pct: 2 },
  ];
  const reviewCount = Math.max(24, Math.round(totalCreated * 0.14));
  const avgSatisfaction = avg((b) => b.satisfaction);

  return {
    kpis, affluence, totalCreated, slaScore, slaBuckets, agencyRows,
    services, hourly, satisfaction, avgSatisfaction, reviewCount,
  };
}

export function exportAnalyticsCsv(data: AnalyticsData, periodLabel: string): void {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [
    ['Indicateur', 'Valeur', 'Période'].map(esc).join(';'),
    ...data.kpis.map((k) => [k.label, k.value, periodLabel].map(esc).join(';')),
    '',
    ['Code', 'Agence', 'Tickets', 'AWT', 'AHT', 'No-show %', 'SLA %', 'Satisfaction'].map(esc).join(';'),
    ...data.agencyRows.map((r) => [
      r.code, r.name, r.tickets, formatSecondsFr(r.awtSeconds), formatSecondsFr(r.ahtSeconds),
      `${r.noShow.toFixed(1)} %`, `${r.slaRate} %`, r.satisfaction.toFixed(1),
    ].map(esc).join(';')),
  ];
  const blob = new Blob([`﻿${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `analytics-tonde-${periodLabel.replace(/\s+/g, '-').toLowerCase()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
