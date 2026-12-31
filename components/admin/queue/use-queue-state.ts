'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Branch, PriorityLevel } from '@/types/tonde';
import { PRIORITY_LABELS, TICKET_STATUS_LABELS } from '@/components/admin/ui/admin-badge';
import type { Guichet, QueuePermissions, QueueTicket } from './queue-types';
import { buildDemoTickets, buildGuichets, getBranchServices, nextCodeForService, rebaseTicketTimestamps } from './queue-demo-data';
import {
  applyAbsent, applyCall, applyComplete, applyPriority, applyServing, applyTransfer,
  buildManualTicket, findBestGuichetForTicket, type ManualTicketInput,
} from './queue-actions';
import { compareCallOrder, DEMO_BASE_TIME, getActiveTicketForGuichet } from './queue-utils';
import { createGuichetActions } from './queue-guichet-actions';
import { useQueueSimulation } from './use-queue-simulation';

export type CreateTicketInput = ManualTicketInput;

export type QueueStateApi = ReturnType<typeof useQueueState>;

export function useQueueState(branch: Branch, permissions: QueuePermissions) {
  const services = useMemo(() => getBranchServices(branch), [branch]);
  const initial = useRef<{ g: Guichet[]; t: QueueTicket[] } | null>(null);
  if (!initial.current) {
    const g = buildGuichets(branch, services);
    initial.current = { g, t: buildDemoTickets(branch, g, services, DEMO_BASE_TIME) };
  }
  const [guichets, setGuichets] = useState<Guichet[]>(initial.current.g);
  const [tickets, setTickets] = useState<QueueTicket[]>(initial.current.t);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const ticketsRef = useRef(tickets);
  const guichetsRef = useRef(guichets);
  ticketsRef.current = tickets;
  guichetsRef.current = guichets;
  const uidRef = useRef(1000);
  const branchRef = useRef(branch.id);
  const didRebaseRef = useRef(false);

  const commit = useCallback((next: QueueTicket[]) => { ticketsRef.current = next; setTickets(next); }, []);

  useEffect(() => {
    if (didRebaseRef.current) return;
    didRebaseRef.current = true;
    commit(rebaseTicketTimestamps(ticketsRef.current, Date.now() - DEMO_BASE_TIME));
  }, [commit]);

  const sim = useQueueSimulation({ services, ticketsRef, uidRef, commit });
  const { resetSimulation, markRecent, pendingArrivals } = sim;

  useEffect(() => {
    if (branchRef.current === branch.id) return;
    branchRef.current = branch.id;
    const freshG = buildGuichets(branch, services);
    commit(buildDemoTickets(branch, freshG, services, Date.now()));
    setGuichets(freshG);
    setSelectedIds([]);
    resetSimulation();
  }, [branch, services, commit, resetSimulation]);

  const replaceWhere = useCallback((ids: Set<string>, fn: (t: QueueTicket) => QueueTicket) => {
    commit(ticketsRef.current.map((t) => (ids.has(t.id) ? fn(t) : t)));
  }, [commit]);

  const clearSelection = useCallback(() => setSelectedIds([]), []);

  const callTicket = useCallback((id: string, preferredGuichetId?: string | null): boolean => {
    if (!permissions.canCall) { toast.error('Appel non autorisé pour ce rôle.'); return false; }
    const t = ticketsRef.current.find((x) => x.id === id);
    if (!t) return false;
    const now = Date.now();
    if (t.status === 'CALLED') {
      const g = guichetsRef.current.find((x) => x.id === t.guichetId);
      if (!g) return false;
      replaceWhere(new Set([id]), (cur) => applyCall(cur, g, now, true));
      toast.success(`${t.code} rappelé au guichet ${g.code}`);
      return true;
    }
    if (t.status !== 'WAITING') {
      toast.error(`${t.code} est au statut « ${TICKET_STATUS_LABELS[t.status]} » et ne peut pas être appelé.`);
      return false;
    }
    const g = findBestGuichetForTicket(guichetsRef.current, ticketsRef.current, t, preferredGuichetId ?? t.guichetId);
    if (!g) {
      toast.error(`Aucun guichet ouvert et libre pour appeler ${t.code}.`, { description: 'Ouvrez un guichet ou libérez-en un pour continuer.' });
      return false;
    }
    replaceWhere(new Set([id]), (cur) => applyCall(cur, g, now));
    toast.success(`${t.code} appelé au guichet ${g.code}`, { description: t.service });
    return true;
  }, [permissions.canCall, replaceWhere]);

  const callNextForGuichet = useCallback((guichetId: string): boolean => {
    if (!permissions.canCall) { toast.error('Appel non autorisé pour ce rôle.'); return false; }
    const g = guichetsRef.current.find((x) => x.id === guichetId);
    if (!g) return false;
    if (g.state !== 'online') {
      toast.error(`${g.code} n'est pas en ligne (${g.state === 'pause' ? 'en pause' : 'fermé'}).`);
      return false;
    }
    if (getActiveTicketForGuichet(ticketsRef.current, g.id)) {
      toast.error(`${g.code} a déjà un ticket en cours.`, { description: 'Terminez ou marquez absent le ticket courant avant d’appeler le suivant.' });
      return false;
    }
    const target = ticketsRef.current
      .filter((t) => t.status === 'WAITING' && (g.services.includes(t.service) || t.guichetId === g.id))
      .sort(compareCallOrder)[0];
    if (!target) {
      toast.info(`Aucun ticket en attente pour les services de ${g.code}.`);
      return false;
    }
    replaceWhere(new Set([target.id]), (cur) => applyCall(cur, g, Date.now()));
    toast.success(`${target.code} appelé au guichet ${g.code}`, { description: `${target.service} · priorité et ancienneté respectées` });
    return true;
  }, [permissions.canCall, replaceWhere]);

  const startServing = useCallback((ids: string[]) => {
    if (!permissions.canCall) return;
    const now = Date.now();
    const eligible = new Set(ids.filter((id) => ticketsRef.current.find((t) => t.id === id)?.status === 'CALLED'));
    if (!eligible.size) { toast.info('Seuls les tickets « Appelés » peuvent être pris en charge.'); return; }
    replaceWhere(eligible, (t) => applyServing(t, now, guichetsRef.current.find((g) => g.id === t.guichetId)?.code ?? 'guichet'));
    toast.success(eligible.size > 1 ? `${eligible.size} tickets pris en charge` : 'Ticket pris en charge au guichet');
  }, [permissions.canCall, replaceWhere]);

  const completeTickets = useCallback((ids: string[], outcome: 'DONE' | 'INCOMPLETE' = 'DONE', note?: string) => {
    if (!permissions.canCall) return;
    const now = Date.now();
    const eligible = new Set(ids.filter((id) => ticketsRef.current.find((t) => t.id === id)?.status === 'SERVING'));
    if (!eligible.size) { toast.info('Seuls les tickets « En service » peuvent être terminés.'); return; }
    replaceWhere(eligible, (t) => applyComplete(t, outcome, now, note));
    toast.success(outcome === 'DONE' ? `${eligible.size > 1 ? `${eligible.size} tickets terminés` : 'Ticket terminé'}` : `${eligible.size > 1 ? `${eligible.size} dossiers` : 'Dossier'} marqué(s) incomplet(s)`);
  }, [permissions.canCall, replaceWhere]);

  const markAbsent = useCallback((ids: string[]) => {
    if (!permissions.canNoShow) { toast.error('Action « Marquer absent » non autorisée pour ce rôle.'); return; }
    const now = Date.now();
    const eligible = new Set(ids.filter((id) => ticketsRef.current.find((t) => t.id === id)?.status === 'CALLED'));
    if (!eligible.size) { toast.info('Seuls les tickets appelés (non présentés au guichet) peuvent être marqués absents.'); return; }
    replaceWhere(eligible, (t) => applyAbsent(t, now));
    const skipped = ids.length - eligible.size;
    toast.success(`${eligible.size} ticket${eligible.size > 1 ? 's' : ''} marqué${eligible.size > 1 ? 's' : ''} absent${eligible.size > 1 ? 's' : ''}${skipped ? ` · ${skipped} ignoré(s) (non appelé)` : ''}`);
    setSelectedIds((prev) => prev.filter((id) => !eligible.has(id)));
  }, [permissions.canNoShow, replaceWhere]);

  const changePriority = useCallback((ids: string[], priority: PriorityLevel) => {
    if (!permissions.canPriority) { toast.error('Changement de priorité réservé à l’encadrement.'); return; }
    const now = Date.now();
    const eligible = new Set(ids.filter((id) => {
      const s = ticketsRef.current.find((t) => t.id === id)?.status;
      return s === 'WAITING' || s === 'CALLED';
    }));
    if (!eligible.size) { toast.info('Priorité modifiable uniquement pour les tickets en attente ou appelés.'); return; }
    replaceWhere(eligible, (t) => applyPriority(t, priority, now));
    toast.success(`${eligible.size > 1 ? `${eligible.size} tickets` : 'Priorité du ticket'} → ${PRIORITY_LABELS[priority]}`);
  }, [permissions.canPriority, replaceWhere]);

  const transferTickets = useCallback((ids: string[], targetService: string, targetGuichetId: string | null) => {
    if (!permissions.canTransfer) { toast.error('Transfert non autorisé pour ce rôle.'); return; }
    const now = Date.now();
    const eligible = new Set(ids.filter((id) => {
      const s = ticketsRef.current.find((t) => t.id === id)?.status;
      return s === 'WAITING' || s === 'CALLED' || s === 'ABSENT';
    }));
    if (!eligible.size) { toast.info('Les tickets en cours de service ou terminés ne peuvent pas être transférés.'); return; }
    const targetG = targetGuichetId ? guichetsRef.current.find((g) => g.id === targetGuichetId) ?? null : null;
    replaceWhere(eligible, (t) => applyTransfer(t, targetService, targetG, now));
    const skipped = ids.length - eligible.size;
    toast.success(`${eligible.size} ticket${eligible.size > 1 ? 's' : ''} transféré${eligible.size > 1 ? 's' : ''} vers ${targetService}`, {
      description: skipped ? `${skipped} ticket(s) en service/terminé(s) non modifié(s).` : 'Remis en file d’attente (statut « En attente »).',
    });
    setSelectedIds((prev) => prev.filter((id) => !eligible.has(id)));
  }, [permissions.canTransfer, replaceWhere]);

  const createTicket = useCallback((input: CreateTicketInput): QueueTicket | null => {
    if (!permissions.canCreate) { toast.error('Émission de ticket non autorisée pour ce rôle.'); return null; }
    const now = Date.now();
    const code = nextCodeForService(input.service, input.priority, [...ticketsRef.current, ...pendingArrivals]);
    const id = `tk-new-${++uidRef.current}`;
    const t = buildManualTicket(input, code, id, now);
    commit([t, ...ticketsRef.current]);
    markRecent([id]);
    toast.success(`Ticket ${code} créé`, { description: input.service });
    return t;
  }, [permissions.canCreate, commit, markRecent, pendingArrivals]);

  const guichetActions = useMemo(() => createGuichetActions({
    canManageGuichet: permissions.canManageGuichet, canReassign: permissions.canReassign, guichetsRef, ticketsRef, setGuichets,
  }), [permissions.canManageGuichet, permissions.canReassign]);

  return {
    tickets, guichets, services, selectedIds, setSelectedIds,
    liveSimEnabled: sim.liveSimEnabled, setLiveSimEnabled: sim.setLiveSimEnabled,
    pendingArrivals: sim.pendingArrivals, recentIds: sim.recentIds, flushPendingArrivals: sim.flushPendingArrivals,
    callTicket, callNextForGuichet, startServing, completeTickets, markAbsent, changePriority,
    transferTickets, createTicket,
    setGuichetState: guichetActions.setGuichetState, reassignGuichetAgent: guichetActions.reassignGuichetAgent, clearSelection,
  };
}
