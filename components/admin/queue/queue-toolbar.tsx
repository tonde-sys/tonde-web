'use client';

import { useState, type ReactNode } from 'react';
import { Check, Columns3, LayoutList, Monitor, PanelRight, Pause, Play, Search, X } from 'lucide-react';
import { PRIORITY_LABELS } from '@/components/admin/ui/admin-badge';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AllFiltersPill, FilterPill } from '@/components/admin/ui/filter-pill';
import { ViewTabs, type ViewTabItem } from '@/components/admin/ui/view-tabs';
import { TICKET_STATUS_LABELS } from '@/components/admin/ui/admin-badge';
import type { TicketStatus } from '@/types/tonde';
import { cn } from '@/lib/utils';
import {
  CHANNEL_META, type Guichet, type QueueFilters, type QueueLayoutMode, type QueueTicket, type SavedView, type TicketChannel,
} from './queue-types';
import { SaveViewDialog } from './save-view-dialog';

function CheckRow({ checked, label, onClick, dotColor }: { checked: boolean; label: string; onClick: () => void; dotColor?: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={onClick} className="flex w-full items-center gap-2.5 rounded-[3px] px-2 py-1.5 text-left text-[12px] font-medium text-brand-soil transition-colors hover:bg-[#F1F3F7]">
      <span className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border', checked ? 'border-[#0B0F17] bg-[#0B0F17] text-white' : 'border-[#CBD5E1] bg-white')}>
        {checked && <Check size={11} strokeWidth={3} />}
      </span>
      {dotColor && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: dotColor }} />}
      <span className="truncate">{label}</span>
    </button>
  );
}

