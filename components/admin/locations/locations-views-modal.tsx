'use client';

import { useState } from 'react';
import { Bookmark, Check, Plus, Trash2 } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import type { LocationFilters, SavedLocationView } from './locations-types';
import { hasActiveLocationFilters } from './locations-utils';
import { cn } from '@/lib/utils';

export function LocationsViewsModal({
  open, onOpenChange, savedViews, activeViewId, filters, onSelectView, onAddPreset, onSaveCurrent, onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedViews: SavedLocationView[];
  activeViewId: string | null;
  filters: LocationFilters;
  onSelectView: (view: SavedLocationView) => void;
  onAddPreset: (preset: 'sla' | 'busy', label: string) => void;
  onSaveCurrent: (label: string) => void;
  onRemove: (id: string) => void;
}) {
  const [label, setLabel] = useState('');
  const canSave = hasActiveLocationFilters(filters) && label.trim().length >= 3;

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title="Vues enregistrées"
      description="Enregistrez des combinaisons de filtres locales pour retrouver rapidement des segments d’agences."
      maxWidthClass="max-w-[500px]"
    >
      <div className="space-y-2">
        <p className="text-[11.5px] font-semibold text-[#64708A]">Préréglages réseau</p>
        {([
          { preset: 'sla' as const, label: 'SLA dépassé (agences actives)' },
          { preset: 'busy' as const, label: 'Forte affluence (≥ 20 en attente)' },
        ]).map((p) => (
          <button
            key={p.preset}
            type="button"
            onClick={() => onAddPreset(p.preset, p.label)}
            className="flex w-full items-center justify-between rounded-[4px] border border-[#E5E8EF] px-3 py-2 text-left text-[12.5px] font-medium text-brand-soil transition-colors hover:bg-[#F8FAFC]"
          >
            <span className="flex items-center gap-2"><Bookmark size={13} className="text-[#64708A]" />{p.label}</span>
            <Plus size={13} className="text-[#94A3B8]" />
          </button>
        ))}
      </div>

      {savedViews.length > 0 && (
        <div className="mt-5 space-y-1.5 border-t border-[#EEF1F6] pt-4">
          <p className="mb-2 text-[11.5px] font-semibold text-[#64708A]">Mes vues</p>
          {savedViews.map((v) => (
            <div key={v.id} className="flex items-center justify-between gap-2 rounded-[4px] px-2 py-1.5 hover:bg-[#F8FAFC]">
              <button type="button" onClick={() => onSelectView(v)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-[12.5px] font-medium text-brand-soil">
                <span className="truncate">{v.label}</span>
                {activeViewId === v.id && <Check size={13} className="shrink-0 text-brand-forest" />}
              </button>
              <button type="button" onClick={() => onRemove(v.id)} aria-label={`Supprimer la vue ${v.label}`} className="rounded-[3px] p-1 text-[#94A3B8] hover:bg-[#F43F5E]/10 hover:text-[#BE123C]">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 border-t border-[#EEF1F6] pt-4">
        <p className="mb-1.5 text-[12px] font-medium text-brand-soil">Sauvegarder la combinaison actuelle</p>
        <div className={cn('flex items-center gap-2')}>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="ex. Agences Bujumbura en maintenance"
            className={MODAL_INPUT_CLASS}
          />
          <AdminButton
            variant="primary"
            disabled={!canSave}
            onClick={() => { onSaveCurrent(label.trim()); setLabel(''); }}
          >
            Enregistrer
          </AdminButton>
        </div>
        {!hasActiveLocationFilters(filters) && (
          <p className="mt-1.5 text-[11px] text-[#94A3B8]">Appliquez d’abord une recherche ou un filtre Ville / Statut.</p>
        )}
      </div>
    </AdminModal>
  );
}
