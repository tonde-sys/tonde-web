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
    'inline-flex h-6 items-center gap-1.5 rounded-[3px] px-2 text-[11.5px] font-medium text-white transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap';

  return (
    <div className="pointer-events-none sticky bottom-5 z-30 mt-3 flex h-9 items-center justify-center">
      <div
        role="region"
        aria-label="Actions groupées"
        className="pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-0.5 overflow-x-auto rounded-[4px] bg-[#0B0F17] px-1.5 py-1 text-white shadow-[0_12px_32px_-8px_rgba(10,14,26,0.42)] animate-in fade-in-0 slide-in-from-bottom-2 duration-150 [scrollbar-width:none]"
      >
        <button
          type="button"
          onClick={onClear}
          aria-label="Annuler la sélection"
          title="Annuler la sélection"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
        >
          <X size={12} />
        </button>
        <span className="flex items-center gap-1.5 px-1.5 text-[11.5px] whitespace-nowrap text-white/90">
          <span>Sélection</span>
          <span className="rounded-[3px] bg-white/15 px-1.5 py-0.5 text-[10.5px] font-semibold leading-none text-white">{selectedIds.length}</span>
        </span>

        <span className="mx-1 h-3.5 w-px shrink-0 bg-white/15" aria-hidden="true" />

        {permissions.canTransfer && (
          <button type="button" onClick={() => onTransfer(selectedIds)} className={actionBtn}>
            <ArrowRightLeft size={12} /> Transférer
          </button>
        )}

        {permissions.canPriority && (
          <Menu>
            <MenuTrigger asChild>
              <button type="button" className={actionBtn}>
                <Flag size={12} /> Priorité
              </button>
            </MenuTrigger>
            <MenuContent side="top" align="center" className="w-[168px]">
              <PriorityMenuItems onSelect={(p) => onChangePriority(selectedIds, p)} />
            </MenuContent>
          </Menu>
        )}

        {permissions.canCall && (
          <button type="button" onClick={() => onCall(selectedIds)} className={actionBtn} title="Appeler les tickets en attente sélectionnés sur les guichets libres">
            <BellRing size={12} /> Appeler
          </button>
        )}

        <button type="button" onClick={() => onExport(selectedIds)} className={actionBtn}>
          <Download size={12} /> Exporter
        </button>

        <Menu>
          <MenuTrigger asChild>
            <button type="button" aria-label="Plus d’actions groupées" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer">
              <MoreHorizontal size={13} />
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
