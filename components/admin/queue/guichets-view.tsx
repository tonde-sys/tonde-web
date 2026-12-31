'use client';

import { AlertTriangle, BellRing, MoreHorizontal, Pause, Play, Power, UserCog } from 'lucide-react';
import type { SlaThresholds } from '@/types/tonde';
import { GuichetStatusBadge, TicketStatusBadge, type GuichetStatus } from '@/components/admin/ui/admin-badge';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import {
  Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger,
} from '@/components/admin/ui/menu';
import { cn } from '@/lib/utils';
import type { Guichet, GuichetBaseState, QueuePermissions, QueueTicket } from './queue-types';
import { formatElapsed, getActiveTicketForGuichet, getServiceMs, getSinceCallMs } from './queue-utils';

export function getGuichetDisplayStatus(
  g: Guichet,
  tickets: QueueTicket[],
  now: number,
  maxHandleMinutes: number,
): GuichetStatus {
  if (g.state === 'closed') return 'closed';
  if (g.state === 'pause') return 'pause';
  const active = getActiveTicketForGuichet(tickets, g.id);
  const serviceMs = active ? getServiceMs(active, now) : null;
  if (serviceMs != null && serviceMs > maxHandleMinutes * 60_000) return 'overflow';
  return 'online';
}

export function GuichetsView({
  guichets, tickets, sla, now, permissions, onOpenGuichet, onPreviewTicket, onCallNext, onSetGuichetState,
}: {
  guichets: Guichet[];
  tickets: QueueTicket[];
  sla: SlaThresholds;
  now: number;
  permissions: QueuePermissions;
  onOpenGuichet: (guichetId: string) => void;
  onPreviewTicket: (ticketId: string) => void;
  onCallNext: (guichetId: string) => void;
  onSetGuichetState: (guichetId: string, state: GuichetBaseState) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {guichets.map((g) => {
        const active = getActiveTicketForGuichet(tickets, g.id);
        const status = getGuichetDisplayStatus(g, tickets, now, sla.maxHandleMinutes);
        const serviceMs = active ? getServiceMs(active, now) : null;
        const chronoMs = active ? (serviceMs ?? getSinceCallMs(active, now)) : null;
        const overdue = chronoMs != null && chronoMs > sla.maxHandleMinutes * 60_000;
        const freeOnline = g.state === 'online' && !active;

        return (
          <div
            key={g.id}
            onClick={() => onOpenGuichet(g.id)}
            className="group flex cursor-pointer flex-col justify-between rounded-[4px] border border-[#E5E8EF] bg-white p-4 transition-colors duration-150 hover:border-[#CBD5E1]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[13px] font-semibold text-brand-soil">{g.code}</span>
                <div className="flex items-center gap-1">
                  <GuichetStatusBadge status={status} />
                  <div onClick={(e) => e.stopPropagation()}>
                    <Menu>
                      <MenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Actions du guichet ${g.code}`}
                          className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-[3px] text-[#94A3B8] hover:bg-[#F1F3F7] hover:text-brand-soil cursor-pointer"
                        >
                          <MoreHorizontal size={14} />
                        </button>
                      </MenuTrigger>
                      <MenuContent>
                        {permissions.canCall && freeOnline && (
                          <MenuItem onSelect={() => onCallNext(g.id)}>
                            <BellRing size={14} /> Appeler le suivant
                          </MenuItem>
                        )}
                        {permissions.canManageGuichet && g.state !== 'closed' && (
                          <MenuItem onSelect={() => onSetGuichetState(g.id, g.state === 'pause' ? 'online' : 'pause')}>
                            {g.state === 'pause' ? <Play size={14} /> : <Pause size={14} />}
                            {g.state === 'pause' ? 'Reprendre le service' : 'Mettre en pause'}
                          </MenuItem>
                        )}
                        {permissions.canManageGuichet && (
                          <MenuItem
                            destructive={g.state === 'online'}
                            onSelect={() => onSetGuichetState(g.id, g.state === 'closed' ? 'online' : 'closed')}
                          >
                            <Power size={14} /> {g.state === 'closed' ? 'Ouvrir le guichet' : 'Fermer le guichet'}
                          </MenuItem>
                        )}
                        {permissions.canReassign && (
                          <>
                            <MenuSeparator />
                            <MenuItem onSelect={() => onOpenGuichet(g.id)}>
                              <UserCog size={14} /> Réaffecter / détails
                            </MenuItem>
                          </>
                        )}
                      </MenuContent>
                    </Menu>
                  </div>
                </div>
              </div>

              <div className="mt-4 min-h-[64px]">
                {active ? (
                  <>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onPreviewTicket(active.id); }}
                      title="Aperçu rapide du ticket"
                      className="font-mono text-[26px] font-semibold leading-none tracking-[-0.03em] text-brand-soil transition-colors hover:text-brand-forest cursor-pointer"
                    >
                      {active.code}
                    </button>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="truncate text-[12px] text-[#64708A]">{active.service}</span>
                      <TicketStatusBadge status={active.status} />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="pt-1 text-[14px] font-medium text-[#64708A]">{g.state === 'closed' ? 'Guichet fermé' : g.state === 'pause' ? 'En pause' : 'Libre'}</p>
                    <p className="mt-1.5 line-clamp-1 text-[11px] text-[#94A3B8]">{g.services.join(' · ')}</p>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-[#EEF1F6] pt-3">
              <div className="mb-2.5 flex items-center justify-between text-[11px]">
                <span className="text-[#94A3B8]">{active ? (serviceMs != null ? 'Durée de service' : 'Depuis l’appel') : 'Chrono'}</span>
                {chronoMs != null ? (
                  <span className={cn('inline-flex items-center gap-1 font-mono text-[12px] font-semibold tabular-nums', overdue ? 'text-[#BE123C]' : 'text-brand-soil')}>
                    {overdue && <AlertTriangle size={11} aria-label="Seuil de service dépassé" />}
                    {formatElapsed(chronoMs)}
                  </span>
                ) : (
                  <span className="text-[#CBD5E1]">—</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <AvatarInitials name={g.agentName} size={22} />
                  <span className="truncate text-[12px] font-medium text-[#475569]">{g.agentName}</span>
                </div>
                {permissions.canCall && freeOnline && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onCallNext(g.id); }}
                    className="shrink-0 rounded-[4px] bg-[#0B0F17] px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
                  >
                    Suivant
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
