'use client';

import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Download, Info, Plus } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';
import { POPOVER_CONTENT_CLASS } from '@/components/admin/ui/filter-pill';
import { cn } from '@/lib/utils';
import type { QueuePermissions } from './queue-types';

export function QueuePageHeader({
  branchLabel, branchCode, filteredCount, totalCount, onExport, onCreate, permissions,
}: {
  branchLabel: string;
  branchCode: string;
  filteredCount: number;
  totalCount: number;
  onExport: (scope: 'filtered' | 'all') => void;
  onCreate: () => void;
  permissions: QueuePermissions;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil">Files d’attente</h1>
          <span className="rounded-md bg-[#EEF1F6] px-2 py-0.5 text-[11px] font-medium text-[#64708A]">Cockpit</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px] text-[#64708A]">
          <span className="max-w-[320px] truncate sm:max-w-none">{branchLabel}</span>
          <span className="font-mono text-[11.5px] text-[#94A3B8]">({branchCode})</span>
          <span className="text-[#CBD5E1]">·</span>
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E8EF] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#475569] transition-colors hover:border-[#CBD5E1] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/25"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                <span>Données fictives (Démo)</span>
                <ChevronDown size={11} className="text-[#94A3B8]" />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content align="start" sideOffset={8} className={cn(POPOVER_CONTENT_CLASS, 'w-[330px] p-4')}>
                <div className="flex items-center gap-2">
                  <Info size={14} className="text-[#B45309]" />
                  <p className="text-[13px] font-semibold text-brand-soil">Mode démonstration explicite</p>
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-[#64708A]">
                  Données locales fictives alignées sur l’écran TV. Aucun appel réseau n’est simulé : vos actions modifient uniquement l’état de cet écran.
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-[#EEF1F6] pt-3 text-[11px] text-[#64708A]">
                  <li><span className="font-mono font-semibold text-brand-soil">W-01</span> — jeton de session réel (login actuellement simulé)</li>
                  <li><span className="font-mono font-semibold text-brand-soil">W-03</span> — branchement des endpoints tickets de l’API</li>
                  <li><span className="font-mono font-semibold text-brand-soil">B-12</span> — sémantique priorité / <span className="font-mono">TRANSFERRED</span> à confirmer par le backend</li>
                </ul>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Menu>
          <MenuTrigger asChild>
            <AdminButton variant="secondary" icon={Download}>Exporter</AdminButton>
          </MenuTrigger>
          <MenuContent align="end" className="w-[248px]">
            <MenuItem onSelect={() => onExport('filtered')}>
              <Download size={14} /> Vue affichée ({filteredCount} lignes · CSV)
            </MenuItem>
            <MenuItem onSelect={() => onExport('all')}>
              <Download size={14} /> Tous les tickets ({totalCount} lignes · CSV)
            </MenuItem>
            <MenuSeparator />
            <MenuItem disabled title="jsPDF non installé — export PDF à ajouter avec W-03">PDF du jour (bientôt disponible)</MenuItem>
          </MenuContent>
        </Menu>
        {permissions.canCreate && (
          <AdminButton variant="primary" icon={Plus} onClick={onCreate}>Créer un ticket</AdminButton>
        )}
      </div>
    </header>
  );
}
