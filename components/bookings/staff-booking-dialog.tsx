'use client';

import { useState, useEffect, useMemo } from 'react';
import { UserPlus, X, Loader2, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Slot } from '@/types/tonde';
import type { StaffBookingInput } from '@/lib/booking-api';
import type { BranchServiceOption } from '@/lib/rdv-context';

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export interface StaffBookingDialogProps {
  open: boolean;
  services: BranchServiceOption[];
  connected: boolean;
  onClose: () => void;
  loadSlots: (serviceId: string, date: string) => Promise<Slot[]>;
  onSubmit: (slotId: string, payload: StaffBookingInput) => Promise<{ ok: boolean; message?: string }>;
}

export function StaffBookingDialog({
  open, services, connected, onClose, loadSlots, onSubmit,
}: StaffBookingDialogProps) {
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotId, setSlotId] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [clientActionId, setClientActionId] = useState('');

  useEffect(() => {
    if (open) {
      setServiceId(services[0]?.id ?? '');
      setDate(todayISO());
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setNotes('');
      setError(null);
      setClientActionId(
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      );
    }
  }, [open, services]);

  useEffect(() => {
    if (!open || !serviceId || !date) return;
    let cancelled = false;
    setLoadingSlots(true);
    loadSlots(serviceId, date).then((list) => {
      if (cancelled) return;
      setSlots(list);
      const firstBookable = list.find(
        (s) => s.status === 'available' && s.is_active !== false && s.booked_count < s.capacity,
      );
      setSlotId(firstBookable?.id ?? '');
      setLoadingSlots(false);
    });
    return () => { cancelled = true; };
  }, [open, serviceId, date, loadSlots]);

  const selectedSlot = useMemo(() => slots.find((s) => s.id === slotId), [slots, slotId]);

  const handleSubmit = async () => {
    setError(null);
    const name = customerName.trim();
    const phone = customerPhone.trim();
    const email = customerEmail.trim();

    if (!serviceId) { setError('Sélectionnez un service.'); return; }
    if (!slotId) {
      setError('Sélectionnez un créneau ouvert. Si la liste est vide, générez des créneaux dans l’onglet Créneaux.');
      return;
    }
    if (name.length < 2) { setError('Le nom complet du visiteur est requis (2 caractères minimum).'); return; }
    if (!phone && !email) { setError('Renseignez au moins un téléphone OU un e-mail du visiteur.'); return; }
    if (phone.length > 20 || (phone && !/^[+0-9][0-9\s()-]{5,19}$/.test(phone))) {
      setError('Numéro de téléphone invalide (format international attendu, ex. +257 79 000 000, 20 caractères max).');
      return;
    }
    if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255)) {
      setError('Adresse e-mail invalide.');
      return;
    }

    setSubmitting(true);
    const res = await onSubmit(slotId, {
      customer_name: name,
      customer_phone: phone || undefined,
      customer_email: email || undefined,
      notes: notes.trim() || undefined,
      service_id: serviceId,
      origin: 'staff_created',
      client_action_id: clientActionId,
    });
    setSubmitting(false);
    if (res.ok) onClose();
    else setError(res.message || 'Le serveur a refusé la réservation.');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand-deep/45 p-4 backdrop-blur-[3px]"
          onClick={submitting ? undefined : onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="app-surface my-auto w-full max-w-[560px] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-forest/10 text-brand-forest">
                  <UserPlus size={17} />
                </span>
                <div>
                  <h2 className="font-editorial text-[19px] font-bold text-brand-soil">Enregistrer un RDV au guichet / par téléphone</h2>
                  <p className="text-[12px] text-brand-soil/50">Réservation créée par un agent — origine « staff_created ».</p>
                </div>
              </div>
              <button type="button" onClick={onClose} disabled={submitting} aria-label="Fermer" className="text-brand-soil/40 hover:text-brand-soil">
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-forest/6 px-3 py-2.5 text-[11.5px] leading-relaxed text-brand-soil/70">
              <Info size={14} className="mt-0.5 shrink-0 text-brand-forest" />
              <p>
                Pour un visiteur sans compte TONDE : renseignez son nom et un contact valide
                (téléphone ou e-mail). Aucun compte utilisateur n’est créé automatiquement. Les mêmes règles
                de capacité et de machine à états s’appliquent que pour les réservations mobiles.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="app-label mb-1 block">Service *</span>
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="app-input w-full">
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="app-label mb-1 block">Date du RDV *</span>
                <input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} className="app-input w-full" />
              </label>

              <label className="col-span-2 block">
                <span className="app-label mb-1 flex items-center justify-between">
                  <span>Créneau *</span>
                  {loadingSlots && <Loader2 size={12} className="animate-spin text-brand-forest" />}
                </span>
                <select
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                  disabled={loadingSlots}
                  className="app-input w-full"
                >
                  <option value="" disabled>
                    {loadingSlots ? 'Chargement des créneaux…' : 'Choisir un créneau'}
                  </option>
                  {slots.map((s) => {
                    const remaining = Math.max(0, s.capacity - s.booked_count);
                    const bookable = s.status === 'available' && s.is_active !== false && remaining > 0;
                    return (
                      <option key={s.id} value={s.id} disabled={!bookable}>
                        {s.start_time} – {s.end_time} {bookable ? `(${remaining} place(s) libre(s))` : `(Indisponible — ${s.status === 'closed' ? 'fermé' : 'complet'})`}
                      </option>
                    );
                  })}
                </select>
                {!loadingSlots && slots.filter((s) => s.status === 'available' && s.booked_count < s.capacity).length === 0 && (
                  <p className="mt-1 text-[11px] text-[#d97706]">
                    Aucun créneau ouvert sur cette date pour ce service{connected ? '' : ' (mode démo hors serveur)'}.
                  </p>
                )}
              </label>

              <label className="col-span-2 block">
                <span className="app-label mb-1 block">Nom complet du visiteur *</span>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Marie Nkurunziza"
                  maxLength={200}
                  className="app-input w-full"
                />
              </label>
              <label className="block">
                <span className="app-label mb-1 block">Téléphone {customerEmail.trim() ? '' : '*'}</span>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+257 79 …"
                  maxLength={20}
                  className="app-input w-full"
                />
              </label>
              <label className="block">
                <span className="app-label mb-1 block">E-mail {customerPhone.trim() ? '' : '*'}</span>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="visiteur@exemple.bi"
                  maxLength={255}
                  className="app-input w-full"
                />
              </label>
              <label className="col-span-2 block">
                <span className="app-label mb-1 block">Notes internes (facultatif)</span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Motif, précision d’accueil…"
                  className="app-input w-full resize-none"
                />
              </label>
            </div>

            {selectedSlot && (
              <p className="mt-2 text-[11px] text-brand-soil/45">
                Rappel : {date} de {selectedSlot.start_time} à {selectedSlot.end_time} — confirmation immédiate par le staff.
              </p>
            )}
            {error && (
              <p className="mt-3 rounded-lg bg-[#f43f5e]/10 px-3 py-2 text-[12px] font-medium text-[#e11d48]">{error}</p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={onClose} disabled={submitting} className="app-btn app-btn-outline">Annuler</button>
              <button type="button" disabled={submitting} onClick={handleSubmit} className="app-btn app-btn-primary">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                Confirmer le RDV
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
