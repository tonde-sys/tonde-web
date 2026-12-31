import type { Language, PriorityLevel, TicketStatus } from '@/types/tonde';
import type { Guichet, TicketChannel } from './queue-types';

export interface Seed {
  code: string;
  service: string;
  status: TicketStatus;
  minAgo: number;
  priority?: PriorityLevel;
  channel?: TicketChannel;
  client?: string | null;
  g?: string;
  calledIn?: number;
  servingIn?: number;
  endIn?: number;
  rdv?: boolean;
  notes?: string;
  lang?: Language;
  extra?: string;
}

export function buildSeedList(
  branchId: string,
  services: string[],
  guichets: Guichet[],
): Seed[] {
  const find = (kw: string) => services.find((s) => s.toLowerCase().includes(kw));
  const sRetrait = find('retrait') ?? services[0];
  const sOuverture = find('ouverture') ?? services[0];
  const sPret = find('prêt') ?? find('crédit') ?? sOuverture;
  const sVip = find('vip') ?? services[services.length - 1];
  const sDepot = find('dépôt') ?? sRetrait;
  const sMobile = find('mobile') ?? services[0];
  const sVirement = find('virement') ?? find('change') ?? sRetrait;
  const isHQ = branchId === '1';
  const onlineFor = (service: string, fallbackCode: string): string | undefined => {
    if (isHQ) return fallbackCode;
    return (guichets.find((g) => g.state === 'online' && g.services.includes(service)) ?? guichets.find((g) => g.state === 'online'))?.code;
  };

  const active: Seed[] = [
    { code: 'U-009', service: sPret, status: 'SERVING', minAgo: 10, priority: 'urgent', client: 'Patrick Ndayisaba', channel: 'borne', g: onlineFor(sPret, 'G-01'), calledIn: 3.8, servingIn: 5.8 },
    { code: 'A-039', service: sRetrait, status: 'SERVING', minAgo: 21, client: null, g: onlineFor(sRetrait, 'G-02'), calledIn: 7, servingIn: 8.5 },
    { code: 'A-042', service: sRetrait, status: 'CALLED', minAgo: 7, client: 'Espérance Niyonzima', channel: 'mobile', g: onlineFor(sRetrait, 'G-03'), calledIn: 6.3 },
    { code: 'C-118', service: sOuverture, status: 'SERVING', minAgo: 12, priority: 'priority', client: 'Alain Hakizimana', channel: 'rdv', rdv: true, g: onlineFor(sOuverture, 'G-05'), calledIn: 8, servingIn: 8.7 },
    { code: 'V-014', service: sVip, status: 'CALLED', minAgo: 5, priority: 'vip', client: 'Clarisse Ntakirutimana', channel: 'guichet', g: onlineFor(sVip, 'G-08'), calledIn: 4 },
  ];

  const waiting: Seed[] = [
    { code: 'A-043', service: sRetrait, status: 'WAITING', minAgo: 3.5, client: 'Dieudonné Nsabimana' },
    { code: 'A-044', service: sDepot, status: 'WAITING', minAgo: 4.2, client: null, channel: 'mobile' },
    { code: 'C-119', service: sOuverture, status: 'WAITING', minAgo: 6, client: 'Béatrice Uwimana', channel: 'mobile', lang: 'RN' },
    { code: 'M-027', service: sMobile, status: 'WAITING', minAgo: 8, client: 'Sylvie Nkurikiye' },
    { code: 'A-045', service: sVirement, status: 'WAITING', minAgo: 11, client: null },
    { code: 'A-038', service: sRetrait, status: 'WAITING', minAgo: 24, client: null },
    { code: 'V-015', service: sVip, status: 'WAITING', minAgo: 16, priority: 'vip', client: 'Alain Sindayigaya', channel: 'guichet' },
    { code: 'U-010', service: sRetrait, status: 'WAITING', minAgo: 13, priority: 'urgent', client: 'Marie-Claire N.', lang: 'RN' },
    { code: 'C-121', service: sOuverture, status: 'WAITING', minAgo: 18, priority: 'priority', client: 'Théophile Bigirimana' },
    { code: 'M-028', service: sMobile, status: 'WAITING', minAgo: 5, client: 'Josiane Iradukunda', channel: 'mobile', extra: sRetrait },
    { code: 'A-046', service: sRetrait, status: 'WAITING', minAgo: 2, client: null },
    { code: 'A-047', service: sDepot, status: 'WAITING', minAgo: 9, priority: 'priority', client: 'Emmanuel Nzeyimana', channel: 'rdv', rdv: true },
    { code: 'C-122', service: sOuverture, status: 'WAITING', minAgo: 1.2, client: 'Grace Ntibagirirwa', channel: 'mobile' },
    { code: 'A-048', service: sVirement, status: 'WAITING', minAgo: 7, client: null, lang: 'SW' },
    { code: 'A-049', service: sRetrait, status: 'WAITING', minAgo: 4, client: 'Innocent Havyarimana', channel: 'guichet' },
  ];

  const closed: Seed[] = [
    { code: 'A-035', service: sRetrait, status: 'DONE', minAgo: 42, client: 'Jeanne Niyonsaba', g: 'G-02', calledIn: 9, servingIn: 10.5, endIn: 17 },
    { code: 'C-115', service: sOuverture, status: 'DONE', minAgo: 55, client: 'Pacifique Ndayisenga', channel: 'rdv', rdv: true, g: 'G-05', calledIn: 5, servingIn: 6.5, endIn: 15 },
    { code: 'A-036', service: sRetrait, status: 'DONE', minAgo: 68, client: null, g: 'G-03', calledIn: 12, servingIn: 13.2, endIn: 19.5 },
    { code: 'M-024', service: sMobile, status: 'DONE', minAgo: 74, client: 'Mireille Nshimirimana', channel: 'mobile', g: 'G-03', calledIn: 11, servingIn: 12, endIn: 17 },
    { code: 'V-013', service: sVip, status: 'DONE', minAgo: 82, priority: 'vip', client: 'Gérard Bizimana', channel: 'guichet', g: 'G-08', calledIn: 4, servingIn: 5, endIn: 22 },
    { code: 'A-037', service: sVirement, status: 'DONE', minAgo: 95, client: 'Sylvain Hatungimana', g: 'G-03', calledIn: 14, servingIn: 15.5, endIn: 23 },
    { code: 'C-116', service: sOuverture, status: 'DONE', minAgo: 104, client: null, g: 'G-01', calledIn: 8, servingIn: 9, endIn: 18 },
    { code: 'U-008', service: sPret, status: 'DONE', minAgo: 118, priority: 'urgent', client: 'Léonidas Ciza', g: 'G-01', calledIn: 2, servingIn: 3, endIn: 12 },
    { code: 'A-040', service: sRetrait, status: 'ABSENT', minAgo: 38, client: 'Roger Niyongabo', g: 'G-02', calledIn: 15, endIn: 19 },
    { code: 'C-117', service: sOuverture, status: 'ABSENT', minAgo: 63, client: null, g: 'G-05', calledIn: 14, endIn: 18 },
    { code: 'M-025', service: sMobile, status: 'ABSENT', minAgo: 88, client: 'Léonie Irankunda', channel: 'mobile', g: 'G-03', calledIn: 20, endIn: 24 },
    { code: 'C-114', service: sOuverture, status: 'INCOMPLETE', minAgo: 132, client: 'Samuel Nkurunziza', g: 'G-05', calledIn: 7, servingIn: 8.5, endIn: 15, notes: 'Justificatif de domicile manquant — pièce à représenter.' },
    { code: 'C-113', service: sOuverture, status: 'INCOMPLETE', minAgo: 156, client: 'Chantal Iradukunda', g: 'G-01', calledIn: 6, servingIn: 7.5, endIn: 14, notes: 'Pièce d’identité expirée — renouvellement requis.' },
  ];

  return [...active, ...waiting, ...closed];
}
