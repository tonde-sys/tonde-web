'use client';

import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Download, Info, Plus } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { POPOVER_CONTENT_CLASS } from '@/components/admin/ui/filter-pill';
import { cn } from '@/lib/utils';

export function LocationsHeader({
  scopeLabel, canCreate, onExport, onCreate,
}: {
  scopeLabel: string;
  canCreate: boolean;
  onExport: () => void;
  onCreate: () => void;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil">Agences</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#64708A]">
          <span>Réseau multi-sites</span>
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
                  <p className="text-[13px] font-semibold text-brand-soil">Référentiel local de démonstration</p>
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-[#64708A]">
                  Les agences proviennent du store local partagé de cette session navigateur. Créations, modifications d’horaires et changements de statut mettent à jour le store en mémoire uniquement — rien n’est enregistré sur un serveur.
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-[#EEF1F6] pt-3 text-[11px] text-[#64708A]">
                  <li><span className="font-mono font-semibold text-brand-soil">W-01</span> — session authentifiée réelle non branchée</li>
                  <li><span className="font-mono font-semibold text-brand-soil">W-03 / W-04</span> — API agences et référentiel à confirmer</li>
                  <li><span className="font-mono font-semibold text-brand-soil">Carte</span> — coordonnées GPS approximatives locales</li>
                </ul>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <AdminButton variant="secondary" icon={Download} onClick={onExport}>Exporter</AdminButton>
        {canCreate && (
          <AdminButton variant="primary" icon={Plus} onClick={onCreate}>Nouvelle agence</AdminButton>
        )}
      </div>
    </header>
  );
}
