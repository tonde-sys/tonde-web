'use client';

import { useState } from 'react';
import type { Branch } from '@/types/tonde';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { cn } from '@/lib/utils';
import { getGuichetRows } from './locations-utils';

const GUICHET_STATUS = {
  online: { label: 'En ligne', dot: '#10B981', text: '#047857' },
  pause: { label: 'En pause', dot: '#D97706', text: '#92400E' },
  closed: { label: 'Fermé', dot: '#64708A', text: '#475569' },
} as const;

export function BranchGuichetsSection({ branch }: { branch: Branch }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const rows = getGuichetRows(branch);
  const openRow = rows.find((r) => r.id === openId) ?? null;

  return (
    <div className="space-y-5">
      <section>
        <h3 className="text-[13px] font-bold text-brand-soil">Services rattachés ({branch.services.length})</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {branch.services.map((srv) => (
            <span key={srv} className="rounded-[3px] bg-[#F1F3F7] px-1.5 py-0.5 text-[11px] font-medium text-[#475569]">{srv}</span>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-bold text-brand-soil">Guichets ({branch.activeCounters}/{branch.countersCount} actifs)</h3>
          <span className="text-[11px] text-[#94A3B8]">Données de session démo</span>
        </div>

        <div className={cn('mt-2.5 relative overflow-x-auto', SCROLLBAR_LIGHT)}>
          <table className="w-full min-w-[460px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E5E8EF] text-[11.5px] font-medium text-[#64708A]">
                <th className="py-2 pr-2 font-medium">Guichet</th>
                <th className="px-2 py-2 font-medium">Agent</th>
                <th className="px-2 py-2 font-medium">Statut</th>
                <th className="px-2 py-2 font-medium">Ticket</th>
                <th className="py-2 pl-2 font-medium">Service</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const st = GUICHET_STATUS[r.status];
                const active = openId === r.id;
                return (
                  <tr
                    key={r.id}
                    onClick={() => setOpenId(active ? null : r.id)}
                    className={cn(
                      'h-10 cursor-pointer border-b border-[#EEF1F6] text-[12px] last:border-b-0 hover:bg-[#F8FAFC]',
                      active && 'bg-[#F8FAFC]',
                    )}
                  >
                    <td className="py-2 pr-2 font-mono font-medium text-brand-soil">{r.label}</td>
                    <td className="px-2 py-2 text-[#475569]">{r.status === 'closed' ? '—' : r.agent}</td>
                    <td className="px-2 py-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium whitespace-nowrap" style={{ color: st.text }}>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: st.dot }} aria-hidden="true" />
                        {st.label}
                      </span>
                    </td>
                    <td className="px-2 py-2 font-mono text-[11.5px] text-brand-soil">{r.ticket}</td>
                    <td className="max-w-[120px] truncate py-2 pl-2 text-[#64708A]" title={r.service}>{r.service}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {openRow && (
          <div className="mt-3 rounded-[4px] border border-[#E5E8EF] bg-[#FAFAFA] p-3 text-[12px]">
            <p className="font-semibold text-brand-soil">Détail du guichet {openRow.label}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-[11.5px]">
              <div><dt className="text-[#64708A]">Agent posté</dt><dd className="font-medium text-brand-soil">{openRow.status === 'closed' ? 'Aucun (guichet fermé)' : openRow.agent}</dd></div>
              <div><dt className="text-[#64708A]">Ticket courant</dt><dd className="font-mono font-medium text-brand-soil">{openRow.ticket}</dd></div>
              <div className="col-span-2"><dt className="text-[#64708A]">Service principal</dt><dd className="font-medium text-brand-soil">{openRow.service}</dd></div>
            </dl>
          </div>
        )}
      </section>
    </div>
  );
}