export function QueueToolbar({
  tickets, filters, onFiltersChange, onResetFilters, hasActiveFilters, services, guichets, layoutMode, onLayoutModeChange, railOpen, onToggleRail, liveSimEnabled, onToggleSim, savedViews, onAddSavedView, onRemoveSavedView,
}: {
  tickets: QueueTicket[];
  filters: QueueFilters;
  onFiltersChange: (patch: Partial<QueueFilters>) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  services: string[];
  guichets: Guichet[];
  layoutMode: QueueLayoutMode;
  onLayoutModeChange: (m: QueueLayoutMode) => void;
  railOpen: boolean;
  onToggleRail: () => void;
  liveSimEnabled: boolean;
  onToggleSim: () => void;
  savedViews: SavedView[];
  onAddSavedView: (preset: SavedView['preset'], label: string) => void;
  onRemoveSavedView: (id: string) => void;
}) {
  const [saveOpen, setSaveOpen] = useState(false);
  const count = (s: TicketStatus) => tickets.filter((t) => t.status === s).length;

  const tabs: ViewTabItem[] = [
    { value: 'ALL', label: 'Tous' },
    { value: 'WAITING', label: 'En attente', count: count('WAITING') },
    { value: 'CALLED', label: 'Appelés', count: count('CALLED') },
    { value: 'SERVING', label: 'En service', count: count('SERVING') },
    { value: 'DONE', label: 'Terminés', count: count('DONE') },
    { value: 'ABSENT', label: 'Absents', count: count('ABSENT') },
    ...savedViews.map((v) => ({ value: v.id, label: v.label })),
  ];
  if (!tabs.some((t) => t.value === filters.view)) {
    const known = (Object.keys(TICKET_STATUS_LABELS) as TicketStatus[]).find((k) => k === filters.view);
    if (known) tabs.push({ value: known, label: TICKET_STATUS_LABELS[known], count: count(known) });
  }

  const priorityDots: Record<string, string> = { urgent: '#F43F5E', vip: '#0284C7', priority: '#6C47FF', standard: '#94A3B8' };
  const modes: { key: QueueLayoutMode; label: string; icon: ReactNode }[] = [
    { key: 'table', label: 'Tableau', icon: <LayoutList size={12} /> },
    { key: 'status', label: 'Statuts', icon: <Columns3 size={12} /> },
    { key: 'guichets', label: 'Guichets', icon: <Monitor size={12} /> },
  ];

  const toggleChannel = (ch: TicketChannel) => {
    const next = filters.channel.includes(ch) ? filters.channel.filter((c) => c !== ch) : [...filters.channel, ch];
    onFiltersChange({ channel: next });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <ViewTabs tabs={tabs} value={filters.view} onChange={(view) => onFiltersChange({ view })} onAddView={() => setSaveOpen(true)} />
        </div>
        <div className="flex items-center gap-2">
          <AdminButton
            size="sm"
            variant={liveSimEnabled ? 'primary' : 'secondary'}
            icon={liveSimEnabled ? Pause : Play}
            onClick={onToggleSim}
            title="Simule des arrivées fictives toutes les 13 s, mises en tampon sans déplacer la liste"
          >
            {liveSimEnabled ? 'Simulation active' : 'Simuler le flux'}
          </AdminButton>
          <AdminButton
            size="sm"
            variant="secondary"
            icon={PanelRight}
            onClick={onToggleRail}
            aria-pressed={railOpen}
            className={cn(!railOpen && 'text-[#64708A]')}
          >
            Synthèse
          </AdminButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[200px]">
          <Search size={12} className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            placeholder="Code, visiteur…"
            aria-label="Rechercher un ticket"
            className="h-7 w-full rounded-[4px] border border-[#E5E8EF] bg-white pr-7 pl-7 text-[12px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none"
          />
          {filters.search && (
            <button type="button" onClick={() => onFiltersChange({ search: '' })} aria-label="Effacer la recherche" className="absolute top-1/2 right-2 -translate-y-1/2 text-[#94A3B8] hover:text-brand-soil">
              <X size={12} />
            </button>
          )}
        </div>

        <FilterPill label="Service" options={services.map((s) => ({ value: s, label: s }))} selected={filters.service} onChange={(service) => onFiltersChange({ service })} />
        <FilterPill
          label="Priorité"
          options={(['urgent', 'vip', 'priority', 'standard'] as const).map((p) => ({ value: p, label: PRIORITY_LABELS[p], dotColor: priorityDots[p] }))}
          selected={filters.priority}
          onChange={(next) => onFiltersChange({ priority: next as QueueFilters['priority'] })}
        />
        <FilterPill
          label="Guichet"
          options={guichets.map((g) => ({ value: g.code, label: `${g.code} · ${g.state === 'online' ? 'Ouvert' : g.state === 'pause' ? 'Pause' : 'Fermé'}` }))}
          selected={filters.guichet}
          onChange={(guichet) => onFiltersChange({ guichet })}
        />
        <FilterPill
          label="Arrivée"
          options={[{ value: '30m', label: '30 dernières minutes' }, { value: '1h', label: 'Dernière heure' }]}
          selected={filters.arrival === 'all' ? [] : [filters.arrival]}
          onChange={(arr) => onFiltersChange({ arrival: arr.length ? (arr[arr.length - 1] as '30m' | '1h') : 'all' })}
        />

        <AllFiltersPill activeCount={filters.channel.length + (filters.slaOnly ? 1 : 0)}>
          <div className="px-2 pt-1.5 pb-1 text-[11px] font-medium text-[#94A3B8]">Canal d’émission</div>
          {(Object.keys(CHANNEL_META) as TicketChannel[]).map((ch) => (
            <CheckRow key={ch} checked={filters.channel.includes(ch)} label={CHANNEL_META[ch].label} onClick={() => toggleChannel(ch)} />
          ))}
          <div className="my-1.5 border-t border-[#EEF1F6]" />
          <CheckRow checked={filters.slaOnly} label="Seuil SLA dépassé uniquement" onClick={() => onFiltersChange({ slaOnly: !filters.slaOnly })} />
          {hasActiveFilters && (
            <div className="mt-1.5 border-t border-[#EEF1F6] px-1 pt-1.5">
              <button type="button" onClick={onResetFilters} className="w-full rounded-[3px] px-2 py-1 text-left text-[11px] font-medium text-[#BE123C] hover:bg-[#F43F5E]/[0.06]">
                Réinitialiser tous les filtres
              </button>
            </div>
          )}
        </AllFiltersPill>

        <div className="ml-auto flex items-center rounded-[4px] border border-[#E5E8EF] bg-white p-0.5">
          {modes.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => onLayoutModeChange(m.key)}
              aria-pressed={layoutMode === m.key}
              className={cn(
                'inline-flex h-6 items-center gap-1.5 rounded-[3px] px-2 text-[11.5px] font-medium transition-colors cursor-pointer',
                layoutMode === m.key ? 'bg-[#0B0F17] text-white' : 'text-[#64708A] hover:text-brand-soil',
              )}
            >
              {m.icon}
              <span className="hidden md:inline">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <SaveViewDialog
        open={saveOpen}
        onOpenChange={setSaveOpen}
        savedViews={savedViews}
        onAdd={onAddSavedView}
        onRemove={onRemoveSavedView}
        onSelect={(id) => onFiltersChange({ view: id })}
      />
    </div>
  );
}
