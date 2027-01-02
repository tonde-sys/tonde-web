'use client';

import { useEffect, useState } from 'react';
import type { Branch, BranchSchedule } from '@/types/tonde';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { scheduleSchema } from './locations-utils';

const FORM_ID = 'branch-schedule-form';

export function BranchScheduleModal({
  open, onOpenChange, targets, onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targets: Branch[];
  onConfirm: (schedule: BranchSchedule) => void;
}) {
  const [values, setValues] = useState<BranchSchedule>({ weekdays: '07:30 – 17:30', saturday: '08:00 – 12:00', sunday: 'Fermé' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const firstId = targets[0]?.id;

  useEffect(() => {
    if (open) {
      const base = targets[0]?.schedule;
      setValues(base ? { ...base } : { weekdays: '07:30 – 17:30', saturday: '08:00 – 12:00', sunday: 'Fermé' });
      setErrors({});
    }
    // Réinitialise à l'ouverture de la modale ou quand la cible principale change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, firstId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = scheduleSchema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0] ?? 'form');
        if (!next[k]) next[k] = issue.message;
      }
      setErrors(next);
      return;
    }
    onConfirm(parsed.data);
    onOpenChange(false);
  };

  const row = (key: keyof BranchSchedule, label: string, hint?: string) => (
    <div>
      <FieldLabel hint={hint} error={errors[key]}>{label}</FieldLabel>
      <input
        name={key}
        value={values[key]}
        onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
        className={`${MODAL_INPUT_CLASS} font-mono text-[12px]`}
      />
    </div>
  );

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={targets.length > 1 ? `Modifier les horaires de ${targets.length} agences` : 'Modifier les horaires'}
      description="Format libre affiché dans la fiche agence (ex. 07:30 – 17:30 ou Fermé). Application locale à la session démo."
      footer={(
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" type="submit" form={FORM_ID}>Appliquer les horaires</AdminButton>
        </>
      )}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-3.5">
        {row('weekdays', 'Lundi – Vendredi')}
        {row('saturday', 'Samedi')}
        {row('sunday', 'Dimanche', 'Laissez « Fermé » si l’agence ne travaille pas le dimanche.')}
      </form>
    </AdminModal>
  );
}
