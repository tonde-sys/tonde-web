'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import type { Language, PriorityLevel } from '@/types/tonde';
import { PRIORITY_LABELS } from '@/components/admin/ui/admin-badge';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { CHANNEL_META, LANGUAGE_LABELS, type TicketChannel } from './queue-types';
import type { CreateTicketInput } from './use-queue-state';

const schema = z.object({
  service: z.string().min(1, 'Choisissez un service.'),
  priority: z.enum(['standard', 'priority', 'urgent', 'vip']),
  channel: z.enum(['borne', 'mobile', 'guichet', 'rdv']),
  clientName: z.string().max(80, '80 caractères maximum.'),
  clientPhone: z.string().max(30).refine((v) => !v || /^[+\d\s()-]{6,}$/.test(v), 'Numéro de téléphone invalide.'),
  lang: z.enum(['FR', 'RN', 'SW', 'EN']),
  hasAppointment: z.boolean(),
  notes: z.string().max(240, '240 caractères maximum.'),
  preferredGuichetId: z.string(),
});
type Values = z.infer<typeof schema>;

export function CreateTicketDialog({
  open, onOpenChange, services, guichets, onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  services: string[];
  guichets: { id: string; code: string; state: string; services: string[] }[];
  onCreate: (input: CreateTicketInput) => unknown;
}) {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      service: services[0] ?? '', priority: 'standard', channel: 'guichet',
      clientName: '', clientPhone: '', lang: 'FR', hasAppointment: false, notes: '', preferredGuichetId: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({ service: services[0] ?? '', priority: 'standard', channel: 'guichet', clientName: '', clientPhone: '', lang: 'FR', hasAppointment: false, notes: '', preferredGuichetId: '' });
    }
  }, [open, services, reset]);

  const watchedService = watch('service');
  const orderedGuichets = [...guichets].sort((a, b) => {
    const aMatch = a.services.includes(watchedService) ? 0 : 1;
    const bMatch = b.services.includes(watchedService) ? 0 : 1;
    return aMatch - bMatch || a.code.localeCompare(b.code);
  });

  const submit = (values: Values) => {
    onCreate({
      ...values,
      priority: values.priority as PriorityLevel,
      channel: values.channel as TicketChannel,
      lang: values.lang as Language,
    });
    onOpenChange(false);
  };

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title="Créer un ticket"
      description="Émission manuelle à l’accueil · numérotation automatique par service."
      maxWidthClass="max-w-[540px]"
      footer={
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" icon={Plus} loading={isSubmitting} onClick={handleSubmit(submit)}>
            Créer le ticket
          </AdminButton>
        </>
      }
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel error={errors.service?.message}>Service demandé</FieldLabel>
            <select {...register('service')} className={MODAL_INPUT_CLASS}>
              {services.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel>Priorité</FieldLabel>
            <select {...register('priority')} className={MODAL_INPUT_CLASS}>
              {(['standard', 'priority', 'vip', 'urgent'] as const).map((p) => (
                <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel>Canal d’émission</FieldLabel>
            <select {...register('channel')} className={MODAL_INPUT_CLASS}>
              {(Object.keys(CHANNEL_META) as TicketChannel[]).map((ch) => (
                <option key={ch} value={ch}>{CHANNEL_META[ch].label}</option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel>Langue du visiteur</FieldLabel>
            <select {...register('lang')} className={MODAL_INPUT_CLASS}>
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((l) => (
                <option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel hint="Laissez vide pour un ticket anonyme." error={errors.clientName?.message}>Nom du visiteur (optionnel)</FieldLabel>
            <input {...register('clientName')} placeholder="Ex : Marie Nkurunziza" className={MODAL_INPUT_CLASS} autoComplete="off" />
          </div>
          <div>
            <FieldLabel error={errors.clientPhone?.message}>Téléphone (optionnel)</FieldLabel>
            <input {...register('clientPhone')} placeholder="+257 79 00 00 00" className={MODAL_INPUT_CLASS} autoComplete="off" />
          </div>
        </div>

        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel hint="Préférence d’orientation uniquement.">Guichet préférentiel</FieldLabel>
            <select {...register('preferredGuichetId')} className={MODAL_INPUT_CLASS}>
              <option value="">Tous les guichets du service</option>
              {orderedGuichets.map((g) => (
                <option key={g.id} value={g.id} disabled={g.state === 'closed'}>
                  {g.code} {g.services.includes(watchedService) ? '· Service couvert' : '· Polyvalent'}{g.state !== 'online' ? ` (${g.state === 'pause' ? 'pause' : 'fermé'})` : ''}
                </option>
              ))}
            </select>
          </div>
          <label className="flex h-9 cursor-pointer items-center gap-2.5 rounded-[4px] border border-[#E5E8EF] px-3 text-[12px] font-medium text-brand-soil">
            <input type="checkbox" {...register('hasAppointment')} className="h-4 w-4 rounded-[3px] accent-[#0B0F17]" />
            Visiteur avec rendez-vous
          </label>
        </div>

        <div>
          <FieldLabel hint="Visible par les agents et l’encadrement dans la fiche du ticket." error={errors.notes?.message}>Notes d’accueil (optionnel)</FieldLabel>
          <textarea {...register('notes')} rows={2} placeholder="Précision utile pour l’agent…" className={`${MODAL_INPUT_CLASS} h-auto resize-none py-2.5`} />
        </div>
        <button type="submit" className="sr-only">Créer</button>
      </form>
    </AdminModal>
  );
}
