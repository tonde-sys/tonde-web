'use client';

import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, Download, Info } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { FilterPill, POPOVER_CONTENT_CLASS } from '@/components/admin/ui/filter-pill';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/admin/ui/menu';
import { cn } from '@/lib/utils';
import { PERIOD_LABELS, type AnalyticsPeriod } from './analytics-data';

export function AnalyticsHeader({
  period, onPeriodChange, branches, selectedBranchIds, onBranchIdsChange, lockAgency, branchCode, branchName, onExport,
}: {
  period: AnalyticsPeriod;
  onPeriodChange: (p: AnalyticsPeriod) => void;
  branches: Branch[];
  selectedBranchIds: string[];
  onBranchIdsChange: (ids: string[]) => void;
  lockAgency: boolean;
  branchCode: string;
  branchName: string;
  onExport: () => void;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.025em] text-brand-soil">Statistiques</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#64708A]">
          <span className="font-medium text-brand-soil">{lockAgency ? branchName : 'Analytique multi-agences'}</span>
          {lockAgency && <span className="font-mono text-[11.5px] text-[#94A3B8]">({branchCode})</span>}
          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
          <span>Performance des flux, SLA et qualité de service</span>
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
                  <p className="text-[13px] font-semibold text-brand-soil">Séries analytiques de démonstration</p>
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-[#64708A]">
                  Courbes, tranches d’attente et notes sont des séries locales déterministes calibrées sur les indicateurs moyens du store (non des historiques serveur). L’export CSV reflète exactement les chiffres affichés à l’écran.
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-[#EEF1F6] pt-3 text-[11px] text-[#64708A]">
                  <li><span className="font-mono font-semibold text-brand-soil">W-01</span> — session authentifiée réelle à brancher</li>
                  <li><span className="font-mono font-semibold text-brand-soil">W-03</span> — endpoint d’agrégats analytiques à définir avec Vital</li>
                </ul>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Menu>
          <MenuTrigger asChild>
            <AdminButton variant="secondary">
              {PERIOD_LABELS[period]} <ChevronDown size={11} className="ml-1 text-[#94A3B8]" />
            </AdminButton>
          </MenuTrigger>
          <MenuContent align="end" className="min-w-[180px]">
            {(Object.keys(PERIOD_LABELS) as AnalyticsPeriod[]).map((p) => (
              <MenuItem key={p} onSelect={() => onPeriodChange(p)}>
                <span className="flex-1">{PERIOD_LABELS[p]}</span>
                {period === p && <Check size={12} className="text-brand-forest" />}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>

        {!lockAgency && (
          <FilterPill
            label="Agence"
            options={branches.map((b) => ({ value: b.id, label: `${b.code} · ${b.city}` }))}
            selected={selectedBranchIds}
            onChange={onBranchIdsChange}
          />
        )}
        <AdminButton variant="primary" icon={Download} onClick={onExport}>Exporter</AdminButton>
      </div>
    </header>
  );
}
