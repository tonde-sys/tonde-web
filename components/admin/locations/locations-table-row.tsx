'use client';

import { Building2, Crosshair, MoreHorizontal, Pencil, Wrench } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';
import { BranchStatusBadge } from './branch-status-badge';
import { getBranchShortLabel } from './locations-utils';

const cell = 'px-2.5 text-[12.5px] text-brand-soil';

export function LocationsTableRow({
  branch, canEdit, canChangeStatus, isSelected, isPilotBranch, maxWaitMinutes,
  onToggleSelect, onOpen, onPilot, onStatus,
}: {
  branch: Branch;
  canEdit: boolean;
  canChangeStatus: boolean;
  isSelected: boolean;
  isPilotBranch: boolean;
  maxWaitMinutes: number;
  onToggleSelect: (id: string) => void;
  onOpen: (id: string, edit?: boolean) => void;
  onPilot: (id: string) => void;
  onStatus: (id: string, status: Branch['status']) => void;
}) {
  const colSpanClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('input[type="checkbox"], button, [role="menu"], [role="menuitem"]')) return;
    onOpen(branch.id);
  };

  return (
    <tr
      onClick={colSpanClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(branch.id);
      }}
      tabIndex={0}
      className={cn(
        'h-12 cursor-pointer border-b border-[#EEF1F6] transition-colors last:border-b-0 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:bg-[#F8FAFC]',
        isSelected && 'bg-[#F8FAFC]',
      )}
    >
      {canEdit && (
        <td className="w-9 px-3" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            aria-label={`Sélectionner ${branch.code}`}
            checked={isSelected}
            onChange={() => onToggleSelect(branch.id)}
            className="h-3.5 w-3.5 accent-[#0B0F17] cursor-pointer"
          />
        </td>
      )}
      <td className={cn(cell, 'py-2')}>
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#475569]">
            <Building2 size={14} strokeWidth={1.8} />
          </span>
          <div className="min-w-0 max-w-[190px]">
            <p className="truncate font-medium text-brand-soil" title={branch.name}>{getBranchShortLabel(branch)}</p>
            <p className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
              <span>{branch.city}</span>
              {isPilotBranch && <span className="font-medium text-[#6C47FF]">· Pilotage</span>}
            </p>
          </div>
        </div>
      </td>
      <td className={cn(cell, 'font-mono text-[12px] whitespace-nowrap text-[#64708A]')}>{branch.code}</td>
      <td className={cn(cell, 'max-w-[170px]')}>
        <div className="flex items-center gap-1.5 overflow-hidden">
          <span className="truncate text-[12px] text-[#334155]" title={branch.services.join(', ')}>
            {branch.services.slice(0, 2).join(', ')}
          </span>
          {branch.services.length > 2 && (
            <span className="shrink-0 rounded-[3px] bg-[#F1F3F7] px-1.5 py-0.5 text-[11px] font-medium text-[#475569]">
              +{branch.services.length - 2}
            </span>
          )}
        </div>
      </td>
      <td className={cn(cell, 'tabular-nums')}>
        <div className="flex items-center gap-2.5">
          <span className="text-[12.5px] font-medium">{branch.activeCounters}<span className="text-[#94A3B8]">/{branch.countersCount}</span></span>
          <span className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-[#F1F3F7]" aria-hidden="true">
            <span className="block h-full rounded-full bg-[#6C47FF]" style={{ width: `${Math.min(100, (branch.activeCounters / Math.max(1, branch.countersCount)) * 100)}%` }} />
          </span>
        </div>
      </td>
      <td className={cn(cell, 'tabular-nums font-medium', branch.waitingTickets > 25 ? 'text-[#BE123C]' : 'text-brand-soil')}>
        {branch.waitingTickets}
      </td>
      <td className={cn(cell, 'tabular-nums', branch.avgWaitMinutes > maxWaitMinutes ? 'font-medium text-[#BE123C]' : 'text-brand-soil')}>
        {branch.avgWaitMinutes}m
      </td>
      <td className={cn(cell, 'tabular-nums text-[#475569]')}>{branch.noShowRate.toFixed(1).replace('.', ',')} %</td>
      <td className={cell}><BranchStatusBadge status={branch.status} /></td>
      <td className={cn(cell, 'whitespace-nowrap')}>
        <span className="inline-flex items-center gap-2 text-[12px] text-[#334155]">
          <AvatarInitials name={branch.manager} size={20} />
          <span className="max-w-[115px] truncate">{branch.manager}</span>
        </span>
      </td>
      <td className="w-10 px-2" onClick={(e) => e.stopPropagation()}>
        <Menu>
          <MenuTrigger asChild>
            <button
              type="button"
              aria-label={`Actions pour ${branch.code}`}
              className="flex h-7 w-7 items-center justify-center rounded-[4px] text-[#64708A] transition-colors hover:bg-[#F1F3F7] hover:text-brand-soil cursor-pointer"
            >
              <MoreHorizontal size={15} />
            </button>
          </MenuTrigger>
          <MenuContent onClick={(e) => e.stopPropagation()}>
            <MenuItem onSelect={() => onOpen(branch.id)}>
              <Building2 size={13} /> Ouvrir la fiche
            </MenuItem>
            {canEdit && (
              <MenuItem onSelect={() => onOpen(branch.id, true)}>
                <Pencil size={13} /> Modifier
              </MenuItem>
            )}
            <MenuItem disabled={isPilotBranch} onSelect={() => onPilot(branch.id)}>
              <Crosshair size={13} /> {isPilotBranch ? 'Agence de pilotage active' : 'Piloter cette agence'}
            </MenuItem>
            {canChangeStatus && (
              <>
                <MenuSeparator />
                {branch.status !== 'active' && (
                  <MenuItem onSelect={() => onStatus(branch.id, 'active')}>Réactiver l’agence</MenuItem>
                )}
                {branch.status !== 'maintenance' && (
                  <MenuItem onSelect={() => onStatus(branch.id, 'maintenance')}>
                    <Wrench size={13} /> Passer en maintenance
                  </MenuItem>
                )}
                {branch.status !== 'closed' && (
                  <MenuItem destructive onSelect={() => onStatus(branch.id, 'closed')}>
                    Fermer temporairement
                  </MenuItem>
                )}
              </>
            )}
          </MenuContent>
        </Menu>
      </td>
    </tr>
  );
}
