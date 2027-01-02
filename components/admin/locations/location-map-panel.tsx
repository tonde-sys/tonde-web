'use client';

import { ArrowUpRight, Building2, Crosshair, MapPin, Users, X } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { MAP_LEGEND_ITEMS } from '@/components/admin/dashboard/map-constants';
import { BranchStatusBadge } from './branch-status-badge';
import { getBranchCoords } from './locations-utils';
import { LocationsMap } from './locations-map';

export function LocationMapPanel({
  branches, previewBranch, pilotBranchId, fitNonce, onSelectMarker, onClosePreview, onOpenDrawer, onPilot,
}: {
  branches: Branch[];
  previewBranch: Branch | null;
  pilotBranchId: string;
  fitNonce: number;
  onSelectMarker: (id: string) => void;
  onClosePreview: () => void;
  onOpenDrawer: (id: string) => void;
  onPilot: (id: string) => void;
}) {
  const unmappedCount = branches.filter((b) => !getBranchCoords(b)).length;

  return (
    <div>
      <div className="relative h-[520px] w-full overflow-hidden rounded-[4px] border border-[#E5E8EF] bg-[#F7F8FA]">
        <div className="absolute top-3 left-3 z-[1000] flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[4px] border border-[#E5E8EF] bg-white/95 px-3 py-2 shadow-sm">
          <span className="text-[11px] font-semibold text-brand-soil">AWT réseau</span>
          {MAP_LEGEND_ITEMS.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5 text-[11px] text-[#475569]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
              {item.label}
            </span>
          ))}
        </div>

        <LocationsMap
          branches={branches}
          selectedId={previewBranch?.id ?? null}
          onSelectBranch={onSelectMarker}
          fitNonce={fitNonce}
          className="h-full w-full"
        />

        {previewBranch && (
          <div className="absolute left-3 bottom-3 z-[1000] w-[min(320px,calc(100%-1.5rem))] overflow-hidden rounded-[5px] border border-[#E5E8EF] bg-white shadow-[0_18px_38px_-14px_rgba(10,14,26,0.28)] animate-in fade-in-0 zoom-in-95 duration-150">
            <div className="flex items-center justify-between bg-[#0A0E1A] px-3 py-2 text-white">
              <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                <Building2 size={12} className="text-[#CBD5E1]" />
                <span className="font-mono text-[11.5px]">{previewBranch.code}</span>
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Ouvrir la fiche de ${previewBranch.code}`}
                  title="Ouvrir la fiche complète"
                  onClick={() => onOpenDrawer(previewBranch.id)}
                  className="rounded-[3px] p-0.5 text-white/80 hover:text-white cursor-pointer"
                >
                  <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Fermer l’aperçu de l’agence"
                  onClick={onClosePreview}
                  className="rounded-[3px] p-0.5 text-white/80 hover:text-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="px-3.5 py-3">
              <p className="text-[13px] font-semibold text-brand-soil">{previewBranch.name}</p>
              <div className="mt-2 space-y-1.5 text-[12px] text-[#475569]">
                <p className="flex items-center gap-2"><MapPin size={12} className="text-[#64708A]" />{previewBranch.address}, {previewBranch.city}</p>
                <p className="flex items-center gap-2"><Users size={12} className="text-[#64708A]" />{previewBranch.waitingTickets} en attente · AWT {previewBranch.avgWaitMinutes} min</p>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-[#EEF1F6] pt-2.5">
                <BranchStatusBadge status={previewBranch.status} />
                <span className="text-[11.5px] font-medium tabular-nums text-brand-soil">{previewBranch.activeCounters}/{previewBranch.countersCount} guichets</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#EEF1F6] px-3.5 py-2.5">
              <button type="button" onClick={() => onOpenDrawer(previewBranch.id)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-soil hover:text-brand-forest cursor-pointer">
                <ArrowUpRight size={12} /> Fiche complète
              </button>
              <button
                type="button"
                disabled={previewBranch.id === pilotBranchId}
                onClick={() => onPilot(previewBranch.id)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-soil hover:text-brand-forest disabled:opacity-40 cursor-pointer"
              >
                <Crosshair size={12} /> {previewBranch.id === pilotBranchId ? 'Déjà pilotée' : 'Piloter'}
              </button>
            </div>
          </div>
        )}
      </div>
      {unmappedCount > 0 && <p className="sr-only">{unmappedCount} agence(s) positionnée(s) par coordonnées estimées.</p>}
      <p className="mt-2 text-[11.5px] text-[#64708A]">
        Cliquez un marqueur pour afficher l’aperçu de l’agence, puis <span className="font-medium text-brand-soil">Fiche complète</span> pour ouvrir le drawer.
      </p>
    </div>
  );
}
