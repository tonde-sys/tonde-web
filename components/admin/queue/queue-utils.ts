'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import {
  ArrowLeftRight, Banknote, FileText, Info, Landmark, Layers, Smartphone, Star, Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { PriorityLevel } from '@/types/tonde';
import {
  PRIORITY_WEIGHT, type Guichet, type QueueFilters, type QueueTicket, type SavedView,
} from './queue-types';

/** Horloge de base fixe : HTML SSR et 1er rendu client strictement identiques (zéro mismatch #418). */
export const DEMO_BASE_TIME = 1767225600000;

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState<number>(DEMO_BASE_TIME);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function formatClock(ts: number): string {
  return format(new Date(ts), 'HH:mm');
}

export function formatClockSeconds(ts: number): string {
  return format(new Date(ts), 'HH:mm:ss');
}

/** mm:ss (ou h:mm:ss au-delà d'une heure) — style chrono Mote tabulaire. */
export function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** « 12m 04s » — ligne Total / récapitulatifs du drawer. */
export function formatDurationFr(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function getQueueWaitMs(t: QueueTicket, now: number): number {
  const end = t.calledAt ?? t.completedAt ?? now;
  return Math.max(0, end - t.createdAt);
}

/** Temps depuis l'appel (pour CALLED / SERVING). */
export function getSinceCallMs(t: QueueTicket, now: number): number {
  return Math.max(0, now - (t.calledAt ?? t.servingAt ?? t.createdAt));
}

export function getServiceMs(t: QueueTicket, now: number): number | null {
  if (t.status !== 'SERVING') return null;
  return Math.max(0, now - (t.servingAt ?? t.calledAt ?? t.createdAt));
}

export function compareCallOrder(a: QueueTicket, b: QueueTicket): number {
  const pw = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  return pw !== 0 ? pw : a.createdAt - b.createdAt;
}

export function getTicketPrefix(service: string, priority: PriorityLevel): string {
  if (priority === 'urgent') return 'U';
  const s = service.toLowerCase();
  if (s.includes('vip')) return 'V';
  if (s.includes('ouverture') || s.includes('prêt') || s.includes('pret') || s.includes('crédit') || s.includes('credit') || s.includes('microcrédit')) return 'C';
  if (s.includes('mobile') || s.includes('renseignement')) return 'M';
  if (s.includes('retrait') || s.includes('dépôt') || s.includes('depot') || s.includes('virement') || s.includes('change') || s.includes('caisse')) return 'A';
  return 'R';
}

export function getServiceIcon(service: string): LucideIcon {
  const s = service.toLowerCase();
  if (s.includes('vip')) return Star;
  if (s.includes('retrait')) return Banknote;
  if (s.includes('dépôt') || s.includes('depot')) return Wallet;
  if (s.includes('virement') || s.includes('change')) return ArrowLeftRight;
  if (s.includes('ouverture')) return FileText;
  if (s.includes('prêt') || s.includes('pret') || s.includes('crédit') || s.includes('credit')) return Landmark;
  if (s.includes('mobile')) return Smartphone;
  if (s.includes('renseignement')) return Info;
  return Layers;
}

export function getPositionInQueue(ticket: QueueTicket, all: QueueTicket[]): number | null {
  if (ticket.status !== 'WAITING') return null;
  const queue = all
    .filter((t) => t.status === 'WAITING' && t.service === ticket.service)
    .sort(compareCallOrder);
  const idx = queue.findIndex((t) => t.id === ticket.id);
  return idx >= 0 ? idx + 1 : null;
}

export function maskPhone(phone: string | null): string {
  if (!phone) return 'Non renseigné';
  const digits = phone.replace(/\D/g, '');
  return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} •• •• ${digits.slice(-2)}`;
}

export function getActiveTicketForGuichet(tickets: QueueTicket[], guichetId: string): QueueTicket | undefined {
  return tickets.find((t) => t.guichetId === guichetId && (t.status === 'CALLED' || t.status === 'SERVING'));
}

export function filterTickets(
  tickets: QueueTicket[],
  filters: QueueFilters,
  savedViews: SavedView[],
  slaMs: number,
  now: number,
): QueueTicket[] {
  const custom = savedViews.find((v) => v.id === filters.view);
  const q = filters.search.trim().toLowerCase();
  return tickets.filter((t) => {
    if (!custom) {
      if (filters.view !== 'ALL' && t.status !== filters.view) return false;
    } else if (custom.preset === 'vip-urgent') {
      if (!(t.priority === 'vip' || t.priority === 'urgent') || !(t.status === 'WAITING' || t.status === 'CALLED')) return false;
    } else if (custom.preset === 'sla') {
      if (!(t.status === 'WAITING' && now - t.createdAt > slaMs)) return false;
    } else if (custom.preset === 'rdv') {
      if (!t.hasAppointment || (t.status !== 'WAITING' && t.status !== 'CALLED' && t.status !== 'SERVING')) return false;
    } else if (custom.preset === 'named' && !t.clientName) {
      return false;
    }
    if (filters.service.length && !filters.service.includes(t.service)) return false;
    if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
    const gid = t.guichetId;
    if (filters.guichet.length && !(gid && filters.guichet.some((code) => code === `G-${gid.slice(-2)}`))) return false;
    if (filters.channel.length && !filters.channel.includes(t.channel)) return false;
    if (filters.slaOnly && !(t.status === 'WAITING' && now - t.createdAt > slaMs)) return false;
    if (filters.arrival === '30m' && now - t.createdAt > 30 * 60_000) return false;
    if (filters.arrival === '1h' && now - t.createdAt > 60 * 60_000) return false;
    if (q) {
      const hay = `${t.code} ${t.clientName ?? ''} ${t.service} ${t.clientPhone ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function guichetLabel(id: string | null, guichets: Guichet[]): string {
  if (!id) return '—';
  return guichets.find((g) => g.id === id)?.code ?? '—';
}
