'use client';

import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Download, Info, Plus } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { POPOVER_CONTENT_CLASS } from '@/components/admin/ui/filter-pill';
import { cn } from '@/lib/utils';

export function AgentsHeader({
  branchName, branchCode, scopeLabel, canInvite, onExport, onInvite,
}: {
  branchName: string;
  branchCode: string;
  scopeLabel: string;
  canInvite: boolean;
  onExport: () => void;
  onInvite: () => void;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil">Agents</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#64708A]">
          <span className="font-medium text-brand-soil">{branchName}</span>
          <span className="font-mono text-[11.5px] text-[#94A3B8]">({branchCode})</span>
          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
          <span>{scopeLabel}</span>
          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] py-0.5 text-[11.5px] font-medium text-[#92400E] outline-none transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-brand-forest/25"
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
                  Liste des agents, performances et permissions issues d’une session locale. Invitations, éditions et réaffectations mettent à jour cet écran uniquement (aucun e-mail envoyé, aucun changement serveur).
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-[#EEF1F6] pt-3 text-[11px] text-[#64708A]">
                  <li><span className="font-mono font-semibold text-brand-soil">W-01</span> — jeton de session réel à brancher au login</li>
                  <li><span className="font-mono font-semibold text-brand-soil">W-03</span> — endpoints agents, invitations et permissions à connecter</li>
                  <li><span className="font-mono font-semibold text-brand-soil">RBAC</span> — permissions fines locales, non persistées en base</li>
                </ul>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <AdminButton variant="secondary" icon={Download} onClick={onExport}>Exporter</AdminButton>
        {canInvite && (
          <AdminButton variant="primary" icon={Plus} onClick={onInvite}>Inviter un agent</AdminButton>
        )}
      </div>
    </header>
  );
}
