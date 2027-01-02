'use client';

import { ArrowRightLeft, Check, Eye, Minus, MoreHorizontal, Pencil, RotateCcw, UserX } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';
import { AgentStatusBadge } from './agent-status-badge';
import { getBranchShortLabel } from './agents-data';
import { formatAgentTmt } from './agents-utils';
import {
  ROLE_META, effectiveStatus,
  type AgentPermissionsMatrix, type AgentRecord, type AgentRole,
} from './agents-types';

const ROLE_TEXT_CLASS: Record<AgentRole, string> = {
  agent: 'text-[#475569]',
  supervisor: 'text-[#6C47FF]',
  admin_agency: 'text-[#0369A1]',
};

export function CheckboxBox({
  checked, mixed = false, onToggle, label,
}: {
  checked: boolean; mixed?: boolean; onToggle: () => void; label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={mixed ? 'mixed' : checked}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
      className={cn(
        'flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/40',
        checked || mixed ? 'border-[#0B0F17] bg-[#0B0F17] text-white' : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]',
      )}
    >
      {mixed ? <Minus size={11} strokeWidth={3} /> : checked ? <Check size={11} strokeWidth={3} /> : null}
    </button>
  );
}

export function AgentTableRow({
  agent, branch, maxHandleMinutes, selected, showEmail, showServices, perms,
  onToggleSelect, onOpen, onReassign, onResetPin, onToggleActive,
}: {
  agent: AgentRecord;
  branch: Branch | undefined;
  maxHandleMinutes: number;
  selected: boolean;
  showEmail: boolean;
  showServices: boolean;
  perms: AgentPermissionsMatrix;
  onToggleSelect: (id: string) => void;
  onOpen: (id: string, edit?: boolean) => void;
  onReassign: (id: string) => void;
  onResetPin: (id: string) => void;
  onToggleActive: (id: string) => void;
}) {
  const overTmt = agent.tmtSeconds > maxHandleMinutes * 60;
  const muted = !agent.isActive;

  return (
    <tr
      tabIndex={0}
      data-testid={`agent-row-${agent.id}`}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest('[data-row-interactive], [role="menu"], [role="menuitem"]')) return;
        onOpen(agent.id, false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(agent.id, false);
      }}
      className="h-12 cursor-pointer border-b border-[#EEF1F6] transition-colors last:border-b-0 hover:bg-[#F8FAFC] focus-visible:bg-[#F8FAFC] outline-none"
    >
      <td data-row-interactive="true" className="w-9 py-2 pr-1.5 pl-0">
        <CheckboxBox checked={selected} onToggle={() => onToggleSelect(agent.id)} label={`Sélectionner ${agent.name}`} />
      </td>
      <td className="max-w-[220px] px-1.5 py-2">
        <div className="flex items-center gap-2.5">
          <AvatarInitials name={agent.name} size={28} />
          <div className="min-w-0">
            <p className={cn('truncate text-[13px] font-medium leading-tight', muted ? 'text-[#64708A]' : 'text-brand-soil')}>
              {agent.name}
            </p>
            <p className="mt-0.5 font-mono text-[11px] leading-none text-[#64708A]">{agent.id}</p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-1.5 py-2">
        <span className={cn('text-[12px] font-medium', ROLE_TEXT_CLASS[agent.role])} title={ROLE_META[agent.role].label}>
          {ROLE_META[agent.role].label}
        </span>
      </td>
      <td className="whitespace-nowrap px-1.5 py-2 text-[12.5px] text-brand-soil" title={branch?.name}>
        <span title={branch?.name}>{branch ? getBranchShortLabel(branch) : '—'}</span>
      </td>
      {showEmail && (
        <td className="max-w-[190px] truncate px-1.5 py-2 text-[12px] text-[#64708A]">{agent.email}</td>
      )}
      {showServices && (
        <td className="max-w-[190px] px-1.5 py-2 text-[12px] text-[#475569]">
          <span className="line-clamp-1">
            {agent.services.slice(0, 2).join(', ')}
            {agent.services.length > 2 && <span className="text-[#94A3B8]"> +{agent.services.length - 2}</span>}
          </span>
        </td>
      )}
      <td className="whitespace-nowrap px-1.5 py-2">
        {agent.guichet
          ? <span className="font-mono text-[12px] font-medium text-brand-soil">{agent.guichet}</span>
          : <span className="text-[12px] text-[#94A3B8]">—</span>}
      </td>
      <td className="whitespace-nowrap px-1.5 py-2">
        <AgentStatusBadge status={effectiveStatus(agent)} />
      </td>
      <td className="px-1.5 py-2 text-right tabular-nums text-[12.5px] font-medium">
        {agent.ticketsToday > 0
          ? <span className="text-brand-soil">{agent.ticketsToday}</span>
          : <span className="font-normal text-[#94A3B8]">—</span>}
      </td>
      <td className={cn('px-1.5 py-2 text-right whitespace-nowrap tabular-nums text-[12.5px]', overTmt ? 'font-medium text-[#BE123C]' : 'text-brand-soil')}>
        {agent.tmtSeconds > 0 ? formatAgentTmt(agent.tmtSeconds) : <span className="font-normal text-[#94A3B8]">—</span>}
      </td>
      <td className="whitespace-nowrap px-1.5 py-2 text-right tabular-nums">
        {agent.satisfaction > 0 ? (
          <>
            <span className="text-[12.5px] text-brand-soil">{agent.satisfaction.toFixed(1).replace('.', ',')}</span>
            <span className="text-[11px] text-[#94A3B8]">/5</span>
          </>
        ) : <span className="text-[12px] text-[#94A3B8]">—</span>}
      </td>
      <td data-row-interactive="true" className="w-10 py-2 pr-0 pl-1 text-right">
        <Menu>
          <MenuTrigger asChild>
            <button
              type="button"
              aria-label={`Actions pour ${agent.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] text-[#64708A] transition-colors hover:bg-[#F1F3F7] hover:text-brand-soil cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30"
            >
              <MoreHorizontal size={14} />
            </button>
          </MenuTrigger>
          <MenuContent align="end" className="min-w-[210px]" onClick={(e) => e.stopPropagation()}>
            <MenuItem onSelect={() => onOpen(agent.id, false)}>
              <Eye size={13} /> Ouvrir la fiche
            </MenuItem>
            {perms.canEdit && agent.isActive && (
              <MenuItem onSelect={() => onOpen(agent.id, true)}>
                <Pencil size={13} /> Modifier
              </MenuItem>
            )}
            {perms.canEdit && (
              <MenuItem onSelect={() => onReassign(agent.id)}>
                <ArrowRightLeft size={13} /> Réaffecter guichet
              </MenuItem>
            )}
            {perms.canEdit && agent.isActive && (
              <MenuItem onSelect={() => onResetPin(agent.id)}>
                <RotateCcw size={13} /> Réinitialiser le code PIN
              </MenuItem>
            )}
            {perms.canDeactivate && (
              <>
                <MenuSeparator />
                {agent.isActive ? (
                  <MenuItem destructive onSelect={() => onToggleActive(agent.id)}>
                    <UserX size={13} /> Désactiver le compte
                  </MenuItem>
                ) : (
                  <MenuItem onSelect={() => onToggleActive(agent.id)}>Réactiver le compte</MenuItem>
                )}
              </>
            )}
          </MenuContent>
        </Menu>
      </td>
    </tr>
  );
}
