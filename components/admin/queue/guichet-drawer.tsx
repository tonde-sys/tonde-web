'use client';

import { useState } from 'react';
import { BellRing, Pause, Play, Power, UserCog } from 'lucide-react';
import { AdminDrawer } from '@/components/admin/ui/admin-drawer';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { GuichetStatusBadge, TicketStatusBadge } from '@/components/admin/ui/admin-badge';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import type { Guichet, GuichetBaseState, QueuePermissions, QueueTicket } from './queue-types';
import { compareCallOrder, formatClock, formatDurationFr, getActiveTicketForGuichet, getQueueWaitMs } from './queue-utils';
import { getGuichetDisplayStatus } from './guichets-view';
import { ReassignAgentDialog } from './reassign-agent-dialog';

export function GuichetDrawer({
  guichet, onClose, tickets, now, maxHandleMinutes, maxWaitMinutes, permissions, onCallNext, onSetGuichetState, onReassign, onOpenTicket, onPreviewTicket,
}: {
  guichet: Guichet | null;
  onClose: () => void;
  tickets: QueueTicket[];
  now: number;
  maxHandleMinutes: number;
  maxWaitMinutes: number;
  permissions: QueuePermissions;
  onCallNext: (guichetId: string) => void;
  onSetGuichetState: (guichetId: string, state: GuichetBaseState) => void;
  onReassign: (guichetId: string, agentName: string) => void;
  onOpenTicket: (ticketId: string) => void;
  onPreviewTicket: (ticketId: string) => void;
}) {
  const [reassignOpen, setReassignOpen] = useState(false);

  if (!guichet) return null;
  const g = guichet;
  const active = getActiveTicketForGuichet(tickets, g.id);
  const status = getGuichetDisplayStatus(g, tickets, now, maxHandleMinutes);
  const queueForGuichet = tickets
    .filter((t) => t.status === 'WAITING' && (g.services.includes(t.service) || t.guichetId === g.id))
    .sort(compareCallOrder);
  const recentHistory = tickets
    .filter((t) => t.guichetId === g.id && t.status !== 'WAITING' && t.status !== 'CALLED' && t.status !== 'SERVING')
    .sort((a, b) => (b.completedAt ?? b.createdAt) - (a.completedAt ?? a.createdAt))
    .slice(0, 5);
  const freeOnline = g.state === 'online' && !active;

  return (
    <>
      <AdminDrawer
        open={Boolean(g)}
        onOpenChange={(open) => { if (!open) onClose(); }}
        title={`Guichet ${g.code}`}
        subtitle="Supervision de poste · agence active"
        badges={<GuichetStatusBadge status={status} />}
        headerActions={
          <>
            {permissions.canCall && freeOnline && (
              <AdminButton variant="primary" icon={BellRing} onClick={() => onCallNext(g.id)}>Appeler le suivant</AdminButton>
            )}
            {permissions.canManageGuichet && g.state !== 'closed' && (
              <AdminButton
                variant="secondary"
                icon={g.state === 'pause' ? Play : Pause}
                onClick={() => onSetGuichetState(g.id, g.state === 'pause' ? 'online' : 'pause')}
              >
                {g.state === 'pause' ? 'Reprendre' : 'Mettre en pause'}
              </AdminButton>
            )}
            {permissions.canManageGuichet && (
              <AdminButton
                variant={g.state === 'closed' ? 'secondary' : 'danger'}
                icon={Power}
                onClick={() => onSetGuichetState(g.id, g.state === 'closed' ? 'online' : 'closed')}
              >
                {g.state === 'closed' ? 'Ouvrir' : 'Fermer'}
              </AdminButton>
            )}
            {permissions.canReassign && (
              <AdminButton variant="secondary" icon={UserCog} onClick={() => setReassignOpen(true)}>Réaffecter</AdminButton>
            )}
          </>
        }
      >
        <div className="space-y-6">
          <section>
            <h3 className="mb-3 text-[14px] font-semibold text-brand-soil">Agent assigné</h3>
            <div className="flex items-center gap-3 rounded-lg border border-[#EEF1F6] bg-[#FAFBFC] p-3">
              <AvatarInitials name={g.agentName} size={36} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-brand-soil">{g.agentName}</p>
                <p className="text-[11px] text-[#64708A]">{g.state === 'pause' ? 'En pause' : g.state === 'closed' ? 'Poste fermé' : 'En ligne sur le poste'}</p>
              </div>
            </div>
            <h4 className="mt-4 mb-2 text-[12px] font-semibold text-brand-soil">Services couverts</h4>
            <div className="flex flex-wrap gap-1.5">
              {g.services.map((s) => (
                <span key={s} className="rounded-md bg-[#F1F3F7] px-2 py-1 text-[11px] font-medium text-[#475569]">{s}</span>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-[#94A3B8]">
              <span>Seuils SLA : attente {maxWaitMinutes} min · service {maxHandleMinutes} min</span>
            </div>
          </section>

          <div className="border-t border-[#EEF1F6]" />

          <section>
            <h3 className="mb-3 text-[14px] font-semibold text-brand-soil">Ticket en cours</h3>
            {active ? (
              <div className="rounded-xl border border-[#E5E8EF] p-3.5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onPreviewTicket(active.id)}
                    title="Ouvrir l’aperçu rapide"
                    className="font-mono text-[20px] font-semibold text-brand-soil hover:text-brand-forest cursor-pointer"
                  >
                    {active.code}
                  </button>
                  <TicketStatusBadge status={active.status} />
                </div>
                <p className="mt-1 text-[12px] text-[#64708A]">{active.service} · {active.clientName ?? 'Visiteur anonyme'}</p>
                <div className="mt-3 flex gap-2">
                  <AdminButton variant="secondary" size="sm" onClick={() => { onClose(); onOpenTicket(active.id); }}>Fiche complète</AdminButton>
                  <AdminButton variant="ghost" size="sm" onClick={() => onPreviewTicket(active.id)}>Aperçu rapide</AdminButton>
                </div>
              </div>
            ) : (
              <p className="rounded-lg bg-[#F8FAFC] px-3 py-3 text-[12px] text-[#64708A]">Aucun ticket actif sur ce guichet.</p>
            )}
          </section>

          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-brand-soil">File concernée par ce guichet</h3>
              <span className="text-[12px] text-[#94A3B8]">{queueForGuichet.length}</span>
            </div>
            {queueForGuichet.length === 0 ? (
              <p className="text-[12px] text-[#64708A]">Aucun visiteur en attente pour les services couverts.</p>
            ) : (
              <ul className="divide-y divide-[#F1F3F7] rounded-xl border border-[#EEF1F6]">
                {queueForGuichet.slice(0, 8).map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => { onClose(); onOpenTicket(t.id); }}
                      className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="font-mono text-[12px] font-semibold text-brand-soil">{t.code}</span>
                        <span className="text-[12px] text-[#475569]">{t.service}</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#64708A]">{formatDurationFr(getQueueWaitMs(t, now))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {recentHistory.length > 0 && (
            <section>
              <h3 className="mb-2 text-[14px] font-semibold text-brand-soil">Passages récents</h3>
              <ul className="space-y-2">
                {recentHistory.map((t) => (
                  <li key={t.id} className="flex items-center justify-between text-[12px]">
                    <button type="button" onClick={() => { onClose(); onOpenTicket(t.id); }} className="font-mono font-semibold text-brand-soil hover:text-brand-forest cursor-pointer">
                      {t.code}
                    </button>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-[#94A3B8]">{formatClock(t.completedAt ?? t.createdAt)}</span>
                      <TicketStatusBadge status={t.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </AdminDrawer>

      <ReassignAgentDialog
        open={reassignOpen}
        onOpenChange={setReassignOpen}
        guichetCode={g.code}
        currentAgent={g.agentName}
        onConfirm={(agentName) => onReassign(g.id, agentName)}
      />
    </>
  );
}
