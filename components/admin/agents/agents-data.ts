import type { Branch } from '@/types/tonde';
import { formatDurationFr } from '../queue/queue-utils';
import type { AgentPermissions, AgentRecord, AgentRole, AgentStatus } from './agents-types';

const BRANCH_SHORT_LABELS: Record<string, string> = {
  'BUJ-001': 'Siège',
  'BUJ-002': 'Rohero',
  'GIT-001': 'Gitega',
  'GOM-001': 'Goma Nord',
  'NGO-001': 'Ngozi',
};

export function getBranchShortLabel(branch: Branch): string {
  return BRANCH_SHORT_LABELS[branch.code] ?? (branch.name.split(' — ').pop() || branch.city || branch.name);
}

export function getBranchGuichetCodes(branch: Branch): string[] {
  const count = Math.min(12, Math.max(1, branch.countersCount || 4));
  return Array.from({ length: count }, (_, i) => `G-${String(i + 1).padStart(2, '0')}`);
}

export function defaultPermissionsForRole(role: AgentRole): AgentPermissions {
  return {
    can_call: true,
    can_transfer: role !== 'agent',
    can_pause: true,
    can_noshow: true,
    can_reports: role !== 'agent',
    can_settings: role === 'admin_agency',
  };
}

type SeedRow = [
  id: string, name: string, branchCode: string, role: AgentRole,
  guichet: string | null, status: AgentStatus, isActive: boolean,
  tickets: number, tmt: number, sat: number, phone: string, hiredAt: string,
];

const SEED_ROWS: SeedRow[] = [
  ['EMP-101', 'Isabelle Muhoza', 'BUJ-001', 'supervisor', 'G-01', 'online', true, 14, 540, 4.8, '+257 79 41 10 21', '14 mars 2023'],
  ['EMP-102', 'Rodrigue Kabura', 'BUJ-001', 'agent', 'G-02', 'online', true, 11, 690, 3.9, '+257 79 42 10 22', '3 juin 2023'],
  ['EMP-103', 'Chantal Ndayishimiye', 'BUJ-001', 'agent', 'G-03', 'online', true, 9, 500, 4.5, '+257 79 43 10 23', '19 juil. 2023'],
  ['EMP-104', 'Eric Bizimana', 'BUJ-001', 'agent', 'G-04', 'offline', true, 4, 0, 4.1, '+257 79 44 10 24', '5 janv. 2024'],
  ['EMP-105', 'Diane Uwera', 'BUJ-001', 'agent', 'G-05', 'online', true, 16, 620, 4.7, '+257 79 45 10 25', '22 févr. 2023'],
  ['EMP-106', 'Patrick Nsengimana', 'BUJ-001', 'agent', 'G-06', 'online', true, 12, 680, 4.2, '+257 79 46 10 26', '8 mai 2023'],
  ['EMP-107', 'Marie Karegeya', 'BUJ-001', 'agent', 'G-07', 'pause', true, 7, 830, 3.7, '+257 79 47 10 27', '11 sept. 2023'],
  ['EMP-108', 'Jean-Claude Minani', 'BUJ-001', 'admin_agency', 'G-08', 'online', true, 8, 580, 4.9, '+257 79 48 10 28', '2 janv. 2022'],
  ['EMP-109', 'Clarisse Niyonzima', 'BUJ-002', 'admin_agency', 'G-01', 'online', true, 13, 580, 4.6, '+257 79 49 11 21', '10 avr. 2023'],
  ['EMP-110', 'Samuel Bizimana', 'BUJ-002', 'agent', 'G-02', 'online', true, 10, 640, 4.0, '+257 79 50 11 22', '17 août 2024'],
  ['EMP-111', 'Grace Nshimirimana', 'BUJ-002', 'agent', 'G-03', 'pause', true, 5, 870, 3.8, '+257 79 51 11 23', '28 nov. 2024'],
  ['EMP-112', 'Thierry Hakizimana', 'GIT-001', 'supervisor', 'G-01', 'online', true, 12, 610, 4.8, '+257 79 52 12 21', '15 févr. 2023'],
  ['EMP-113', 'Solange Iradukunda', 'GIT-001', 'agent', null, 'offline', true, 0, 0, 4.3, '+257 79 53 12 22', '6 janv. 2025'],
  ['EMP-114', 'Pascal Kambale', 'GOM-001', 'admin_agency', 'G-01', 'online', true, 11, 690, 4.4, '+243 99 410 22 10', '9 oct. 2023'],
  ['EMP-115', 'Aline Hakizimana', 'BUJ-001', 'agent', null, 'disabled', false, 0, 0, 2.8, '+257 79 55 10 29', '4 déc. 2023'],
];

