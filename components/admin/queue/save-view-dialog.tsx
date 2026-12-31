'use client';

import { CalendarCheck, Crown, ShieldAlert, Trash2, UserCheck, type LucideIcon } from 'lucide-react';
import { AdminModal } from '@/components/admin/ui/admin-modal';
import type { SavedView } from './queue-types';
import { cn } from '@/lib/utils';

const PRESETS: { preset: SavedView['preset']; label: string; description: string; icon: LucideIcon }[] = [
  { preset: 'vip-urgent', label: 'VIP & urgents', description: 'Tickets VIP ou urgents actuellement en attente ou appelés.', icon: Crown },
  { preset: 'sla', label: 'SLA dépassé', description: 'Tickets en attente au-delà du seuil maximal configuré.', icon: ShieldAlert },
  { preset: 'rdv', label: 'Rendez-vous actifs', description: 'Visiteurs avec rendez-vous encore dans le circuit.', icon: CalendarCheck },
  { preset: 'named', label: 'Visiteurs identifiés', description: 'Uniquement les tickets associés à un nom de visiteur.', icon: UserCheck },
];

export function SaveViewDialog({
  open, onOpenChange, savedViews, onAdd, onRemove, onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedViews: SavedView[];
  onAdd: (preset: SavedView['preset'], label: string) => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title="Vues enregistrées"
      description="Filtrez rapidement la file avec une vue prédéfinie métier."
    >
      <div className="space-y-2">
        {PRESETS.map((p) => {
          const Icon = p.icon;
          const exists = savedViews.some((s) => s.preset === p.preset);
          return (
            <button
              key={p.preset}
              type="button"
              disabled={exists}
              onClick={() => { onAdd(p.preset, p.label); onOpenChange(false); }}
              className="flex w-full items-center gap-3 rounded-[4px] border border-[#E5E8EF] px-3 py-2.5 text-left transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#F3F4F6] text-[#475569]"><Icon size={15} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-brand-soil">{p.label}</span>
                <span className="block text-[11px] text-[#64708A]">{p.description}</span>
              </span>
              <span className={cn('text-[11px] font-medium', exists ? 'text-brand-forest' : 'text-[#94A3B8]')}>{exists ? 'Ajoutée' : '+ Ajouter'}</span>
            </button>
          );
        })}
      </div>

      {savedViews.length > 0 && (
        <div className="mt-5 border-t border-[#EEF1F6] pt-4">
          <p className="mb-2 text-[12px] font-medium text-brand-soil">Vos vues</p>
          <ul className="space-y-1.5">
            {savedViews.map((v) => (
              <li key={v.id} className="flex items-center justify-between rounded-[4px] bg-[#F8FAFC] px-3 py-2 text-[12px]">
                <button type="button" onClick={() => { onSelect(v.id); onOpenChange(false); }} className="font-medium text-brand-soil hover:text-brand-forest cursor-pointer">
                  {v.label}
                </button>
                <button type="button" onClick={() => onRemove(v.id)} aria-label={`Supprimer la vue ${v.label}`} className="text-[#94A3B8] hover:text-[#BE123C] cursor-pointer">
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
