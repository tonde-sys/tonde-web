'use client';

import { useMemo, useRef } from 'react';
import { ArrowDown, ArrowUp, Building2 } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { cn } from '@/lib/utils';
import { LocationsTableRow } from './locations-table-row';
import type { LocationSortKey } from './locations-types';

function SortTh({
  label, colKey, sortKey, sortDir, onSort, align = 'left', className,
}: {
  label: string;
  colKey: LocationSortKey;
  sortKey: LocationSortKey;
  sortDir: 'asc' | 'desc';
  onSort: (k: LocationSortKey) => void;
  align?: 'left' | 'right';
  className?: string;
}) {
  const active = sortKey === colKey;
  return (
    <th
      scope="col"
      aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn(
        'border-b border-[#E5E8EF] px-3 py-2.5 text-[12px] font-medium whitespace-nowrap text-[#64708A]',
        align === 'right' ? 'text-right' : 'text-left',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className={cn(
          'inline-flex items-center gap-1 rounded-[3px] transition-colors hover:text-brand-soil cursor-pointer',
          active && 'font-semibold text-brand-soil',
        )}
      >
        {label}
        {active && (sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </button>
    </th>
  );
}

const StaticTh = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <th scope="col" className={cn('border-b border-[#E5E8EF] px-3 py-2.5 text-left text-[12px] font-medium whitespace-nowrap text-[#64708A]', className)}>
    {children}
  </th>
);

export function LocationsTable({
  branches, totalInScope, canEdit, canChangeStatus, selectedIds, activeBranchId, maxWaitMinutes,
  sortKey, sortDir, hasFilters, onToggleSelect, onToggleAll, onSort, onResetFilters, onOpen, onPilot, onStatus,
}: {
  branches: Branch[];
  totalInScope: number;
  canEdit: boolean;
  canChangeStatus: boolean;
  selectedIds: string[];
  activeBranchId: string;
  maxWaitMinutes: number;
  sortKey: LocationSortKey;
  sortDir: 'asc' | 'desc';
  hasFilters: boolean;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  onSort: (k: LocationSortKey) => void;
  onResetFilters: () => void;
  onOpen: (id: string, edit?: boolean) => void;
  onPilot: (id: string) => void;
  onStatus: (id: string, status: Branch['status']) => void;
}) {
  const headCheckboxRef = useRef<HTMLInputElement>(null);
  const visibleIds = useMemo(() => branches.map((b) => b.id), [branches]);
  const selectedVisible = visibleIds.filter((id) => selectedIds.includes(id));
  const allChecked = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  if (headCheckboxRef.current) {
    headCheckboxRef.current.indeterminate = selectedVisible.length > 0 && !allChecked;
  }

  return (
    <div>
      <div className={cn('relative overflow-x-auto', SCROLLBAR_LIGHT)}>
        <table className="w-full min-w-[1000px] border-collapse bg-white">
          <thead>
            <tr>
              {canEdit && (
                <th scope="col" className="w-9 border-b border-[#E5E8EF] px-3 py-2.5">
                  <input
                    ref={headCheckboxRef}
                    type="checkbox"
                    aria-label="Sélectionner toutes les agences affichées"
                    checked={allChecked}
                    onChange={onToggleAll}
                    className="h-3.5 w-3.5 accent-[#0B0F17] cursor-pointer"
                  />
                </th>
              )}
              <SortTh label="Agence" colKey="name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <StaticTh>Code</StaticTh>
              <StaticTh>Services</StaticTh>
              <SortTh label="Guichets actifs" colKey="counters" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <SortTh label="En attente" colKey="waiting" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <SortTh label="AWT" colKey="awt" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <StaticTh>No-show</StaticTh>
              <StaticTh>Statut</StaticTh>
              <StaticTh>Responsable</StaticTh>
              <th scope="col" className="w-10 border-b border-[#E5E8EF] px-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <LocationsTableRow
                key={b.id}
                branch={b}
                canEdit={canEdit}
                canChangeStatus={canChangeStatus}
                isSelected={selectedIds.includes(b.id)}
                isPilotBranch={b.id === activeBranchId}
                maxWaitMinutes={maxWaitMinutes}
                onToggleSelect={onToggleSelect}
                onOpen={onOpen}
                onPilot={onPilot}
                onStatus={onStatus}
              />
            ))}
            {branches.length === 0 && (
              <tr>
                <td colSpan={canEdit ? 11 : 10} className="py-14 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#94A3B8]">
                    <Building2 size={18} />
                  </span>
                  <p className="mt-3 text-[13px] font-medium text-brand-soil">Aucune agence trouvée</p>
                  <p className="mt-1 text-[12px] text-[#64708A]">Essayez d’ajuster vos filtres ou votre recherche.</p>
                  {hasFilters && (
                    <button type="button" onClick={onResetFilters} className="mt-4 inline-flex h-8 items-center rounded-[4px] bg-[#F3F4F6] px-3 text-[12px] font-medium text-brand-soil hover:bg-[#E8EAEF]">
                      Réinitialiser les filtres
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64708A]">
        <span>{branches.length} agence{branches.length > 1 ? 's' : ''} affichée{branches.length > 1 ? 's' : ''}{branches.length !== totalInScope ? ` sur ${totalInScope} dans le périmètre` : ''}</span>
        <span className="text-[11px] text-[#94A3B8]">Session démo · cliquez une ligne pour ouvrir la fiche</span>
      </div>
    </div>
  );
}
