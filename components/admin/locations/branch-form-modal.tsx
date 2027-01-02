'use client';

import { useEffect, useState } from 'react';
import type { Branch } from '@/types/tonde';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import {
  branchFormSchema,
  branchToFormValues,
  type BranchFormValues,
} from './locations-utils';

const FORM_ID = 'branch-form-modal';

export function BranchFormModal({
  open, onOpenChange, initial, existingBranches, onCreate, onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: Branch | null;
  existingBranches: Branch[];
  onCreate: (values: BranchFormValues) => void;
  onSave: (id: string, values: BranchFormValues) => void;
}) {
  const [values, setValues] = useState<BranchFormValues>(() => branchToFormValues(initial ?? undefined));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setValues(branchToFormValues(initial ?? undefined));
      setErrors({});
    }
  }, [open, initial]);

  const setField = (key: keyof BranchFormValues, value: string) => {
    setValues((v) => ({ ...v, [key]: key === 'code' ? value.toUpperCase() : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = branchFormSchema.safeParse(values);
    const nextErrors: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
    }
    const codeTaken = existingBranches.some(
      (b) => b.code === values.code.trim() && b.id !== initial?.id,
    );
    if (codeTaken) nextErrors.code = 'Ce code agence existe déjà dans le référentiel.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (initial) onSave(initial.id, values);
    else onCreate(values);
    onOpenChange(false);
  };

  const field = (
    key: keyof BranchFormValues,
    label: string,
    opts?: { type?: string; placeholder?: string; mono?: boolean },
  ) => (
    <div>
      <FieldLabel error={errors[key]}>{label}</FieldLabel>
      <input
        name={key}
        type={opts?.type ?? 'text'}
        value={values[key]}
        onChange={(e) => setField(key, e.target.value)}
        placeholder={opts?.placeholder}
        className={`${MODAL_INPUT_CLASS}${opts?.mono ? ' font-mono text-[12px]' : ''}`}
      />
    </div>
  );

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? 'Modifier l’agence' : 'Nouvelle agence'}
      description={
        initial
          ? `Modification locale de ${initial.code} — mise à jour du store de session uniquement.`
          : 'Ajout local au référentiel de démonstration — aucune agence n’est créée en base de données (W-03 / W-04).'
      }
      maxWidthClass="max-w-[580px]"
      footer={(
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" type="submit" form={FORM_ID}>
            {initial ? 'Enregistrer' : 'Créer l’agence'}
          </AdminButton>
        </>
      )}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="sm:col-span-2">{field('name', 'Nom de l’agence', { placeholder: 'ex. Agence Kamenge — Nord' })}</div>
          {field('code', 'Code site', { mono: true, placeholder: 'BUJ-003' })}
        </div>
        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="sm:col-span-2">{field('city', 'Ville')}</div>
          {field('countersCount', 'Guichets', { type: 'number' })}
        </div>
        {field('address', 'Adresse physique', { placeholder: 'Avenue, quartier, commune' })}
        <div className="grid gap-3.5 sm:grid-cols-2">
          {field('manager', 'Responsable d’agence')}
          {field('phone', 'Téléphone', { mono: true })}
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {field('weekdays', 'Horaires Lun – Ven', { mono: true })}
          {field('saturday', 'Horaires Samedi', { mono: true })}
        </div>
        <div>
          <FieldLabel hint="Séparez chaque service par une virgule." error={errors.servicesRaw}>
            Services offerts
          </FieldLabel>
          <input
            name="servicesRaw"
            value={values.servicesRaw}
            onChange={(e) => setField('servicesRaw', e.target.value)}
            className={MODAL_INPUT_CLASS}
          />
        </div>
      </form>
    </AdminModal>
  );
}
