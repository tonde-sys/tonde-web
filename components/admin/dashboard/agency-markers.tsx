'use client';

import { useEffect, useState } from 'react';
import { CircleMarker, Polyline, Tooltip as LeafletTooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Branch } from '@/types/tonde';
import { BRANCH_COORDS, getBranchMarkerColor } from './map-constants';

function computeDisplayCoords(map: L.Map, branches: Branch[]): Record<string, [number, number]> {
  const items = branches.map((b) => ({
    id: b.id, real: BRANCH_COORDS[b.code], pt: map.latLngToContainerPoint(BRANCH_COORDS[b.code]),
  }));
  const used = new Set<number>();
  const out: Record<string, [number, number]> = {};
  items.forEach((p, i) => {
    if (used.has(i)) return;
    const group = [p];
    used.add(i);
    for (let k = 0; k < group.length; k++) {
      items.forEach((q, j) => {
        if (!used.has(j) && q.pt.distanceTo(group[k].pt) < 30) { used.add(j); group.push(q); }
      });
    }
    const mid = (group.length - 1) / 2;
    group.forEach((g, idx) => {
      if (group.length === 1) out[g.id] = g.real;
      else {
        const ll = map.containerPointToLatLng(L.point(g.pt.x + (idx - mid) * 30, g.pt.y));
        out[g.id] = [ll.lat, ll.lng];
      }
    });
  });
  return out;
}

function useDisplayCoords(mappable: Branch[]): Record<string, [number, number]> {
  const map = useMap();
  const [coords, setCoords] = useState<Record<string, [number, number]>>(() => {
    const initial: Record<string, [number, number]> = {};
    mappable.forEach((b) => { initial[b.id] = BRANCH_COORDS[b.code]; });
    return initial;
  });
  useEffect(() => {
    const update = () => setCoords(computeDisplayCoords(map, mappable));
    update();
    map.on('zoomend moveend resize', update);
    return () => { map.off('zoomend moveend resize', update); };
  }, [map, mappable]);
  return coords;
}

export function AgencyMarkers({
  mappable, activeBranchId, onSelectBranch,
}: {
  mappable: Branch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
}) {
  const displayCoords = useDisplayCoords(mappable);

  return (
    <>
      {mappable.map((branch) => {
        const real = BRANCH_COORDS[branch.code];
        const shown = displayCoords[branch.id];
        if (!shown || (shown[0] === real[0] && shown[1] === real[1])) return null;
        return (
          <Polyline
            key={`lead-${branch.id}`}
            positions={[real, shown]}
            interactive={false}
            pathOptions={{ color: '#94A3B8', weight: 1, dashArray: '2 2', opacity: 0.8 }}
          />
        );
      })}
      {mappable.map((branch) => {
        const coords = displayCoords[branch.id] ?? BRANCH_COORDS[branch.code];
        const tone = getBranchMarkerColor(branch);
        const isActive = branch.id === activeBranchId;
        const radius = branch.status === 'maintenance' ? 8 : branch.avgWaitMinutes > 20 ? 12 : branch.avgWaitMinutes >= 10 ? 10 : 8;

        return (
          <CircleMarker
            key={branch.id}
            center={coords}
            radius={isActive ? radius + 2 : radius}
            pathOptions={{
              color: isActive ? '#6C47FF' : tone,
              weight: isActive ? 2.5 : 1.5,
              fillColor: tone,
              fillOpacity: isActive ? 0.85 : 0.55,
            }}
            eventHandlers={{ click: () => onSelectBranch(branch.id) }}
          >
            <LeafletTooltip direction="top" offset={[0, -8]}>
              <div className="min-w-[175px] text-[12px] leading-relaxed">
                <p className="font-semibold text-brand-soil">{branch.name}</p>
                <p className="font-mono text-[10.5px] text-[#64708A]">{branch.code} · {branch.city}</p>
                <div className="mt-1.5 space-y-0.5 border-t border-[#EEF1F6] pt-1.5 text-[#475569]">
                  <p>Attente moyenne : <strong className="font-semibold text-brand-soil">{branch.avgWaitMinutes} min</strong></p>
                  <p>Guichets ouverts : <strong className="font-semibold text-brand-soil">{branch.activeCounters}/{branch.countersCount}</strong></p>
                </div>
                <p className={isActive ? 'mt-1 text-[11px] font-medium text-[#6C47FF]' : 'mt-1 text-[11px] text-[#94A3B8]'}>
                  {isActive ? 'Agence active' : branch.status === 'maintenance' ? 'En maintenance · cliquer pour ouvrir' : 'Cliquer pour activer cette agence'}
                </p>
              </div>
            </LeafletTooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}
