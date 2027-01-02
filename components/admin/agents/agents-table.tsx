'use client';

import { ArrowDown, ArrowUp, ArrowUpDown, Users } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AgentTableRow, CheckboxBox } from './agents-table-row';
import type {
  AgentColumnKey, AgentPermissionsMatrix, AgentRecord, AgentSortDir, AgentSortKey,
} from './agents-types';

const TH_BASE = 'h-9 px-1.5 text-[12px] font-medium text-[#64708A] whitespace-nowrap';

function SortTh({
  label, sortKey, activeKey, dir, onSort, align = 'left',
}: {
  label: string;
  sortKey: AgentSortKey;
  activeKey: AgentSortKey;
  dir: AgentSortDir;
  onSort: (key: AgentSortKey) => void;
  align?: 'left' | 'right';
}) {
  const active = activeKey === sortKey;
  const Icon = active ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn(TH_BASE, align === 'right' && 'text-right')}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn('inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer outline-none focus-visible:underline', active ? 'text-brand-soil' : 'text-[#64708A] hover:text-brand-soil')}
      >
        {label}
        <Icon size={11} className={active ? 'text-brand-forest' : 'text-[#94A3B8]'} />
      </button>
    </th>
  );
}

export function AgentsTable({
  agents, totalInScope, branches, maxHandleMinutes, selectedIds, perms, visibleCols, sortKey, sortDir, hasFilters,
  onToggleSelect, onToggleAll, onSort, onResetFilters, onOpen, onReassign, onResetPin, onToggleActive,
}: {
  agents: AgentRecord[];
  totalInScope: number;
  branches: Branch[];
  maxHandleMinutes: number;
  selectedIds: string[];
  perms: AgentPermissionsMatrix;
  visibleCols: Record<AgentColumnKey, boolean>;
  sortKey: AgentSortKey;
  sortDir: AgentSortDir;
  hasFilters: boolean;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  onSort: (key: AgentSortKey) => void;
  onResetFilters: () => void;
  onOpen: (id: string, edit?: boolean) => void;
  onReassign: (id: string) => void;
  onResetPin: (id: string) => void;
  onToggleActive: (id: string) => void;
}) {
  const colSpan = 10 + (visibleCols.email ? 1 : 0) + (visibleCols.services ? 1 : 0);
  const pageIds = agents.map((a) => a.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const someSelected = pageIds.some((id) => selectedIds.includes(id));
  const selectedInView = selectedIds.filter((id) => pageIds.includes(id)).length;

  return (
    <section aria-label="Liste des agents" className="bg-white">
      <div className={cn('relative overflow-x-auto', SCROLLBAR_LIGHT)}>
        <table className={cn('w-full border-collapse text-left', (visibleCols.email || visibleCols.services) ? 'min-w-[1100px]' : 'min-w-[900px]')}>
          <thead>
            <tr className="border-b border-[#E5E8EF]">
              <th className="h-9 w-9 py-0 pr-1.5 pl-0">
                <CheckboxBox
                  checked={allSelected}
                  mixed={!allSelected && someSelected}
                  onToggle={onToggleAll}
                  label="Sélectionner tous les agents affichés"
                />
              </th>
              <SortTh label="Agent" sortKey="name" activeKey={sortKey} dir={sortDir} onSort={onSort} />
              <th className={TH_BASE}>Rôle</th>
              <th className={TH_BASE}>Agence</th>
              {visibleCols.email && <th className={TH_BASE}>Email</th>}
              {visibleCols.services && <th className={TH_BASE}>Services</th>}
              <th className={TH_BASE}>Guichet</th>
              <th className={TH_BASE}>Statut</th>
              <SortTh label="Traités" sortKey="tickets" activeKey={sortKey} dir={sortDir} onSort={onSort} align="right" />
              <SortTh label="TMT" sortKey="tmt" activeKey={sortKey} dir={sortDir} onSort={onSort} align="right" />
              <SortTh label="Satisfaction" sortKey="satisfaction" activeKey={sortKey} dir={sortDir} onSort={onSort} align="right" />
              <th className="h-9 w-10 py-0 pr-0 pl-1" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {agents.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="py-12 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#94A3B8]">
                    <Users size={18} />
                  </span>
                  <p className="mt-3 text-[13px] font-medium text-brand-soil">Aucun agent trouvé</p>
                  <p className="mt-1 text-[12px] text-[#64708A]">Essayez d’ajuster vos filtres ou votre recherche.</p>
                  {hasFilters && (
                    <AdminButton variant="soft" size="sm" className="mt-4" onClick={onResetFilters}>
                      Réinitialiser les filtres
                    </AdminButton>
                  )}
                </td>
              </tr>
            ) : (
              agents.map((agent) => (
                <AgentTableRow
                  key={agent.id}
                  agent={agent}
                  branch={branches.find((b) => b.id === agent.branchId)}
                  maxHandleMinutes={maxHandleMinutes}
                  selected={selectedIds.includes(agent.id)}
                  showEmail={visibleCols.email}
                  showServices={visibleCols.services}
                  perms={perms}
                  onToggleSelect={onToggleSelect}
                  onOpen={onOpen}
                  onReassign={onReassign}
                  onResetPin={onResetPin}
                  onToggleActive={onToggleActive}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64708A]">
        <span>
          {agents.length} agent{agents.length > 1 ? 's' : ''} affiché{agents.length > 1 ? 's' : ''}
          {agents.length !== totalInScope && ` sur ${totalInScope} dans le périmètre`}
          {selectedInView > 0 && ` · ${selectedInView} sélectionné${selectedInView > 1 ? 's' : ''}`}
        </span>
        <span className="text-[11px] text-[#94A3B8]">Session démo · cliquez une ligne pour ouvrir la fiche</span>
      </div>
    </section>
  );
}
