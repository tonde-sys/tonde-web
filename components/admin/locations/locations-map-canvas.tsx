'use client';

import { useEffect } from 'react';
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Minus, Plus } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { getBranchMarkerColor } from '@/components/admin/dashboard/map-constants';
import { getBranchCoords } from './locations-utils';

function FitLocations({ branches, mini, fitNonce }: { branches: Branch[]; mini: boolean; fitNonce: number }) {
  const map = useMap();
  const pointsKey = branches.map((b) => `${b.id}:${b.code}`).join('|');
  useEffect(() => {
    if (branches.length === 0) return;
    if (mini) {
      map.setView(getBranchCoords(branches[0]), 13);
      return;
    }
    const bounds = L.latLngBounds(branches.map((b) => {
      const [lat, lng] = getBranchCoords(b);
      return L.latLng(lat, lng);
    }));
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 8 });
    // pointsKey résume l'identité et la position logique des agences sans recalage à chaque rendu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, pointsKey, mini, fitNonce]);
  return null;
}

function ZoomButtons() {
  const map = useMap();
  const btn = 'flex h-7 w-7 items-center justify-center text-[#334155] transition-colors hover:bg-[#F3F4F6] hover:text-brand-soil cursor-pointer';
  return (
    <div
      className="absolute top-2.5 right-2.5 z-[500] flex flex-col overflow-hidden rounded-[4px] border border-[#E5E8EF] bg-white shadow-sm"
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={() => map.zoomIn()} aria-label="Zoomer sur la carte" className={btn}><Plus size={14} /></button>
      <span className="h-px bg-[#EEF1F6]" aria-hidden="true" />
      <button type="button" onClick={() => map.zoomOut()} aria-label="Dézoomer la carte" className={btn}><Minus size={14} /></button>
    </div>
  );
}

export default function LocationsMapCanvas({
  branches, selectedId, onSelectBranch, mini = false, fitNonce = 0,
}: {
  branches: Branch[];
  selectedId: string | null;
  onSelectBranch?: (branchId: string) => void;
  mini?: boolean;
  fitNonce?: number;
}) {
  return (
    <>
      <MapContainer
        center={mini && branches[0] ? getBranchCoords(branches[0]) : [-3.0, 29.8]}
        zoom={mini ? 13 : 7}
        zoomControl={false}
        scrollWheelZoom={false}
        doubleClickZoom={!mini}
        className="h-full w-full"
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <FitLocations branches={branches} mini={mini} fitNonce={fitNonce} />
        {!mini && <ZoomButtons />}
        {branches.map((b) => {
          const selected = b.id === selectedId;
          return (
            <CircleMarker
              key={b.id}
              center={getBranchCoords(b)}
              radius={selected ? 9 : 7}
              pathOptions={{
                color: selected ? '#6C47FF' : '#FFFFFF',
                weight: selected ? 3 : 2,
                fillColor: getBranchMarkerColor(b),
                fillOpacity: 1,
              }}
              eventHandlers={onSelectBranch ? { click: () => onSelectBranch(b.id) } : undefined}
            >
              <Tooltip direction="top" offset={[0, -6]}>
                <span className="font-semibold">{b.code}</span> · {b.city} — AWT {b.avgWaitMinutes} min
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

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
          padding: 6px 9px !important;
          font-size: 11.5px !important;
          color: #0B0F17 !important;
        }
      `}</style>
    </>
  );
}
