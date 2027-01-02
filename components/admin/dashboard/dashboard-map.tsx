'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { MAP_LEGEND_ITEMS } from './map-constants';

const AgencyMapCanvas = dynamic(() => import('./agency-map-canvas'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#F1F3F7]" aria-hidden="true" />,
});

export function DashboardAgencyMap({
  branches,
  activeBranchId,
  onSelectBranch,
}: {
  branches: Branch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
}) {
  const [fitNonce, setFitNonce] = useState(0);
  const activeCount = branches.filter((b) => b.status === 'active').length;

  return (
    <section className="border-t border-[#EEF1F6] pt-5" aria-label="Carte des agences">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h2 className="text-[13px] font-bold text-brand-soil">Carte des agences</h2>
          <span className="text-[11px] text-[#94A3B8]">{branches.length} sites · {activeCount} actifs</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <ul className="flex flex-wrap items-center gap-x-3.5 gap-y-1" aria-label="Légende des temps d’attente">
            {MAP_LEGEND_ITEMS.map((item) => (
              <li key={item.label} className="flex items-center gap-1.5 text-[11px] text-[#64708A]">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
                {item.label}
              </li>
            ))}
          </ul>
          <AdminButton variant="secondary" size="sm" icon={LocateFixed} onClick={() => setFitNonce((n) => n + 1)}>
            Recentrer
          </AdminButton>
        </div>
      </div>

      <div className="mt-3 h-[280px] w-full overflow-hidden rounded-[4px] border border-[#E5E8EF] bg-[#F7F8FA]">
        <AgencyMapCanvas
          branches={branches}
          activeBranchId={activeBranchId}
          onSelectBranch={onSelectBranch}
          fitNonce={fitNonce}
        />
      </div>

      <p className="mt-2 text-[11px] text-[#94A3B8]">
        Cliquez un marqueur pour changer l’agence active · indicateurs issus du store local (démo)
      </p>
    </section>
  );
}
