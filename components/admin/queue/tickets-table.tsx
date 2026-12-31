'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, Check, ListOrdered, Minus,
} from 'lucide-react';
import { PriorityBadge, TicketStatusBadge } from '@/components/admin/ui/admin-badge';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { cn } from '@/lib/utils';
import { CHANNEL_META, type Guichet, type QueuePermissions, type QueueTicket } from './queue-types';
import { compareCallOrder, formatClock, formatElapsed, getQueueWaitMs, getSinceCallMs } from './queue-utils';
import { TicketActionMenu } from './ticket-action-menu';
import { TablePagination } from './table-pagination';
import type { QueueUiActions } from './queue-ui-props';

type SortKey = 'default' | 'code' | 'wait' | 'arrival';

function CheckboxBox({ checked, mixed = false, onToggle, label }: { checked: boolean; mixed?: boolean; onToggle: () => void; label: string }) {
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

export function TicketsTable({
  tickets, guichets, now, maxWaitMinutes, maxHandleMinutes, view, recentIds, permissions, actions, selectedIds, onSelectionChange, onResetFilters, hasActiveFilters, resetKey,
}: {
  tickets: QueueTicket[]; guichets: Guichet[]; now: number; maxWaitMinutes: number; maxHandleMinutes: number;
  view: string; recentIds: string[]; permissions: QueuePermissions; actions: QueueUiActions;
  selectedIds: string[]; onSelectionChange: (ids: string[]) => void; onResetFilters: () => void;
  hasActiveFilters: boolean; resetKey: string;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => { setPage(1); }, [resetKey, pageSize]);

  const sorted = useMemo(() => {
    const arr = [...tickets];
    if (sortKey === 'default') {
      return view === 'WAITING' ? arr.sort(compareCallOrder) : arr.sort((a, b) => b.createdAt - a.createdAt);
    }
    return arr.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'code') cmp = a.code.localeCompare(b.code);
      if (sortKey === 'arrival') cmp = a.createdAt - b.createdAt;
      if (sortKey === 'wait') cmp = getQueueWaitMs(a, now) - getQueueWaitMs(b, now);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    // Tri non recalculé à chaque seconde (now omis volontairement) : les lignes ne sautent pas sous la souris.
  }, [tickets, sortKey, sortDir, view]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const pageItems = sorted.slice(start, start + pageSize);
  const pageIds = pageItems.map((t) => t.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const somePageSelected = pageIds.some((id) => selectedIds.includes(id));

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir(key === 'code' ? 'asc' : 'desc'); }
  };

  const toggleOne = (id: string) => {
    onSelectionChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };

  const toggleAllPage = () => {
    if (allPageSelected) onSelectionChange(selectedIds.filter((id) => !pageIds.includes(id)));
    else onSelectionChange(Array.from(new Set([...selectedIds, ...pageIds])));
  };

  const thBtn = 'inline-flex items-center gap-1 whitespace-nowrap text-[12px] font-medium text-[#64708A] hover:text-brand-soil cursor-pointer';
  const sortIcon = (key: SortKey) =>
    sortKey === key ? (sortDir === 'asc' ? <ArrowUp size={11} className="shrink-0" /> : <ArrowDown size={11} className="shrink-0" />)
      : <ArrowUpDown size={11} className="shrink-0 opacity-40" />;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E8EF] bg-white">
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#EEF1F6]">
              <th className="h-10 w-9 pl-3 pr-1">
                <CheckboxBox checked={allPageSelected} mixed={!allPageSelected && somePageSelected} onToggle={toggleAllPage} label="Tout sélectionner sur la page" />
              </th>
              <th className="h-10 px-1.5"><button type="button" onClick={() => toggleSort('code')} className={thBtn}>Ticket {sortIcon('code')}</button></th>
              <th className="h-10 px-1.5 text-[12px] font-medium text-[#64708A]">Visiteur</th>
              <th className="h-10 px-1.5 text-[12px] font-medium text-[#64708A]">Service</th>
              <th className="h-10 px-1.5 text-[12px] font-medium text-[#64708A]">Priorité</th>
              <th className="h-10 px-1.5 text-[12px] font-medium text-[#64708A]">Statut</th>
              <th className="h-10 px-1.5 text-[12px] font-medium text-[#64708A]">Guichet</th>
              <th className="h-10 px-1.5"><button type="button" onClick={() => toggleSort('wait')} className={thBtn}>Attente {sortIcon('wait')}</button></th>
              <th className="h-10 px-1.5"><button type="button" onClick={() => toggleSort('arrival')} className={thBtn}>Arrivée {sortIcon('arrival')}</button></th>
              <th className="h-10 w-9 pr-3 text-right text-[12px] font-medium text-[#64708A]"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((t) => {
              const selected = selectedIds.includes(t.id);
              const ChannelIcon = CHANNEL_META[t.channel].icon;
              const gCode = t.status !== 'WAITING' && t.guichetId ? guichets.find((g) => g.id === t.guichetId)?.code : null;
              const ms = t.status === 'CALLED' || t.status === 'SERVING' ? getSinceCallMs(t, now) : getQueueWaitMs(t, now);
              const limitMin = t.status === 'CALLED' || t.status === 'SERVING' ? maxHandleMinutes : maxWaitMinutes;
              const overdue = ms > limitMin * 60_000;

              return (
                <tr
                  key={t.id}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('button, a, [role="checkbox"], [role="menuitem"]')) return;
                    actions.onOpenDrawer(t.id);
                  }}
                  className={cn(
                    'h-12 cursor-pointer border-b border-[#EEF1F6] transition-colors last:border-b-0',
                    selected ? 'bg-brand-forest/[0.045] hover:bg-brand-forest/[0.07]' : 'hover:bg-[#F8FAFC]',
                  )}
                >
                  <td className="pl-3 pr-1" onClick={(e) => e.stopPropagation()}>
                    <CheckboxBox checked={selected} onToggle={() => toggleOne(t.id)} label={`Sélectionner ${t.code}`} />
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-semibold text-brand-soil">
                      {t.code}
                      {recentIds.includes(t.id) && <span className="h-1.5 w-1.5 rounded-full bg-brand-sprout" title="Ticket récent" />}
                    </span>
                  </td>
                  <td className="px-1.5 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <AvatarInitials name={t.clientName} size={24} />
                      <span className={cn('max-w-[96px] truncate text-[13px]', t.clientName ? 'font-medium text-brand-soil' : 'font-normal text-[#64708A]')} title={t.clientName ?? undefined}>
                        {t.clientName ?? 'Anonyme'}
                      </span>
                    </div>
                  </td>
                  <td className="px-1.5 py-2.5">
                    <div className="flex max-w-[134px] items-center gap-1.5" title={`${t.service} · ${CHANNEL_META[t.channel].label}`}>
                      <ChannelIcon size={12} className="hidden shrink-0 text-[#94A3B8] 2xl:block" />
                      <span className="truncate text-[13px] text-brand-soil">{t.service}</span>
                    </div>
                  </td>
                  <td className="px-1.5 py-2.5"><PriorityBadge priority={t.priority} /></td>
                  <td className="px-1.5 py-2.5"><TicketStatusBadge status={t.status} /></td>
                  <td className="whitespace-nowrap px-1.5 py-2.5 font-mono text-[12px] text-[#334155]">{gCode ?? <span className="text-[#CBD5E1]">—</span>}</td>
                  <td className="whitespace-nowrap px-1.5 py-2.5">
                    <span className={cn('inline-flex items-center gap-1 text-[13px] font-medium tabular-nums', overdue ? 'text-[#BE123C]' : 'text-brand-soil')} title={t.status === 'CALLED' || t.status === 'SERVING' ? 'Temps écoulé depuis l’appel' : 'Temps d’attente'}>
                      {overdue && <AlertTriangle size={12} aria-label="Seuil dépassé" />}
                      {formatElapsed(ms)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2.5 text-[12px] tabular-nums text-[#64708A]">{formatClock(t.createdAt)}</td>
                  <td className="pr-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <TicketActionMenu ticket={t} permissions={permissions} actions={actions} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {tickets.length === 0 && (
        <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F3F7] text-[#94A3B8]"><ListOrdered size={18} /></span>
          <p className="mt-3 text-[14px] font-semibold text-brand-soil">Aucun ticket dans cette vue</p>
          <p className="mt-1 max-w-sm text-[13px] text-[#64708A]">
            {hasActiveFilters ? 'Aucun ticket ne correspond aux filtres sélectionnés pour le moment.' : 'Les tickets apparaîtront ici dès leur émission.'}
          </p>
          {hasActiveFilters && <AdminButton variant="secondary" className="mt-4" onClick={onResetFilters}>Réinitialiser les filtres</AdminButton>}
        </div>
      )}

      <TablePagination
        total={sorted.length}
        pageSize={pageSize}
        currentPage={currentPage}
        start={start}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}
