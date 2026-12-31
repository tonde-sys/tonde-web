'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRightLeft, ArrowUpRight, Building2, CheckCheck, Clock, Layers, Play, UserRound, X,
} from 'lucide-react';
import type { Guichet, QueuePermissions, QueueTicket } from './queue-types';
import { getPositionInQueue, getQueueWaitMs, getServiceIcon, formatDurationFr, formatClock } from './queue-utils';
import { PriorityBadge, TicketStatusBadge } from '@/components/admin/ui/admin-badge';
import { cn } from '@/lib/utils';
import type { QueueUiActions } from './queue-ui-props';
import { TicketActionMenu } from './ticket-action-menu';

export function TicketQuickPreview({
  ticket, onClose, guichets, allTickets, branchCode, now, permissions, actions,
}: {
  ticket: QueueTicket | null;
  onClose: () => void;
  guichets: Guichet[];
  allTickets: QueueTicket[];
  branchCode: string;
  now: number;
  permissions: QueuePermissions;
  actions: QueueUiActions;
}) {
  const [tab, setTab] = useState<'parcours' | 'details' | 'journal'>('parcours');

  useEffect(() => { setTab('parcours'); }, [ticket?.id]);

  useEffect(() => {
    if (!ticket) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.querySelectorAll('[role="dialog"][data-state="open"]').length === 0) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ticket, onClose]);

  if (!ticket) return null;
  const gCode = guichets.find((g) => g.id === ticket.guichetId)?.code;
  const pos = getPositionInQueue(ticket, allTickets);
  const canTransfer = permissions.canTransfer && ['WAITING', 'CALLED', 'ABSENT'].includes(ticket.status);

  return (
    <aside
      aria-label={`Aperçu rapide du ticket ${ticket.code}`}
      className="fixed top-6 right-6 z-30 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#E5E8EF] bg-white shadow-[0_24px_64px_-16px_rgba(10,14,26,0.24)] animate-in fade-in-0 slide-in-from-bottom-2 duration-150"
    >
      <div className="flex items-center justify-between bg-brand-deep px-3.5 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-sprout" aria-hidden="true" />
          <span className="text-[13px] font-semibold">Ticket <span className="font-mono">{ticket.code}</span></span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => { actions.onOpenDrawer(ticket.id); onClose(); }}
            title="Ouvrir la fiche complète"
            aria-label="Ouvrir la fiche complète"
            className="text-white/65 transition-colors hover:text-white cursor-pointer"
          >
            <ArrowUpRight size={14} />
          </button>
          <button type="button" onClick={onClose} title="Fermer" aria-label="Fermer l’aperçu" className="text-white/65 transition-colors hover:text-white cursor-pointer">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 text-[12px]">
            <UserRound size={13} className="shrink-0 text-[#94A3B8]" />
            <span className={cn('font-medium', ticket.clientName ? 'text-brand-soil' : 'text-[#64708A]')}>{ticket.clientName ?? 'Visiteur anonyme'}</span>
            <span className="ml-auto"><PriorityBadge priority={ticket.priority} /></span>
          </div>
          <div className="flex items-center gap-2.5 text-[12px]">
            <Building2 size={13} className="shrink-0 text-[#94A3B8]" />
            <span className="font-medium text-brand-soil">{ticket.service}</span>
            <span className="ml-auto text-[11px] text-[#64708A]">{branchCode}{gCode ? ` · ${gCode}` : ''}</span>
          </div>
          <div className="flex items-center gap-2.5 text-[12px]">
            <Clock size={13} className="shrink-0 text-[#94A3B8]" />
            <span className="font-medium text-brand-soil">Arrivée {formatClock(ticket.createdAt)}</span>
            <span className="ml-auto"><TicketStatusBadge status={ticket.status} /></span>
          </div>
        </div>

        <div className="mt-4 flex gap-4 border-b border-[#EEF1F6]">
          {([
            ['parcours', 'Parcours'],
            ['details', 'Détails'],
            ['journal', 'Journal'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                '-mb-px border-b-2 pb-2 text-[12px] transition-colors cursor-pointer',
                tab === key ? 'border-[#0B0F17] font-semibold text-brand-soil' : 'border-transparent font-medium text-[#64708A] hover:text-brand-soil',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-[120px] pt-1">
          {tab === 'parcours' && (
            <div>
              {[ticket.service, ...ticket.extraServices].map((s, idx) => {
                const Icon = getServiceIcon(s);
                return (
                  <div key={`${s}-${idx}`} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#F1F3F7] text-[#64708A]"><Icon size={14} /></span>
                      <div>
                        <p className="text-[12px] font-semibold leading-snug text-brand-soil">{s}</p>
                        <p className="text-[11px] text-[#64708A]">{idx === 0 ? (gCode ? `Guichet ${gCode}` : 'File du service') : 'Étape associée'}</p>
                      </div>
                    </div>
                    <span className="text-[12px] font-semibold tabular-nums text-brand-soil">{idx === 0 ? formatDurationFr(getQueueWaitMs(ticket, now)) : '1 ×'}</span>
                  </div>
                );
              })}
              <div className="mt-1 flex items-center justify-between border-t border-[#EEF1F6] pt-3">
                <span className="text-[12px] font-medium text-[#64708A]">Attente cumulée</span>
                <span className="text-[14px] font-semibold tabular-nums text-brand-soil">{formatDurationFr(getQueueWaitMs(ticket, now))}</span>
              </div>
            </div>
          )}

          {tab === 'details' && (
            <div className="space-y-2 py-2 text-[12px]">
              {[
                ['Statut', <TicketStatusBadge key="s" status={ticket.status} />],
                ['Priorité', <PriorityBadge key="p" priority={ticket.priority} />],
                ['Position file', pos != null ? `${pos}${pos === 1 ? 'er' : 'e'}` : '—'],
                ['Guichet', gCode ?? '—'],
              ].map(([label, val], idx) => (
                <div key={idx} className="flex items-center justify-between py-1">
                  <span className="text-[#64708A]">{label}</span>
                  <span className={cn('font-medium text-brand-soil', typeof val === 'string' && 'font-mono')}>{val}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'journal' && (
            <ul className="space-y-2.5 py-2">
              {[...ticket.events].slice(-4).reverse().map((ev) => (
                <li key={ev.id} className="flex items-start justify-between gap-2 text-[12px]">
                  <span className="flex items-center gap-1.5 text-brand-soil"><Layers size={11} className="text-[#94A3B8]" /> {ev.label}</span>
                  <span className="font-mono text-[11px] text-[#64708A]">{formatClock(ev.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#EEF1F6] pt-3 text-[12px]">
          <div className="flex items-center gap-4">
            {permissions.canCall && (ticket.status === 'WAITING' || ticket.status === 'CALLED') && (
              <button type="button" onClick={() => actions.onCall(ticket.id)} className="inline-flex items-center gap-1.5 font-medium text-brand-soil hover:text-brand-forest transition-colors cursor-pointer">
                <Play size={12} /> {ticket.status === 'WAITING' ? 'Appeler' : 'Rappeler'}
              </button>
            )}
            {permissions.canCall && ticket.status === 'SERVING' && (
              <button type="button" onClick={() => actions.onComplete([ticket.id])} className="inline-flex items-center gap-1.5 font-medium text-brand-soil hover:text-brand-forest transition-colors cursor-pointer">
                <CheckCheck size={12} /> Terminer
              </button>
            )}
            {canTransfer && (
              <button type="button" onClick={() => actions.onTransfer([ticket.id])} className="inline-flex items-center gap-1.5 font-medium text-brand-soil hover:text-brand-forest transition-colors cursor-pointer">
                <ArrowRightLeft size={12} /> Transférer
              </button>
            )}
          </div>
          <TicketActionMenu
            ticket={ticket}
            permissions={permissions}
            actions={actions}
            align="end"
            trigger={<button type="button" className="font-semibold tracking-widest text-brand-soil hover:text-brand-forest cursor-pointer" aria-label="Plus d’actions">⋯</button>}
          />
        </div>
      </div>
    </aside>
  );
}
