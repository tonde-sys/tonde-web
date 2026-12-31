'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AdminModal, FieldLabel } from '@/components/admin/ui/admin-modal';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { cn } from '@/lib/utils';
import { REASSIGN_CANDIDATES } from './queue-demo-data';

const schema = z.object({
  agentName: z.string().min(2, 'Choisissez un agent.'),
});
type Values = z.infer<typeof schema>;

export function ReassignAgentDialog({
  open, onOpenChange, guichetCode, currentAgent, onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guichetCode: string;
  currentAgent: string;
  onConfirm: (agentName: string) => void;
}) {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { agentName: currentAgent },
  });

  useEffect(() => {
    if (open) reset({ agentName: currentAgent });
  }, [open, currentAgent, reset]);

  const selected = watch('agentName');

  const submit = (values: Values) => {
    onConfirm(values.agentName);
    onOpenChange(false);
  };

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Réaffecter l’agent · ${guichetCode}`}
      description="Choisissez l’agent qui prendra en charge ce guichet."
      footer={
        <>
          <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" onClick={handleSubmit(submit)}>Confirmer l’affectation</AdminButton>
        </>
      }
    >
      <FieldLabel error={errors.agentName?.message} hint="Démo locale : affectation appliquée immédiatement sur ce guichet.">
        Agent assigné
      </FieldLabel>
      <div className="space-y-1.5">
        {REASSIGN_CANDIDATES.map((name) => (
          <label
            key={name}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 transition-colors',
              selected === name ? 'border-[#0B0F17] bg-[#F8FAFC]' : 'border-[#E5E8EF] hover:bg-[#F8FAFC]',
            )}
          >
            <input type="radio" value={name} {...register('agentName')} className="sr-only" />
            <AvatarInitials name={name} size={28} />
            <span className="flex-1 text-[13px] font-medium text-brand-soil">{name}</span>
            {name === currentAgent && <span className="text-[11px] text-[#64708A]">Actuel</span>}
          </label>
        ))}
      </div>
    </AdminModal>
  );
}
