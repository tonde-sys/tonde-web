'use client';

import { List, Map as MapIcon, RotateCcw, Search } from 'lucide-react';
import { FilterPill } from '@/components/admin/ui/filter-pill';
import { ViewTabs } from '@/components/admin/ui/view-tabs';
import { cn } from '@/lib/utils';
import { BRANCH_STATUS_META, type BranchStatus, type LocationFilters } from './locations-types';

export function LocationsToolbar({
  tabsValue, onTabsChange, counts, filters, onChangeFilters, onResetFilters,
  cityOptions, onOpenViewsModal, mode, onModeChange, showReset,
}: {
  tabsValue: string;
  onTabsChange: (value: string) => void;
  counts: Record<'all' | BranchStatus, number>;
  filters: LocationFilters;
  onChangeFilters: (patch: Partial<LocationFilters>) => void;
  onResetFilters: () => void;
  cityOptions: string[];
  onOpenViewsModal: () => void;
  mode: 'table' | 'map';
  onModeChange: (mode: 'table' | 'map') => void;
  showReset: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ViewTabs
          value={tabsValue}
          onChange={onTabsChange}
          onAddView={onOpenViewsModal}
          tabs={[
            { value: 'all', label: 'Toutes', count: counts.all },
            { value: 'active', label: 'Actives', count: counts.active },
            { value: 'maintenance', label: 'Maintenance', count: counts.maintenance },
            { value: 'closed', label: 'Fermées', count: counts.closed },
          ]}
        />

        <div className="flex items-center rounded-[4px] border border-[#E5E8EF] p-0.5" role="group" aria-label="Mode d’affichage">
          <button
            type="button"
            aria-label="Affichage en tableau"
            aria-pressed={mode === 'table'}
            onClick={() => onModeChange('table')}
            className={cn(
              'flex h-6 items-center gap-1.5 rounded-[3px] px-2 text-[11.5px] font-medium transition-colors cursor-pointer',
              mode === 'table' ? 'bg-[#0B0F17] text-white' : 'text-[#64708A] hover:text-brand-soil',
            )}
          >
            <List size={12} /> Tableau
          </button>
          <button
            type="button"
            aria-label="Affichage sur carte"
            aria-pressed={mode === 'map'}
            onClick={() => onModeChange('map')}
            className={cn(
              'flex h-6 items-center gap-1.5 rounded-[3px] px-2 text-[11.5px] font-medium transition-colors cursor-pointer',
              mode === 'map' ? 'bg-[#0B0F17] text-white' : 'text-[#64708A] hover:text-brand-soil',
            )}
          >
            <MapIcon size={12} /> Carte
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher une agence"
            value={filters.search}
            onChange={(e) => onChangeFilters({ search: e.target.value })}
            placeholder="Rechercher nom, code, ville, responsable…"
            className="h-8 w-full rounded-[4px] border border-[#E5E8EF] bg-white pl-8 pr-2.5 text-[12px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-brand-forest/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <FilterPill
            label="Ville"
            options={cityOptions.map((c) => ({ value: c, label: c }))}
            selected={filters.cities}
            onChange={(cities) => onChangeFilters({ cities })}
          />
          <FilterPill
            label="Statut"
            options={(Object.keys(BRANCH_STATUS_META) as BranchStatus[]).map((s) => ({
              value: s, label: BRANCH_STATUS_META[s].label, dotColor: BRANCH_STATUS_META[s].dot,
            }))}
            selected={filters.statuses}
            onChange={(vals) => onChangeFilters({ statuses: vals as BranchStatus[] })}
          />
          {showReset && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2 text-[11.5px] font-medium text-[#64708A] transition-colors hover:bg-[#F3F4F6] hover:text-brand-soil cursor-pointer"
            >
              <RotateCcw size={11} /> Réinitialiser
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
