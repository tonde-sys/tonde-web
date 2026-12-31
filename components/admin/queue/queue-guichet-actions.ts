import type { Dispatch, RefObject, SetStateAction } from 'react';
import { toast } from 'sonner';
import type { Guichet, GuichetBaseState, QueuePermissions, QueueTicket } from './queue-types';
import { AGENT_POOL } from './queue-demo-data';
import { getActiveTicketForGuichet } from './queue-utils';

export function createGuichetActions(deps: {
  canManageGuichet: boolean;
  canReassign: boolean;
  guichetsRef: RefObject<Guichet[]>;
  ticketsRef: RefObject<QueueTicket[]>;
  setGuichets: Dispatch<SetStateAction<Guichet[]>>;
}): {
  setGuichetState: (guichetId: string, state: GuichetBaseState) => void;
  reassignGuichetAgent: (guichetId: string, agentName: string) => void;
} {
  return {
    setGuichetState: (guichetId, state) => {
      if (!deps.canManageGuichet) {
        toast.error('Gestion des guichets non autorisée pour ce rôle.');
        return;
      }
      const g = deps.guichetsRef.current.find((x) => x.id === guichetId);
      if (!g) return;
      const active = getActiveTicketForGuichet(deps.ticketsRef.current, g.id);
      if (state !== 'online' && active) {
        toast.error(`Impossible de ${state === 'pause' ? 'mettre en pause' : 'fermer'} ${g.code}`, {
          description: `Le ticket ${active.code} est en cours. Terminez-le ou transférez-le d’abord.`,
        });
        return;
      }
      deps.setGuichets((prev) => prev.map((x) => (x.id === guichetId ? { ...x, state } : x)));
      toast.success(`Guichet ${g.code} ${state === 'online' ? 'ouvert / repris' : state === 'pause' ? 'mis en pause' : 'fermé'}`);
    },
    reassignGuichetAgent: (guichetId, agentName) => {
      if (!deps.canReassign) {
        toast.error('Réaffectation réservée aux administrateurs de l’institution.');
        return;
      }
      const poolEntry = AGENT_POOL.find((a) => a.name === agentName);
      deps.setGuichets((prev) => prev.map((g) => (
        g.id === guichetId ? { ...g, agentName, agentId: poolEntry?.id ?? 'EXT-01' } : g
      )));
      toast.success(`${agentName} affecté au guichet ${deps.guichetsRef.current.find((g) => g.id === guichetId)?.code ?? ''}`);
    },
  };
}
