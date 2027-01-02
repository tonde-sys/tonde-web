import { z } from 'zod';
import type { Branch } from '@/types/tonde';
import { BRANCH_COORDS } from '@/components/admin/dashboard/map-constants';
import {
  BRANCH_STATUS_META,
  type LocationFilters,
  type LocationSortKey,
} from './locations-types';

export const branchFormSchema = z.object({
  name: z.string().trim().min(3, 'Le nom de l’agence doit contenir au moins 3 caractères.'),
  code: z.string().regex(/^[A-Z]{3}-\d{3}$/, 'Format attendu : AAA-000 (ex. BUJ-003), en majuscules.'),
  city: z.string().trim().min(2, 'La ville est requise.'),
  address: z.string().trim().min(5, 'L’adresse complète est requise.'),
  manager: z.string().trim().min(3, 'Le nom du responsable est requis.'),
  phone: z.string().trim().min(6, 'Le numéro de téléphone est requis.'),
  countersCount: z.string().regex(/^\d+$/, 'Nombre entier requis.').refine(
    (v) => Number(v) >= 1 && Number(v) <= 40,
    'Entre 1 et 40 guichets.',
  ),
  weekdays: z.string().trim().min(3, 'Précisez les horaires de semaine.'),
  saturday: z.string().trim().min(3, 'Précisez les horaires du samedi.'),
  servicesRaw: z.string().refine(
    (v) => v.split(',').map((s) => s.trim()).filter(Boolean).length >= 1,
    'Indiquez au moins un service séparé par une virgule.',
  ),
});

export const scheduleSchema = z.object({
  weekdays: z.string().trim().min(3, 'Précisez les horaires de semaine.'),
  saturday: z.string().trim().min(3, 'Précisez les horaires du samedi.'),
  sunday: z.string().trim().min(3, 'Précisez les horaires du dimanche (ex. Fermé).'),
});

export type BranchFormValues = z.infer<typeof branchFormSchema>;

export function branchToFormValues(b?: Branch): BranchFormValues {
  return {
    name: b?.name ?? '',
    code: b?.code ?? '',
    city: b?.city ?? 'Bujumbura',
    address: b?.address ?? '',
    manager: b?.manager ?? '',
    phone: b?.phone ?? '+257 ',
    countersCount: String(b?.countersCount ?? 6),
    weekdays: b?.schedule.weekdays ?? '07:30 – 17:30',
    saturday: b?.schedule.saturday ?? '08:00 – 12:00',
    servicesRaw: b?.services.join(', ') ?? 'Ouverture de compte, Retrait caisse, Dépôt espèces',
  };
}

export function formValuesToBranchPatch(values: BranchFormValues, sunday = 'Fermé') {
  return {
    name: values.name.trim(),
    code: values.code.trim(),
    city: values.city.trim(),
    address: values.address.trim(),
    manager: values.manager.trim(),
    phone: values.phone.trim(),
    countersCount: Number(values.countersCount),
    services: values.servicesRaw.split(',').map((s) => s.trim()).filter(Boolean),
    schedule: {
      weekdays: values.weekdays.trim(),
      saturday: values.saturday.trim(),
      sunday,
    },
  };
}

export function getBranchCoords(b: Branch): [number, number] {
  const known = BRANCH_COORDS[b.code];
  if (known) return known;
  let hash = 0;
  for (let i = 0; i < b.code.length; i += 1) hash = (hash * 31 + b.code.charCodeAt(i)) >>> 0;
  return [-3.3822 + ((hash % 80) - 40) / 400, 29.3622 + ((hash % 61) - 30) / 400];
}

export function getBranchShortLabel(b: Branch): string {
  return b.name.replace('Banque de la République — ', '').replace('Agence ', '');
}

const AGENT_NAMES = [
  'J.-B. Ndayishimiye', 'M. Niyonzima', 'P. Nsengimana', 'C. Uwase',
  'A. Hakizimana', 'D. Nkurunziza', 'S. Murekatete', 'E. Bizimana',
];

export interface GuichetRow {
  id: string;
  label: string;
  agent: string;
  status: 'online' | 'pause' | 'closed';
  ticket: string;
  service: string;
}

export function getGuichetRows(b: Branch): GuichetRow[] {
  return Array.from({ length: b.countersCount }, (_, i): GuichetRow => {
    const status: GuichetRow['status'] = i >= b.activeCounters ? 'closed' : i % 4 === 3 ? 'pause' : 'online';
    return {
      id: `${b.id}-g-${i + 1}`,
      label: `G-${String(i + 1).padStart(2, '0')}`,
      agent: AGENT_NAMES[i % AGENT_NAMES.length],
      status,
      ticket: status === 'online' ? `B-${String(41 + i).padStart(3, '0')}` : '—',
      service: b.services[i % Math.max(1, b.services.length)] ?? 'Accueil',
    };
  });
}

export function getWeeklyAffluence(b: Branch, weekOffset = 0) {
  const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const seed = b.code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const factor = weekOffset === 0 ? 1 : 1.12;
  return days.map((day, i) => {
    const base = (b.waitingTickets * 5 + b.activeCounters * 14 + seed) % 90 + 40;
    const wave = [0.85, 1.05, 0.95, 1.15, 1.25, 0.6, 0.1][i];
    const current = Math.round(base * wave * factor);
    return { day, current, previous: Math.round(current * 0.88) };
  });
}

export function hasActiveLocationFilters(f: LocationFilters): boolean {
  return Boolean(f.search.trim() || f.cities.length || f.statuses.length);
}

export function filterAndSortBranches(
  branches: Branch[],
  filters: LocationFilters,
  sortKey: LocationSortKey,
  sortDir: 'asc' | 'desc',
  lockBranchId?: string,
  preset?: 'sla' | 'busy',
  slaMaxMinutes = 15,
): Branch[] {
  const q = filters.search.trim().toLowerCase();
  const list = branches.filter((b) => {
    if (lockBranchId && b.id !== lockBranchId) return false;
    if (filters.view !== 'all' && b.status !== filters.view) return false;
    if (filters.statuses.length && !filters.statuses.includes(b.status)) return false;
    if (filters.cities.length && !filters.cities.includes(b.city)) return false;
    if (preset === 'sla' && !(b.status === 'active' && b.avgWaitMinutes > slaMaxMinutes)) return false;
    if (preset === 'busy' && b.waitingTickets < 20) return false;
    if (q && ![b.name, b.code, b.city, b.manager, b.address].some((s) => s.toLowerCase().includes(q))) return false;
    return true;
  });
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    if (sortKey === 'name') return a.name.localeCompare(b.name, 'fr') * dir;
    if (sortKey === 'waiting') return (a.waitingTickets - b.waitingTickets) * dir;
    if (sortKey === 'awt') return (a.avgWaitMinutes - b.avgWaitMinutes) * dir;
    return (a.activeCounters / a.countersCount - b.activeCounters / b.countersCount) * dir;
  });
}

export function exportBranchesCsv(list: Branch[]): void {
  const header = ['Code', 'Nom', 'Ville', 'Adresse', 'Statut', 'Guichets actifs', 'Guichets totaux', 'Services', 'En attente', 'AWT (min)', 'No-show (%)', 'Responsable', 'Téléphone'];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = list.map((b) => [
    b.code, b.name, b.city, b.address, BRANCH_STATUS_META[b.status].label,
    b.activeCounters, b.countersCount, b.services.join(' | '), b.waitingTickets,
    b.avgWaitMinutes, b.noShowRate, b.manager, b.phone,
  ].map(esc).join(';'));
  const blob = new Blob([`﻿${header.map(esc).join(';')}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agences-tonde-demo.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
