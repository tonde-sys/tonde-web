'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRightLeft, Info } from 'lucide-react';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { cn } from '@/lib/utils';
import type { Guichet, QueueTicket } from './queue-types';

const schema = z.object({
  service: z.string().min(1, 'Choisissez un service cible.'),
  guichetId: z.string(),
});
type Values = z.infer<typeof schema>;

export function TransferDialog({
  open, onOpenChange, ticketIds, tickets, services, guichets, onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticketIds: string[];
  tickets: QueueTicket[];
  services: string[];
  guichets: Guichet[];
  onConfirm: (service: string, guichetId: string | null) => void;
}) {
  const selectedTickets = tickets.filter((t) => ticketIds.includes(t.id));
  const sameService = selectedTickets.length > 0 && selectedTickets.every((t) => t.service === selectedTickets[0].service);
  const suggestedService = sameService
    ? (services.find((s) => s !== selectedTickets[0].service) ?? services[0])
    : (services[0] ?? '');

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { service: suggestedService, guichetId: '' },
  });

  useEffect(() => {
    if (open) reset({ service: suggestedService, guichetId: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, suggestedService]);

  const watchedService = watch('service');
  const watchedGuichet = watch('guichetId');
  const targetGuichets = guichets.filter((g) => g.services.includes(watchedService));

  const submit = (values: Values) => {
    onConfirm(values.service, values.guichetId || null);
    onOpenChange(false);
  };

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={ticketIds.length > 1 ? `Transférer ${ticketIds.length} tickets` : 'Transférer le ticket'}
      description="Réorientez le dossier vers un autre service de l’agence."
      footer={
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" icon={ArrowRightLeft} onClick={handleSubmit(submit)}>
            Transférer
          </AdminButton>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-[4px] bg-[#F8FAFC] px-3 py-2.5">
        <span className="mr-1 text-[11px] text-[#64708A]">Sélection :</span>
        {selectedTickets.slice(0, 6).map((t) => (
          <span key={t.id} className="rounded-[3px] bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-brand-soil ring-1 ring-[#E5E8EF]">{t.code}</span>
        ))}
        {selectedTickets.length > 6 && <span className="text-[11px] text-[#64708A]">+{selectedTickets.length - 6}</span>}
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div>
          <FieldLabel error={errors.service?.message}>Service cible</FieldLabel>
          <select {...register('service')} className={MODAL_INPUT_CLASS}>
            {services.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <FieldLabel hint="Laisser vide pour laisser le moteur orienter vers tout guichet libre du service.">Guichet de préférence (optionnel)</FieldLabel>
          <div className="space-y-1.5">
            <label className={cn('flex cursor-pointer items-center gap-2.5 rounded-[4px] border px-3 py-2 text-[12px] transition-colors', !watchedGuichet ? 'border-[#0B0F17] bg-[#F8FAFC]' : 'border-[#E5E8EF] hover:bg-[#F8FAFC]')}>
              <input type="radio" value="" {...register('guichetId')} className="accent-[#0B0F17]" />
              <span className="font-medium text-brand-soil">Tout guichet disponible pour {watchedService}</span>
            </label>
            {targetGuichets.map((g) => (
              <label
                key={g.id}
                className={cn(
                  'flex items-center gap-2.5 rounded-[4px] border px-3 py-2 text-[12px] transition-colors',
                  g.state === 'closed' ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
                  watchedGuichet === g.id ? 'border-[#0B0F17] bg-[#F8FAFC]' : 'border-[#E5E8EF] hover:bg-[#F8FAFC]',
                )}
              >
                <input type="radio" value={g.id} disabled={g.state === 'closed'} {...register('guichetId')} className="accent-[#0B0F17]" />
                <span className="font-mono font-semibold text-brand-soil">{g.code}</span>
                <span className="flex-1 truncate text-[#475569]">{g.agentName}</span>
                <span className={cn('text-[11px] font-medium', g.state === 'online' ? 'text-[#047857]' : g.state === 'pause' ? 'text-[#92400E]' : 'text-[#64708A]')}>
                  {g.state === 'online' ? 'Ouvert' : g.state === 'pause' ? 'En pause' : 'Fermé'}
                </span>
              </label>
            ))}
            {targetGuichets.length === 0 && (
              <p className="text-[12px] text-[#64708A]">Aucun guichet configuré pour ce service : orientation par la file générale.</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-[4px] bg-[#E8F4FD] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#0369A1]">
          <Info size={14} className="mt-0.5 shrink-0" />
          <span>Les tickets transférés rejoignent la file du service cible au statut « En attente ». Le guichet indiqué est une préférence d’orientation, sans appel automatique.</span>
        </div>

        <button type="submit" className="sr-only">Transférer</button>
      </form>
    </AdminModal>
  );
}
