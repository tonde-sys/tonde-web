'use client';

import { CheckCircle2, Clock, Download, MoreHorizontal, OctagonX, Wrench, X } from 'lucide-react';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';

const ACTION_BTN =
  'inline-flex h-6 items-center gap-1.5 rounded-[3px] px-2 text-[11.5px] font-medium text-white transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap';

export function LocationsBulkBar({
  selectedCount, canEdit, onClear, onSchedule, onExport, onStatus,
}: {
  selectedCount: number;
  canEdit: boolean;
  onClear: () => void;
  onSchedule: () => void;
  onExport: () => void;
  onStatus: (status: 'active' | 'maintenance' | 'closed') => void;
}) {
  if (selectedCount === 0) return null;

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
          <span className="rounded-[3px] bg-white/15 px-1.5 py-0.5 text-[10.5px] font-semibold leading-none text-white">{selectedCount}</span>
        </span>

        <span className="mx-1 h-3.5 w-px shrink-0 bg-white/15" aria-hidden="true" />

        {canEdit && (
          <button type="button" onClick={onSchedule} className={ACTION_BTN}>
            <Clock size={12} /> Modifier horaires
          </button>
        )}
        <button type="button" onClick={onExport} className={ACTION_BTN}>
          <Download size={12} /> Exporter
        </button>

        {canEdit && (
          <Menu>
            <MenuTrigger asChild>
              <button
                type="button"
                aria-label="Plus d’actions groupées"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <MoreHorizontal size={13} />
              </button>
            </MenuTrigger>
            <MenuContent side="top" align="end">
              <MenuItem onSelect={() => onStatus('maintenance')}>
                <Wrench size={13} /> Passer en maintenance
              </MenuItem>
              <MenuItem onSelect={() => onStatus('active')}>
                <CheckCircle2 size={13} /> Réactiver l’agence
              </MenuItem>
              <MenuSeparator />
              <MenuItem destructive onSelect={() => onStatus('closed')}>
                <OctagonX size={13} /> Fermer temporairement
              </MenuItem>
            </MenuContent>
          </Menu>
        )}
      </div>
    </div>
  );
}