function emailFromName(name: string): string {
  const clean = name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z\s]/g, '').toLowerCase().trim();
  return `${clean.split(/\s+/).join('.')}@banque.bi`;
}

export function buildInitialAgents(branches: Branch[]): AgentRecord[] {
  const fallback = branches[0];
  return SEED_ROWS.map(([id, name, code, role, guichet, status, isActive, tickets, tmt, sat, phone, hiredAt], index) => {
    const branch = branches.find((b) => b.code === code) ?? fallback;
    const pool = branch?.services.length ? branch.services : ['Renseignements'];
    const first = pool[index % pool.length];
    const second = pool[(index + 1) % pool.length];
    const services = first === second ? [first] : [first, second];
    const permissions = defaultPermissionsForRole(role);
    if (id === 'EMP-102' || id === 'EMP-106') permissions.can_transfer = true;
    if (!isActive) for (const k of Object.keys(permissions) as (keyof AgentPermissions)[]) permissions[k] = false;
    return {
      id, name, email: emailFromName(name), phone, role,
      branchId: branch?.id ?? '1', services, guichet, status, isActive,
      hiredAt, shiftHours: branch?.schedule.weekdays ?? '07:30 – 17:30',
      ticketsToday: tickets, tmtSeconds: tmt, satisfaction: sat, permissions,
    };
  });
}

export function computeAgentKpis(agents: AgentRecord[], maxHandleMinutes: number) {
  const activeStatuses = agents.map((a) => (a.isActive ? a.status : 'disabled'));
  const online = activeStatuses.filter((s) => s === 'online').length;
  const pause = activeStatuses.filter((s) => s === 'pause').length;
  const offline = activeStatuses.filter((s) => s === 'offline').length;
  const disabled = activeStatuses.filter((s) => s === 'disabled').length;
  const withTmt = agents.filter((a) => a.isActive && a.tmtSeconds > 0);
  const avgTmtSeconds = withTmt.length > 0
    ? withTmt.reduce((sum, a) => sum + a.tmtSeconds, 0) / withTmt.length
    : 0;
  return {
    total: agents.length, online, pause, offline, disabled, avgTmtSeconds,
    tmtLabel: avgTmtSeconds > 0 ? formatDurationFr(avgTmtSeconds * 1000) : '—',
    meetsTarget: avgTmtSeconds > 0 && avgTmtSeconds <= maxHandleMinutes * 60,
  };
}

export function getAgentHourlySeries(agent: AgentRecord, period: 'today' | 'week') {
  const labels = ['09h', '10h', '11h', '12h', '13h', '14h', '15h', '16h'];
  const weights = [0.8, 1.3, 1.5, 0.85, 0.7, 1.2, 1.35, 0.65];
  const hash = agent.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const scale = period === 'week' ? 1.18 : 1;
  const total = agent.ticketsToday * scale;
  const weightSum = weights.reduce((a, b) => a + b, 0);
  return labels.map((h, i) => {
    const raw = (total * weights[i] / weightSum);
    const count = agent.ticketsToday === 0 ? 0 : Math.max(0, Math.round(raw + ((hash + i) % 3 === 0 ? 0.4 : -0.2)));
    const prevFactor = [0.85, 1.12, 0.92, 1.18, 0.88, 1.06, 0.95, 1.15][(i + hash) % 8];
    const prev = agent.ticketsToday === 0 ? 0 : Math.max(0, Math.round(raw * prevFactor));
    return { h, count, prev };
  });
}
