'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRightLeft, BellRing, CheckCheck, Flag, MoreHorizontal, Play,
} from 'lucide-react';
import { SlaThresholds } from '@/types/tonde';
import { AdminDrawer } from '@/components/admin/ui/admin-drawer';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { PriorityBadge, TicketStatusBadge } from '@/components/admin/ui/admin-badge';
import { Menu, MenuContent, MenuTrigger } from '@/components/admin/ui/menu';
import { cn } from '@/lib/utils';
import type { Guichet, QueuePermissions, QueueTicket } from './queue-types';
import { CHANNEL_META } from './queue-types';
import { formatClock } from './queue-utils';
import { PriorityMenuItems, TicketActionMenu } from './ticket-action-menu';
import {
  ChronologySection, InformationsSection, ParcoursSection, VisitorSection,
} from './ticket-drawer-sections';
import type { QueueUiActions } from './queue-ui-props';

export function TicketDrawer({
  ticket, onClose, guichets, allTickets, branchLabel, branchCode, sla, now, permissions, actions,
}: {
  ticket: QueueTicket | null;
  onClose: () => void;
  guichets: Guichet[];
  allTickets: QueueTicket[];
  branchLabel: string;
  branchCode: string;
  sla: SlaThresholds;
  now: number;
  permissions: QueuePermissions;
  actions: QueueUiActions;
}) {
  const [tab, setTab] = useState<'details' | 'timeline'>('details');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (ticket) setTab('details');
  }, [ticket?.id]);

  const status = ticket?.status;
  useEffect(() => {
    if (!ticket) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'a' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelectorAll('[role="dialog"][data-state="open"]').length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
      const canPrimary =
        permissions.canCall && (status === 'WAITING' || status === 'CALLED');
      if (canPrimary) {
        e.preventDefault();
        actions.onCall(ticket.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ticket, status, permissions.canCall, actions]);

  if (!ticket) return null;

  const canTransfer = permissions.canTransfer && ['WAITING', 'CALLED', 'ABSENT'].includes(ticket.status);
  const canPriority = permissions.canPriority && ['WAITING', 'CALLED'].includes(ticket.status);
  const showCallSecondary = permissions.canCall && ticket.status === 'CALLED';
  const showTransferSecondary = canTransfer;
  const showTransferPrimary = !permissions.canCall && canTransfer && (ticket.status === 'WAITING' || ticket.status === 'ABSENT');

  return (
    <AdminDrawer
      open={Boolean(ticket)}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={`Ticket ${ticket.code}`}
      subtitle={`Créé à ${formatClock(ticket.createdAt)} via ${CHANNEL_META[ticket.channel].label}`}
      badges={
        <>
          <TicketStatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </>
      }
      expanded={expanded}
      onToggleExpand={() => setExpanded((e) => !e)}
      headerActions={
        <>
          {permissions.canCall && ticket.status === 'WAITING' && (
            <AdminButton variant="primary" icon={BellRing} shortcut="A" onClick={() => actions.onCall(ticket.id)}>
              Appeler
            </AdminButton>
          )}
          {permissions.canCall && ticket.status === 'CALLED' && (
            <AdminButton variant="primary" icon={Play} onClick={() => actions.onStartServing([ticket.id])}>
              Prendre en charge
            </AdminButton>
          )}
          {permissions.canCall && ticket.status === 'SERVING' && (
            <AdminButton variant="primary" icon={CheckCheck} onClick={() => actions.onComplete([ticket.id])}>
              Terminer
            </AdminButton>
          )}
          {showTransferPrimary && (
            <AdminButton variant="primary" icon={ArrowRightLeft} onClick={() => actions.onTransfer([ticket.id])}>
              Transférer
            </AdminButton>
          )}
          {showCallSecondary && (
            <AdminButton variant="secondary" icon={BellRing} onClick={() => actions.onCall(ticket.id)}>
              Rappeler
            </AdminButton>
          )}
          {showTransferSecondary && !showTransferPrimary && (
            <AdminButton variant="secondary" icon={ArrowRightLeft} onClick={() => actions.onTransfer([ticket.id])}>
              Transférer
            </AdminButton>
          )}
          {canPriority && (
            <Menu>
              <MenuTrigger asChild>
                <AdminButton variant="secondary" icon={Flag}>Priorité</AdminButton>
              </MenuTrigger>
              <MenuContent align="start" className="w-[168px]">
                <PriorityMenuItems current={ticket.priority} onSelect={(p) => actions.onChangePriority([ticket.id], p)} />
              </MenuContent>
            </Menu>
          )}
          <div className="ml-auto">
            <TicketActionMenu
              ticket={ticket}
              permissions={permissions}
              actions={actions}
              trigger={<AdminButton variant="secondary" size="icon" aria-label="Plus d’actions"><MoreHorizontal size={15} /></AdminButton>}
            />
          </div>
        </>
      }
      footer={
        <div className="flex items-center justify-between text-[11px] text-[#64708A]">
          <span>{branchLabel} · {branchCode}</span>
          {permissions.canCall && (ticket.status === 'WAITING' || ticket.status === 'CALLED') ? (
            <span className="flex items-center gap-2">
              <kbd className="rounded border border-[#E5E8EF] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] text-brand-soil">A</kbd>
              <span>{ticket.status === 'WAITING' ? 'Appeler' : 'Rappeler'}</span>
            </span>
          ) : <span>Fermer avec Échap</span>}
        </div>
      }
    >
      <div className="-mx-5 -mt-5 mb-5 flex gap-5 border-b border-[#EEF1F6] px-5 pt-0.5">
        <button
          type="button"
          onClick={() => setTab('details')}
          className={cn(
            '-mb-px border-b-2 pb-3 text-[13px] font-medium transition-colors cursor-pointer',
            tab === 'details' ? 'border-[#0B0F17] font-semibold text-brand-soil' : 'border-transparent text-[#64708A] hover:text-brand-soil',
          )}
        >
          Détails
        </button>
        <button
          type="button"
          onClick={() => setTab('timeline')}
          className={cn(
            '-mb-px border-b-2 pb-3 text-[13px] font-medium transition-colors cursor-pointer',
            tab === 'timeline' ? 'border-[#0B0F17] font-semibold text-brand-soil' : 'border-transparent text-[#64708A] hover:text-brand-soil',
          )}
        >
          Chronologie <span className="ml-1 font-normal text-[#94A3B8]">{ticket.events.length}</span>
        </button>
      </div>

      {tab === 'details' ? (
        <div className="space-y-6">
          <ParcoursSection ticket={ticket} guichets={guichets} now={now} />
          <div className="border-t border-[#EEF1F6]" />
          <InformationsSection
            ticket={ticket}
            branchLabel={branchLabel}
            branchCode={branchCode}
            guichets={guichets}
            allTickets={allTickets}
            slaMaxWaitMinutes={sla.maxWaitMinutes}
            now={now}
          />
          <div className="border-t border-[#EEF1F6]" />
          <VisitorSection ticket={ticket} canViewPhone={permissions.canViewPhone} />
        </div>
      ) : (
        <ChronologySection ticket={ticket} />
      )}
    </AdminDrawer>
  );
}
