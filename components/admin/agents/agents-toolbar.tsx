'use client';

import { Columns3, Search, X } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { FilterPill } from '@/components/admin/ui/filter-pill';
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';
import { ViewTabs, type ViewTabItem } from '@/components/admin/ui/view-tabs';
import { ROLE_META, type AgentColumnKey, type AgentFilters, type AgentRole, type SavedAgentView } from './agents-types';
import { getBranchShortLabel } from './agents-data';
import { hasActiveAgentFilters } from './agents-utils';

export function AgentsToolbar({
  filters, onChange, onResetFilters, counts, branches, lockAgency, serviceOptions, savedViews, onOpenViewsModal,
  visibleCols, onToggleCol, onResetCols,
}: {
  filters: AgentFilters;
  onChange: (patch: Partial<AgentFilters>) => void;
  onResetFilters: () => void;
  counts: { all: number; online: number; pause: number; offline: number; disabled: number };
  branches: Branch[];
  lockAgency: boolean;
  serviceOptions: string[];
  savedViews: SavedAgentView[];
  onOpenViewsModal: () => void;
  visibleCols: Record<AgentColumnKey, boolean>;
  onToggleCol: (key: AgentColumnKey) => void;
  onResetCols: () => void;
}) {
  const tabs: ViewTabItem[] = [
    { value: 'all', label: 'Tous', count: counts.all },
    { value: 'online', label: 'En ligne', count: counts.online },
    { value: 'pause', label: 'En pause', count: counts.pause },
    { value: 'offline', label: 'Hors ligne', count: counts.offline },
    { value: 'disabled', label: 'Désactivés', count: counts.disabled },
    ...savedViews.map((v) => ({ value: v.id, label: v.label })),
  ];

  return (
    <div className="space-y-3">
      <ViewTabs
        tabs={tabs}
        value={filters.view}
        onChange={(view) => onChange({ view })}
        onAddView={onOpenViewsModal}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-[220px]">
          <Search size={12} className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Nom, matricule, email…"
            aria-label="Rechercher un agent"
            className="h-7 w-full rounded-[4px] border border-[#E5E8EF] bg-white pr-7 pl-7 text-[12px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ search: '' })}
              aria-label="Effacer la recherche"
              className="absolute top-1/2 right-2 -translate-y-1/2 text-[#94A3B8] hover:text-brand-soil cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {!lockAgency && (
          <FilterPill
            label="Agence"
            options={branches.map((b) => ({ value: b.id, label: `${getBranchShortLabel(b)} (${b.code})` }))}
            selected={filters.agencies}
            onChange={(agencies) => onChange({ agencies })}
          />
        )}
        <FilterPill
          label="Rôle"
          options={(Object.keys(ROLE_META) as AgentRole[]).map((r) => ({
            value: r, label: ROLE_META[r].label, dotColor: ROLE_META[r].color,
          }))}
          selected={filters.roles}
          onChange={(next) => onChange({ roles: next as AgentRole[] })}
        />
        <FilterPill
          label="Service"
          options={serviceOptions.map((s) => ({ value: s, label: s }))}
          selected={filters.services}
          onChange={(services) => onChange({ services })}
        />

        {hasActiveAgentFilters(filters, lockAgency) && (
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-[3px] px-1.5 text-[11.5px] font-medium text-brand-forest hover:underline cursor-pointer"
          >
            Réinitialiser
          </button>
        )}

        <div className="ml-auto">
          <Menu>
            <MenuTrigger asChild>
              <AdminButton size="sm" variant="secondary" icon={Columns3}>Colonnes</AdminButton>
            </MenuTrigger>
            <MenuContent align="end" className="min-w-[200px]">
              <MenuLabel>Colonnes optionnelles</MenuLabel>
              <MenuCheckboxItem
                checked={visibleCols.email}
                onCheckedChange={() => onToggleCol('email')}
                onSelect={(e) => e.preventDefault()}
              >
                Email
              </MenuCheckboxItem>
              <MenuCheckboxItem
                checked={visibleCols.services}
                onCheckedChange={() => onToggleCol('services')}
                onSelect={(e) => e.preventDefault()}
              >
                Services
              </MenuCheckboxItem>
              <MenuSeparator />
              <MenuItem onSelect={onResetCols}>Réinitialiser les colonnes</MenuItem>
            </MenuContent>
          </Menu>
        </div>
      </div>
    </div>
  );
}
