'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { PriorityLevel } from '@/types/tonde';
import { CHANNEL_META, type QueueTicket, type TicketChannel } from './queue-types';
import { nextCodeForService } from './queue-demo-data';
import { withEvent } from './queue-actions';

const SAMPLE_NAMES = [
  'Clarisse Ndayubaha', 'Patrick Nsengiyumva', 'Aline Uwizeye', 'Thierry Manirakiza',
  'Béatrice Irankunda', 'Jean-Marie Nshimiyimana', 'Diane Kanyana', 'Eric Nsabiyera',
];

export function useQueueSimulation(deps: {
  services: string[];
  ticketsRef: RefObject<QueueTicket[]>;
  uidRef: RefObject<number>;
  commit: (next: QueueTicket[]) => void;
}) {
  const { services, ticketsRef, uidRef, commit } = deps;
  const [liveSimEnabled, setLiveSimEnabled] = useState(false);
  const [pendingArrivals, setPendingArrivals] = useState<QueueTicket[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const pendingRef = useRef<QueueTicket[]>([]);
  pendingRef.current = pendingArrivals;
  const timersRef = useRef<number[]>([]);

  useEffect(() => () => timersRef.current.forEach((id) => window.clearTimeout(id)), []);

  const markRecent = useCallback((ids: string[]) => {
    setRecentIds((prev) => Array.from(new Set([...prev, ...ids])));
    const t = window.setTimeout(() => {
      setRecentIds((prev) => prev.filter((id) => !ids.includes(id)));
    }, 8000);
    timersRef.current.push(t);
  }, []);

  const resetSimulation = useCallback(() => {
    pendingRef.current = [];
    setPendingArrivals([]);
    setRecentIds([]);
  }, []);

  const flushPendingArrivals = useCallback(() => {
    if (!pendingRef.current.length) return;
    const incoming = pendingRef.current;
    commit([...incoming, ...ticketsRef.current]);
    pendingRef.current = [];
    setPendingArrivals([]);
    markRecent(incoming.map((t) => t.id));
  }, [ticketsRef, commit, markRecent]);

  useEffect(() => {
    if (!liveSimEnabled) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      const count = Math.random() > 0.75 ? 2 : 1;
      const batch: QueueTicket[] = [];
      for (let i = 0; i < count; i++) {
        uidRef.current += 1;
        const uid = uidRef.current;
        const service = services[Math.floor(Math.random() * services.length)];
        const r = Math.random();
        const priority: PriorityLevel = r > 0.9 ? 'urgent' : r > 0.78 ? 'vip' : r > 0.6 ? 'priority' : 'standard';
        const channel: TicketChannel = Math.random() > 0.45 ? 'borne' : 'mobile';
        const known = [...ticketsRef.current, ...pendingRef.current, ...batch];
        const code = nextCodeForService(service, priority, known);
        const named = Math.random() > 0.45;
        const base: QueueTicket = {
          id: `tk-live-${uid}`, code, service, extraServices: [], priority, status: 'WAITING',
          channel, clientName: named ? SAMPLE_NAMES[uid % SAMPLE_NAMES.length] : null,
          clientPhone: null, lang: 'FR', hasAppointment: false, appointmentTime: null,
          guichetId: null, createdAt: now - i * 15_000, calledAt: null, servingAt: null,
          completedAt: null, events: [],
        };
        batch.push(withEvent(base, 'TICKET_CREATED', 'Ticket créé (flux simulé)', CHANNEL_META[channel].label, base.createdAt));
      }
      const next = [...pendingRef.current, ...batch];
      pendingRef.current = next;
      setPendingArrivals(next);
    }, 13_000);
    return () => window.clearInterval(interval);
  }, [liveSimEnabled, services, ticketsRef, uidRef]);

  return {
    liveSimEnabled, setLiveSimEnabled, pendingArrivals, recentIds,
    markRecent, flushPendingArrivals, resetSimulation,
  };
}
