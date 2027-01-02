'use client';

import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal } from '@/components/admin/ui/admin-modal';

export function LocationConfirmModal({
  open, onOpenChange, names, onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  names: string[];
  onConfirm: () => void;
}) {
  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={names.length > 1 ? `Fermer ${names.length} agences temporairement ?` : `Fermer ${names[0] ?? 'cette agence'} ?`}
      description="Action simulée dans le store local : le statut passe à « Fermée » dans cette session uniquement. Aucun effet sur une file de production ou un serveur."
      footer={(
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="danger-solid" onClick={() => { onConfirm(); onOpenChange(false); }}>
            Fermer temporairement
          </AdminButton>
        </>
      )}
    >
      <div className="rounded-[4px] border border-[#E5E8EF] bg-[#FAFAFA] p-3 text-[12px] text-[#475569]">
        <p className="font-medium text-brand-soil">Agences concernées :</p>
        <p className="mt-1">{names.join(' · ')}</p>
        <p className="mt-2 text-[11.5px] text-[#64708A]">
          En production, la fermeture d’une agence devra préciser le sort des tickets en attente et appelés — règle à confirmer par le backend (dépendance signalée à Vital).
        </p>
      </div>
    </AdminModal>
  );
}
