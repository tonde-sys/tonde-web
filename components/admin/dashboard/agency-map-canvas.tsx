'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Minus, Plus } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { BRANCH_COORDS } from './map-constants';
import { AgencyMarkers } from './agency-markers';

function FitAgencies({ points, fitNonce }: { points: [number, number][]; fitNonce: number }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(points.map(([lat, lng]) => L.latLng(lat, lng)));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 8 });
  }, [map, points, fitNonce]);

  return null;
}

function ZoomButtons() {
  const map = useMap();
  const btn =
    'flex h-7 w-7 items-center justify-center text-[#334155] transition-colors hover:bg-[#F3F4F6] hover:text-brand-soil cursor-pointer';

  return (
    <div
      className="absolute top-2.5 right-2.5 z-[500] flex flex-col overflow-hidden rounded-[4px] border border-[#E5E8EF] bg-white shadow-sm"
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={() => map.zoomIn()} aria-label="Zoomer sur la carte" className={btn}>
        <Plus size={14} />
      </button>
      <span className="h-px bg-[#EEF1F6]" aria-hidden="true" />
      <button type="button" onClick={() => map.zoomOut()} aria-label="Dézoomer la carte" className={btn}>
        <Minus size={14} />
      </button>
    </div>
  );
}

export default function AgencyMapCanvas({
  branches,
  activeBranchId,
  onSelectBranch,
  fitNonce,
}: {
  branches: Branch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  fitNonce: number;
}) {
  const mappable = useMemo(() => branches.filter((b) => Boolean(BRANCH_COORDS[b.code])), [branches]);
  const points = useMemo(() => mappable.map((b) => BRANCH_COORDS[b.code]), [mappable]);

  return (
    <>
      <div className="h-full w-full" aria-label="Carte des agences TONDE">
        <MapContainer
          center={[-3.0, 29.8]}
          zoom={7}
          zoomControl={false}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <FitAgencies points={points} fitNonce={fitNonce} />
          <ZoomButtons />
          <AgencyMarkers mappable={mappable} activeBranchId={activeBranchId} onSelectBranch={onSelectBranch} />
        </MapContainer>
      </div>

      <style>{`
        .leaflet-container { background: #F7F8FA !important; font-family: inherit !important; }
        .leaflet-tile-pane { filter: grayscale(1) contrast(1.04) brightness(1.03); }
        .leaflet-container .leaflet-interactive { cursor: pointer; }
        .leaflet-control-attribution {
          background: rgba(255, 255, 255, 0.88) !important;
          color: #94A3B8 !important;
          font-size: 9.5px !important;
          padding: 1px 6px !important;
          border-radius: 3px 0 0 0;
        }
        .leaflet-control-attribution a { color: #64708A !important; }
        .leaflet-tooltip {
          border: 1px solid #E5E8EF !important;
          border-radius: 5px !important;
          box-shadow: 0 10px 24px -12px rgba(10, 14, 26, 0.22) !important;
          padding: 8px 10px !important;
          color: #0B0F17 !important;
        }
        .leaflet-tooltip-top:before { border-top-color: #E5E8EF !important; }
      `}</style>
    </>
  );
}
