'use client';

import dynamic from 'next/dynamic';
import type { Branch } from '@/types/tonde';

const LocationsMapCanvas = dynamic(() => import('./locations-map-canvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#F7F8FA] text-[12px] text-[#94A3B8]">
      Chargement de la carte…
    </div>
  ),
});

export function LocationsMap({
  branches, selectedId, onSelectBranch, mini = false, fitNonce = 0, className,
}: {
  branches: Branch[];
  selectedId: string | null;
  onSelectBranch?: (branchId: string) => void;
  mini?: boolean;
  fitNonce?: number;
  className: string;
}) {
  return (
    <div className={`relative isolate ${className}`}>
      <LocationsMapCanvas
        branches={branches}
        selectedId={selectedId}
        onSelectBranch={onSelectBranch}
        mini={mini}
        fitNonce={fitNonce}
      />
    </div>
  );
}
