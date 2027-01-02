'use client';

import { useState } from 'react';
import { Timer, Trash2, UserX, type LucideIcon } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import type { SavedAgentView } from './agents-types';

const PRESETS: { preset: 'no-guichet' | 'high-tmt'; id: string; label: string; description: string; icon: LucideIcon }[] = [
  {
    preset: 'no-guichet', id: 'preset:no-guichet', label: 'Sans guichet',
    description: 'Agents actifs sans guichet assigné actuellement.', icon: UserX,
  },
  {
    preset: 'high-tmt', id: 'preset:high-tmt', label: 'TMT au-dessus de l’objectif',
    description: 'Agents dont le temps moyen de traitement dépasse le seuil.', icon: Timer,
  },
];

export function AgentsViewsModal({
  open, onOpenChange, savedViews, onAddPreset, onSaveCurrent, onRemove, onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedViews: SavedAgentView[];
  onAddPreset: (preset: 'no-guichet' | 'high-tmt', label: string, id: string) => void;
  onSaveCurrent: (label: string) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
}) {
  const [customName, setCustomName] = useState('');

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title="Vues enregistrées"
      description="Accédez rapidement à une sélection d’agents ou sauvegardez vos filtres actuels."
    >
      <div className="space-y-2">
        {PRESETS.map((p) => {
          const Icon = p.icon;
          const exists = savedViews.some((s) => s.id === p.id);
          return (
            <button
              key={p.id}
              type="button"
              disabled={exists}
              onClick={() => { onAddPreset(p.preset, p.label, p.id); onOpenChange(false); }}
              className="flex w-full items-center gap-3 rounded-[4px] border border-[#E5E8EF] px-3 py-2.5 text-left transition-colors hover:bg-[#F8FAFC] disabled:opacity-55 cursor-pointer"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[#F3F4F6] text-[#475569]">
                <Icon size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-brand-soil">{p.label}</span>
                <span className="block text-[11px] text-[#64708A]">{p.description}</span>
              </span>
              <span className={exists ? 'text-[11px] font-medium text-brand-forest' : 'text-[11px] font-medium text-[#64708A]'}>
                {exists ? 'Ajoutée' : '+ Ajouter'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-[#EEF1F6] pt-4">
        <p className="mb-2 text-[12px] font-medium text-brand-soil">Enregistrer la combinaison de filtres actuelle</p>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!customName.trim()) return;
            onSaveCurrent(customName.trim());
            setCustomName('');
            onOpenChange(false);
          }}
        >
          <input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Ex. Équipe Rohero en pause"
            aria-label="Nom de la nouvelle vue"
            className={MODAL_INPUT_CLASS}
          />
          <AdminButton type="submit" variant="primary" disabled={!customName.trim()}>Enregistrer</AdminButton>
        </form>
      </div>

      {savedViews.length > 0 && (
        <div className="mt-4 border-t border-[#EEF1F6] pt-4">
          <p className="mb-2 text-[12px] font-medium text-brand-soil">Vos vues</p>
          <ul className="space-y-1.5">
            {savedViews.map((v) => (
              <li key={v.id} className="flex items-center justify-between rounded-[4px] bg-[#F8FAFC] px-3 py-2 text-[12px]">
                <button
                  type="button"
                  onClick={() => { onSelect(v.id); onOpenChange(false); }}
                  className="font-medium text-brand-soil hover:text-brand-forest cursor-pointer"
                >
                  {v.label}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(v.id)}
                  aria-label={`Supprimer la vue ${v.label}`}
                  className="text-[#94A3B8] hover:text-[#BE123C] cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AdminModal>
  );
}
