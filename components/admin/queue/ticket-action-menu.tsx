'use client';

import type { ReactNode } from 'react';
import type { PriorityLevel } from '@/types/tonde';
import {
  ArrowRightLeft, BellRing, Check, CheckCheck, Eye, Flag, MoreHorizontal, Play, Printer, UserRoundX,
} from 'lucide-react';
import { PRIORITY_LABELS } from '@/components/admin/ui/admin-badge';
import {
  Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubPanel, MenuSubTrigger, MenuTrigger,
} from '@/components/admin/ui/menu';
import { cn } from '@/lib/utils';
import type { QueuePermissions, QueueTicket } from './queue-types';
import type { QueueUiActions } from './queue-ui-props';

export function PriorityMenuItems({
  current,
  onSelect,
}: {
  current?: PriorityLevel;
  onSelect: (p: PriorityLevel) => void;
}) {
  const order: PriorityLevel[] = ['standard', 'priority', 'vip', 'urgent'];
  return (
    <>
      {order.map((p) => (
        <MenuItem key={p} onSelect={() => onSelect(p)} className="justify-between">
          <span>{PRIORITY_LABELS[p]}</span>
          {current === p && <Check size={13} className="!text-brand-forest" />}
        </MenuItem>
      ))}
    </>
  );
}

export function TicketActionMenu({
  ticket,
  permissions,
  actions,
  trigger,
  align = 'end',
}: {
  ticket: QueueTicket;
  permissions: QueuePermissions;
  actions: QueueUiActions;
  trigger?: ReactNode;
  align?: 'start' | 'center' | 'end';
}) {
  const canCallNow = permissions.canCall && (ticket.status === 'WAITING' || ticket.status === 'CALLED');
  const canTransfer = permissions.canTransfer && ['WAITING', 'CALLED', 'ABSENT'].includes(ticket.status);
  const canPriority = permissions.canPriority && ['WAITING', 'CALLED'].includes(ticket.status);

  return (
    <Menu>
      <MenuTrigger asChild>
        {trigger ?? (
          <button
            type="button"
            aria-label={`Actions du ticket ${ticket.code}`}
            onClick={(e) => e.stopPropagation()}
            className="flex h-6 w-6 items-center justify-center rounded-[3px] text-[#94A3B8] transition-colors hover:bg-[#F1F3F7] hover:text-brand-soil cursor-pointer outline-none data-[state=open]:bg-[#F1F3F7] data-[state=open]:text-brand-soil"
          >
            <MoreHorizontal size={15} />
          </button>
        )}
      </MenuTrigger>
      <MenuContent
        align={align}
        onClick={(e) => e.stopPropagation()}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <MenuItem onSelect={() => actions.onOpenDrawer(ticket.id)}>
          <Eye size={14} /> Voir la fiche complète
        </MenuItem>
        {permissions.canCall && ticket.status === 'WAITING' && (
          <MenuItem onSelect={() => actions.onCall(ticket.id)}>
            <BellRing size={14} /> Appeler au guichet
          </MenuItem>
        )}
        {permissions.canCall && ticket.status === 'CALLED' && (
          <>
            <MenuItem onSelect={() => actions.onStartServing([ticket.id])}>
              <Play size={14} /> Prendre en charge
            </MenuItem>
            <MenuItem onSelect={() => actions.onCall(ticket.id)}>
              <BellRing size={14} /> Rappeler
            </MenuItem>
          </>
        )}
        {permissions.canCall && ticket.status === 'SERVING' && (
          <>
            <MenuItem onSelect={() => actions.onComplete([ticket.id])}>
              <CheckCheck size={14} /> Terminer le service
            </MenuItem>
            <MenuItem onSelect={() => actions.onMarkIncomplete([ticket.id])}>
              <Flag size={14} /> Dossier incomplet
            </MenuItem>
          </>
        )}
        {canTransfer && (
          <MenuItem onSelect={() => actions.onTransfer([ticket.id])}>
            <ArrowRightLeft size={14} /> Transférer
          </MenuItem>
        )}
        {canPriority && (
          <MenuSub>
            <MenuSubTrigger><span className="flex items-center gap-2.5"><Flag size={14} className="text-[#64708A]" /> Priorité</span></MenuSubTrigger>
            <MenuSubPanel>
              <PriorityMenuItems current={ticket.priority} onSelect={(p) => actions.onChangePriority([ticket.id], p)} />
            </MenuSubPanel>
          </MenuSub>
        )}
        {ticket.status === 'CALLED' && permissions.canNoShow && (
          <MenuItem destructive onSelect={() => actions.onMarkAbsent([ticket.id])}>
            <UserRoundX size={14} /> Marquer absent
          </MenuItem>
        )}
        {(canCallNow || canTransfer || canPriority) && <MenuSeparator />}
        <MenuItem onSelect={() => actions.onPrint(ticket)}>
          <Printer size={14} /> Imprimer le ticket
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export const ACTION_MENU_TRIGGER_CLASS = cn(
  'inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[#E5E8EF] bg-white text-[#64708A] transition-colors hover:bg-[#F8FAFC] hover:text-brand-soil cursor-pointer outline-none data-[state=open]:bg-[#F1F3F7]',
);
