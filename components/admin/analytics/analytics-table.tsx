'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { cn } from '@/lib/utils';
import { formatSecondsFr, type AgencyPerfRow } from './analytics-data';

type SortKey = 'name' | 'tickets' | 'awtSeconds' | 'ahtSeconds' | 'noShow' | 'slaRate' | 'satisfaction';

export function AnalyticsTable({
  rows, maxWaitMinutes, maxNoShowPercent,
}: {
  rows: AgencyPerfRow[];
  maxWaitMinutes: number;
  maxNoShowPercent: number;
}) {
  const [sortKey, setSortKey] = useState<SortKey>('awtSeconds');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sorted = [...rows].sort((a, b) => {
    if (sortKey === 'name') return a.code.localeCompare(b.code) * (sortDir === 'asc' ? 1 : -1);
    const d = sortDir === 'asc' ? 1 : -1;
    return (a[sortKey] - b[sortKey]) * d;
  });

  const onSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : key === 'awtSeconds' || key === 'ahtSeconds' || key === 'noShow' ? 'asc' : 'desc');
    }
  };

  const th = (label: string, key: SortKey, alignRight = true) => {
    const active = sortKey === key;
    return (
      <th
        key={key}
        scope="col"
        aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
        className={cn('border-b border-[#E5E8EF] px-3 py-2.5 text-[12px] font-medium whitespace-nowrap text-[#64708A]', alignRight ? 'text-right' : 'text-left')}
      >
        <button type="button" onClick={() => onSort(key)} className={cn('inline-flex items-center gap-1 cursor-pointer hover:text-brand-soil', active && 'font-semibold text-brand-soil')}>
          {label}
          {active && (sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
        </button>
      </th>
    );
  };

  return (
    <section aria-label="Performance par agence" className="border-t border-[#EEF1F6] pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[13px] font-bold text-brand-soil">Performance par agence</h2>
        <span className="text-[11px] text-[#94A3B8]">Cliquez un en-tête pour trier · AWT croissant par défaut</span>
      </div>

      <div className={cn('mt-3 relative overflow-x-auto', SCROLLBAR_LIGHT)}>
        <table className="w-full min-w-[820px] border-collapse bg-white">
          <thead>
            <tr>
              {th('Agence', 'name', false)}
              {th('Tickets', 'tickets')}
              {th('AWT', 'awtSeconds')}
              {th('AHT', 'ahtSeconds')}
              {th('No-show', 'noShow')}
              {th('SLA respecté', 'slaRate')}
              {th('Satisfaction', 'satisfaction')}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.id} className="h-11 border-b border-[#EEF1F6] transition-colors last:border-b-0 hover:bg-[#F8FAFC]">
                <td className="px-3 text-[12.5px]">
                  <span className="mr-2.5 font-mono text-[12px] text-[#64708A]">{r.code}</span>
                  <span className="font-medium text-brand-soil">{r.name}</span>
                </td>
                <td className="px-3 text-right text-[12.5px] tabular-nums font-medium text-brand-soil">{r.tickets.toLocaleString('fr-FR')}</td>
                <td className={cn('px-3 text-right text-[12.5px] tabular-nums', r.awtSeconds > maxWaitMinutes * 60 ? 'font-medium text-[#BE123C]' : 'text-brand-soil')}>{formatSecondsFr(r.awtSeconds)}</td>
                <td className="px-3 text-right text-[12.5px] tabular-nums text-brand-soil">{formatSecondsFr(r.ahtSeconds)}</td>
                <td className={cn('px-3 text-right text-[12.5px] tabular-nums', r.noShow > maxNoShowPercent ? 'font-medium text-[#BE123C]' : 'text-brand-soil')}>
                  {r.noShow.toFixed(1).replace('.', ',')} %
                </td>
                <td className="px-3 text-right">
                  <span className="inline-flex items-center justify-end gap-2.5 text-[12.5px] tabular-nums text-brand-soil">
                    <span>{r.slaRate} %</span>
                    <span className="h-1 w-16 overflow-hidden rounded-full bg-[#F1F3F7]" aria-hidden="true">
                      <span className="block h-full rounded-full bg-[#6C47FF]" style={{ width: `${r.slaRate}%` }} />
                    </span>
                  </span>
                </td>
                <td className="px-3 text-right text-[12.5px] tabular-nums text-brand-soil">
                  {r.satisfaction.toFixed(1).replace('.', ',')}<span className="text-[11px] text-[#94A3B8]">/5</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
