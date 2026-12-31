'use client';

import { useEffect, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Download, Info, Tv } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { POPOVER_CONTENT_CLASS } from '@/components/admin/ui/filter-pill';
import { cn } from '@/lib/utils';

export function DashboardHeader({
  branchName, branchCode, onExport,
}: {
  branchName: string;
  branchCode: string;
  onExport: () => void;
}) {
  const [dateLabel, setDateLabel] = useState('Aujourd’hui');

  useEffect(() => {
    const formatted = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date());
    setDateLabel(formatted.charAt(0).toUpperCase() + formatted.slice(1));
  }, []);

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil">Aperçu</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#64708A]">
          <span className="font-medium text-brand-soil">{branchName}</span>
          <span className="font-mono text-[11.5px] text-[#94A3B8]">({branchCode})</span>
          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
          <span>{dateLabel}</span>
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
                  Indicateurs, file et guichets issus de la session locale de démonstration. Vos actions mettent à jour cet aperçu et la page Files d’attente.
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-[#EEF1F6] pt-3 text-[11px] text-[#64708A]">
                  <li><span className="font-mono font-semibold text-brand-soil">W-01</span> — jeton de session réel (login actuellement simulé)</li>
                  <li><span className="font-mono font-semibold text-brand-soil">W-03</span> — endpoints tickets et historique d’affluence à connecter</li>
                  <li><span className="font-mono font-semibold text-brand-soil">B-12</span> — sémantique priorité / transfert à confirmer</li>
                </ul>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <AdminButton variant="secondary" icon={Download} onClick={onExport}>Exporter</AdminButton>
        <AdminButton
          variant="primary"
          icon={Tv}
          onClick={() => window.open('/tv', '_blank', 'noopener,noreferrer')}
        >
          Écran TV
        </AdminButton>
      </div>
    </header>
  );
}
