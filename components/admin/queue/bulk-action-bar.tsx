'use client';

import { ArrowRightLeft, BellRing, Download, Flag, MoreHorizontal, X } from 'lucide-react';
import {
  Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger,
} from '@/components/admin/ui/menu';
import type { PriorityLevel } from '@/types/tonde';
import type { QueuePermissions } from './queue-types';
import { PriorityMenuItems } from './ticket-action-menu';

export function BulkActionBar({
  selectedIds, permissions, onClear, onTransfer, onChangePriority, onCall, onExport, onMarkAbsent,
}: {
  selectedIds: string[];
  permissions: QueuePermissions;
  onClear: () => void;
  onTransfer: (ids: string[]) => void;
  onChangePriority: (ids: string[], priority: PriorityLevel) => void;
  onCall: (ids: string[]) => void;
  onExport: (ids: string[]) => void;
  onMarkAbsent: (ids: string[]) => void;
}) {
  if (selectedIds.length === 0) return null;

  const actionBtn =
    'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white cursor-pointer whitespace-nowrap';

  return (
    <div className="pointer-events-none sticky bottom-6 z-30 mt-4 flex h-11 items-center justify-center">
      <div
        role="region"
        aria-label="Actions groupées"
        className="pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-full bg-[#0B0F17] p-1.5 text-white shadow-[0_16px_40px_-12px_rgba(10,14,26,0.45)] animate-in fade-in-0 slide-in-from-bottom-2 duration-150 [scrollbar-width:none]"
      >
        <button
          type="button"
          onClick={onClear}
          aria-label="Annuler la sélection"
          title="Annuler la sélection"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
        >
          <X size={13} />
        </button>
        <span className="px-2 text-[12px] whitespace-nowrap text-white/85">
          <span className="font-semibold text-white">{selectedIds.length}</span> sélectionné{selectedIds.length > 1 ? 's' : ''}
        </span>

        <span className="mx-1.5 h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />

        {permissions.canTransfer && (
          <button type="button" onClick={() => onTransfer(selectedIds)} className={actionBtn}>
            <ArrowRightLeft size={13} /> Transférer
          </button>
        )}

        {permissions.canPriority && (
          <Menu>
            <MenuTrigger asChild>
              <button type="button" className={actionBtn}>
                <Flag size={13} /> Priorité
              </button>
            </MenuTrigger>
            <MenuContent side="top" align="center" className="w-[168px]">
              <PriorityMenuItems onSelect={(p) => onChangePriority(selectedIds, p)} />
            </MenuContent>
          </Menu>
        )}

        {permissions.canCall && (
          <button type="button" onClick={() => onCall(selectedIds)} className={actionBtn} title="Appeler les tickets en attente sélectionnés sur les guichets libres">
            <BellRing size={13} /> Appeler
          </button>
        )}

        <button type="button" onClick={() => onExport(selectedIds)} className={actionBtn}>
          <Download size={13} /> Exporter
        </button>

        <Menu>
          <MenuTrigger asChild>
            <button type="button" aria-label="Plus d’actions groupées" className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/10 hover:text-white cursor-pointer">
              <MoreHorizontal size={15} />
            </button>
          </MenuTrigger>
          <MenuContent side="top" align="end">
            {permissions.canNoShow && (
              <MenuItem onSelect={() => onMarkAbsent(selectedIds)}>Marquer absents (appelés)</MenuItem>
            )}
            <MenuSeparator />
            <MenuItem onSelect={onClear}>Tout désélectionner</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </div>
  );
}
