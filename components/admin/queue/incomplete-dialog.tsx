'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileWarning } from 'lucide-react';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { AdminButton } from '@/components/admin/ui/admin-button';

const schema = z.object({
  note: z.string().trim().min(4, 'Précisez le motif (4 caractères minimum).').max(240),
});
type Values = z.infer<typeof schema>;

export function IncompleteDialog({
  open, onOpenChange, count, onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  onConfirm: (note: string) => void;
}) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { note: '' },
  });

  useEffect(() => { if (open) reset({ note: '' }); }, [open, reset]);

  const submit = (values: Values) => {
    onConfirm(values.note);
    onOpenChange(false);
  };

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={count > 1 ? `Marquer ${count} dossiers incomplets` : 'Signaler un dossier incomplet'}
      description="Le passage est clos au statut « Incomplet » et le motif est consigné dans la chronologie."
      footer={
        <>
          <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" icon={FileWarning} loading={isSubmitting} onClick={handleSubmit(submit)}>
            Confirmer
          </AdminButton>
        </>
      }
    >
      <form onSubmit={handleSubmit(submit)}>
        <FieldLabel error={errors.note?.message} hint="Ex : justificatif de domicile manquant, pièce expirée…">Motif du dossier incomplet</FieldLabel>
        <textarea {...register('note')} rows={3} placeholder="Indiquez la pièce ou l’étape manquante…" className={`${MODAL_INPUT_CLASS} h-auto resize-none py-2.5`} autoFocus />
        <button type="submit" className="sr-only">Confirmer</button>
      </form>
    </AdminModal>
  );
}
