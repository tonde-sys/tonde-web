'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CalendarClock, Plus, Sparkles, Pencil, Trash2, CalendarDays,
  Clock, Users, CheckCircle2, XCircle, Filter, Search, Loader2, ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTondeStore } from '@/store/tonde-store';
import {
  listSlots, createSlot, generateSlots, updateSlot, deleteSlot,
} from '@/lib/slot-api';
import type { Slot, SlotStatus, SlotCreatePayload, SlotGeneratePayload } from '@/types/tonde';
import { resolveRdvContext, type BranchServiceOption } from '@/lib/rdv-context';
import { SlotRulesPanel } from '@/components/slots/slot-rules-panel';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES & CONST
// ─────────────────────────────────────────────────────────────────────────────

type StatusConfig = { label: string; color: string; bg: string; dot: string };

const STATUS_CONFIG: Record<SlotStatus, StatusConfig> = {
  available: { label: 'Disponible', color: '#10b981', bg: 'rgba(16,185,129,0.10)', dot: '#10b981' },
  booked: { label: 'Réservé', color: '#0ea5e9', bg: 'rgba(14,165,233,0.10)', dot: '#0ea5e9' },
  occupied: { label: 'Occupé', color: '#f59e0b', bg: 'rgba(245,158,11,0.10)', dot: '#f59e0b' },
  closed: { label: 'Fermé', color: '#64708a', bg: 'rgba(100,112,138,0.12)', dot: '#64708a' },
};

const SERVICES = [
  { id: 'svc-1', name: 'Ouverture de compte' },
  { id: 'svc-2', name: 'Retrait caisse' },
  { id: 'svc-3', name: 'Virements' },
  { id: 'svc-4', name: 'Prêts & Crédit' },
  { id: 'svc-5', name: 'VIP Conseil' },
];

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA (démo — remplacé par l'API quand le backend est connecté)
// ─────────────────────────────────────────────────────────────────────────────

function todayISO(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function buildMockSlots(): Slot[] {
  const today = todayISO();
  const tomorrow = tomorrowISO();
  const base = [
    { service_id: 'svc-1', service_name: 'Ouverture de compte', date: today, start: '09:00', end: '09:30' },
    { service_id: 'svc-2', service_name: 'Retrait caisse', date: today, start: '09:00', end: '09:30' },
    { service_id: 'svc-3', service_name: 'Virements', date: today, start: '10:00', end: '10:30' },
    { service_id: 'svc-4', service_name: 'Prêts & Crédit', date: today, start: '11:00', end: '11:30' },
    { service_id: 'svc-2', service_name: 'Retrait caisse', date: today, start: '14:00', end: '14:30' },
    { service_id: 'svc-5', service_name: 'VIP Conseil', date: today, start: '15:00', end: '15:30' },
    { service_id: 'svc-1', service_name: 'Ouverture de compte', date: tomorrow, start: '09:00', end: '09:30' },
    { service_id: 'svc-3', service_name: 'Virements', date: tomorrow, start: '10:00', end: '10:30' },
  ];
  const statuses: SlotStatus[] = ['available', 'available', 'booked', 'available', 'occupied', 'closed', 'available', 'booked'];
  const capacities = [1, 1, 2, 1, 1, 1, 1, 2];
  const booked = [0, 0, 1, 0, 1, 0, 0, 1];
  return base.map((b, i) => ({
    id: `slot-${i + 1}`,
    org_id: 'org-bcb-01',
    branch_id: '1',
    service_id: b.service_id,
    date: b.date,
    start_time: b.start,
    end_time: b.end,
    status: statuses[i],
    capacity: capacities[i],
    booked_count: booked[i],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function serviceName(slot: Slot, options: BranchServiceOption[] = SERVICES): string {
  return slot.service_name || options.find((s) => s.id === slot.service_id)?.name || 'Service';
}

function StatCard({
  icon: Icon, label, value, tone, index,
}: { icon: React.ElementType; label: string; value: number; tone: string; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="app-surface-muted flex items-center gap-3.5 px-4 py-3.5"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: tone, color: tone }}
        aria-hidden="true"
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <p className="app-label">{label}</p>
        <p className="app-num mt-0.5 text-[22px] font-bold leading-none text-brand-soil">{value}</p>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DIALOG — Générer des créneaux
// ─────────────────────────────────────────────────────────────────────────────

function GenerateDialog({
  open, onClose, onSubmit, busy, services,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: SlotGeneratePayload) => void;
  busy: boolean;
  services: BranchServiceOption[];
}) {
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [date, setDate] = useState(todayISO());
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('17:00');
  const [step, setStep] = useState('30');
  const [capacity, setCapacity] = useState('1');
  const [resourceId, setResourceId] = useState('');

  useEffect(() => {
    if (open) {
      setServiceId((prev) => (services.some((s) => s.id === prev) ? prev : services[0]?.id ?? ''));
      setResourceId('');
    }
  }, [open, services]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/45 p-4 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="app-surface w-full max-w-[480px] overflow-hidden p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-forest/10 text-brand-forest">
                <Sparkles size={17} />
              </span>
              <div>
                <h2 className="font-editorial text-[18px] font-bold text-brand-soil">Générer des créneaux</h2>
                <p className="text-[12px] text-brand-soil/50">Création automatique d'une série de slots.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="app-label mb-1.5 block">Service</span>
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="app-input w-full">
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Date</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="app-input w-full" />
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Début</span>
                <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="app-input w-full" />
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Fin</span>
                <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="app-input w-full" />
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Pas (min)</span>
                <select value={step} onChange={(e) => setStep(e.target.value)} className="app-input w-full">
                  <option value="15">15 min</option>
                  <option value="30">30 min</option>
                  <option value="60">60 min</option>
                </select>
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Capacité</span>
                <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="app-input w-full" />
              </label>
              <label className="col-span-2 block">
                <span className="app-label mb-1.5 block">Ressource / professionnel (facultatif, T1)</span>
                <input type="text" value={resourceId} onChange={(e) => setResourceId(e.target.value)} placeholder="Laisser vide pour un créneau collectif" className="app-input w-full" />
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className="app-btn app-btn-outline">Annuler</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onSubmit({
                  service_id: serviceId, date, start_time: start, end_time: end,
                  step_minutes: Number(step), capacity: Number(capacity),
                  resource_id: resourceId.trim() || null,
                })}
                className="app-btn app-btn-primary"
              >
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Générer
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DIALOG — Créer / Éditer créneau
// ─────────────────────────────────────────────────────────────────────────────

function SlotFormDialog({
  open, onClose, onSubmit, busy, initial, services,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: SlotCreatePayload) => void;
  busy: boolean;
  initial?: Slot | null;
  services: BranchServiceOption[];
}) {
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [date, setDate] = useState(todayISO());
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('09:30');
  const [capacity, setCapacity] = useState('1');
  const [resourceId, setResourceId] = useState('');

  useEffect(() => {
    if (open) {
      if (initial) {
        setServiceId(initial.service_id);
        setDate(initial.date);
        setStart(initial.start_time);
        setEnd(initial.end_time);
        setCapacity(String(initial.capacity));
        setResourceId(initial.resource_id ?? '');
      } else {
        setServiceId(services[0]?.id ?? SERVICES[0].id);
        setDate(todayISO());
        setStart('09:00');
        setEnd('09:30');
        setCapacity('1');
        setResourceId('');
      }
    }
  }, [open, initial, services]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/45 p-4 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="app-surface w-full max-w-[460px] overflow-hidden p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-forest/10 text-brand-forest">
                <Plus size={17} />
              </span>
              <div>
                <h2 className="font-editorial text-[18px] font-bold text-brand-soil">
                  {initial ? 'Modifier le créneau' : 'Nouveau créneau'}
                </h2>
                <p className="text-[12px] text-brand-soil/50">{initial ? 'Ajustez les détails du slot.' : 'Ajoutez un créneau horaire.'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="app-label mb-1.5 block">Service</span>
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="app-input w-full">
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Date</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="app-input w-full" />
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Début</span>
                <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="app-input w-full" />
              </label>
              <label className="block">
                <span className="app-label mb-1.5 block">Fin</span>
                <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="app-input w-full" />
              </label>
              <label className="col-span-2 block">
                <span className="app-label mb-1.5 block">Capacité</span>
                <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="app-input w-full" />
              </label>
              <label className="col-span-2 block">
                <span className="app-label mb-1.5 block">Ressource / professionnel (facultatif, T1)</span>
                <input type="text" value={resourceId} onChange={(e) => setResourceId(e.target.value)} placeholder="Identifiant ressource (optionnel)" className="app-input w-full" />
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className="app-btn app-btn-outline">Annuler</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onSubmit({
                  service_id: serviceId, date, start_time: start, end_time: end, capacity: Number(capacity),
                  resource_id: resourceId.trim() || null,
                })}
                className="app-btn app-btn-primary"
              >
                {busy ? <Loader2 size={14} className="animate-spin" /> : initial ? <Pencil size={14} /> : <Plus size={14} />}
                {initial ? 'Modifier' : 'Créer'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DIALOG — Supprimer
// ─────────────────────────────────────────────────────────────────────────────

function DeleteDialog({
  open, onClose, onConfirm, busy, slot, services,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  busy: boolean;
  slot: Slot | null;
  services: BranchServiceOption[];
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/45 p-4 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="app-surface w-full max-w-[400px] overflow-hidden p-6"
          >
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f43f5e]/10 text-[#f43f5e]">
                <Trash2 size={17} />
              </span>
              <div>
                <h2 className="font-editorial text-[16px] font-bold text-brand-soil">Supprimer le créneau</h2>
                <p className="mt-1 text-[12px] leading-relaxed text-brand-soil/55">
                  {slot && (
                    <>Le créneau <span className="font-semibold text-brand-soil/80">{serviceName(slot, services)}</span>
                      du <span className="font-semibold text-brand-soil/80">{slot.date}</span>
                      ({slot.start_time}–{slot.end_time}) sera définitivement retiré.</>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className="app-btn app-btn-outline">Annuler</button>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirm}
                className="app-btn"
                style={{ backgroundColor: '#f43f5e', color: '#fff' }}
              >
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                Supprimer
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BADGE STATUS
// ─────────────────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: SlotStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className="app-badge" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: cfg.dot }} aria-hidden="true" />
      {cfg.label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGES
// ─────────────────────────────────────────────────────────────────────────────

export default function SlotsPage() {
  const { organization, activeBranch } = useTondeStore();
  const [viewTab, setViewTab] = useState<'slots' | 'rules'>('slots');
  const [slots, setSlots] = useState<Slot[]>(() => buildMockSlots());
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const [rdvCtx, setRdvCtx] = useState<{
    connected: boolean; orgId: string; branchId: string; branchName: string; services: BranchServiceOption[];
  }>({
    connected: false, orgId: organization.id, branchId: activeBranch.id, branchName: activeBranch.name, services: SERVICES,
  });

  // Filtres
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<SlotStatus | 'all'>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');

  // Dialogs
  const [genOpen, setGenOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editSlot, setEditSlot] = useState<Slot | null>(null);
  const [deleteSlotTarget, setDeleteSlotTarget] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = useCallback((ok: boolean, msg: string) => setToast({ ok, msg }), []);

  useEffect(() => {
    let cancelled = false;
    resolveRdvContext(organization.id, activeBranch.id, activeBranch.name).then((ctx) => {
      if (cancelled) return;
      setRdvCtx({
        connected: ctx.connected,
        orgId: ctx.orgId,
        branchId: ctx.branchId,
        branchName: ctx.branchName,
        services: ctx.connected && ctx.services.length > 0 ? ctx.services : SERVICES,
      });
    });
    return () => { cancelled = true; };
  }, [organization.id, activeBranch.id, activeBranch.name]);

  const apiOrgId = rdvCtx.orgId;
  const apiBranchId = rdvCtx.branchId;
  const serviceOptions = rdvCtx.services;

  const filtered = useMemo(() => {
    return slots.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && s.service_id !== serviceFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${serviceName(s, serviceOptions)} ${s.date} ${s.start_time}-${s.end_time}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [slots, statusFilter, serviceFilter, search, serviceOptions]);

  const stats = useMemo(() => {
    return {
      total: slots.length,
      available: slots.filter((s) => s.status === 'available').length,
      booked: slots.filter((s) => s.status === 'booked' || s.status === 'occupied').length,
      closed: slots.filter((s) => s.status === 'closed').length,
    };
  }, [slots]);

  const refresh = useCallback(async () => {
    setLoading(true);
    const res = await listSlots(apiOrgId, apiBranchId, {});
    if (res.ok && (rdvCtx.connected || res.slots.length > 0)) {
      setSlots(res.slots);
    }
    setLoading(false);
  }, [apiOrgId, apiBranchId, rdvCtx.connected]);

  useEffect(() => { refresh(); }, [refresh]);

  const handleGenerate = async (payload: SlotGeneratePayload) => {
    setBusy(true);
    const res = await generateSlots(apiOrgId, apiBranchId, payload);
    if (res.ok) {
      await refresh();
      showToast(true, res.slots.length === 0
        ? 'Aucun créneau généré : date couverte par une règle de fermeture/férié'
        : `${res.slots.length} créneaux générés`);
      setGenOpen(false);
    } else if (rdvCtx.connected) {
      showToast(false, res.message || 'Génération refusée par le serveur');
    } else {
      // Démo : génération locale si le backend est absent.
      const local: Slot[] = [];
      let t = payload.start_time;
      while (t < payload.end_time) {
        const [nh, nm] = t.split(':').map(Number);
        const next = new Date();
        next.setHours(nh, nm + payload.step_minutes, 0, 0);
        const nh2 = String(next.getHours()).padStart(2, '0');
        const nm2 = String(next.getMinutes()).padStart(2, '0');
        const nextT = `${nh2}:${nm2}`;
        local.push({
          id: `slot-${Date.now()}-${local.length}`,
          org_id: organization.id,
          branch_id: activeBranch.id,
          service_id: payload.service_id,
          date: payload.date,
          start_time: t,
          end_time: nextT,
          status: 'available',
          capacity: payload.capacity ?? 1,
          booked_count: 0,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        t = nextT;
      }
      setSlots((prev) => [...local, ...prev]);
      showToast(true, `${local.length} créneaux générés`);
      setGenOpen(false);
    }
    setBusy(false);
  };

  const handleCreateOrUpdate = async (payload: SlotCreatePayload) => {
    setBusy(true);
    if (editSlot) {
      const res = await updateSlot(apiOrgId, apiBranchId, editSlot.id, {
        start_time: payload.start_time, end_time: payload.end_time, capacity: payload.capacity,
        resource_id: payload.resource_id,
      });
      if (res.ok) {
        setSlots((prev) => prev.map((s) => (s.id === editSlot.id ? res.slot : s)));
        showToast(true, 'Créneau modifié');
        setFormOpen(false);
        setEditSlot(null);
      } else {
        showToast(false, res.message || 'Échec modification');
      }
    } else {
      const res = await createSlot(apiOrgId, apiBranchId, payload);
      if (res.ok) {
        await refresh();
        showToast(true, 'Créneau créé');
        setFormOpen(false);
      } else if (rdvCtx.connected) {
        showToast(false, res.message || 'Création refusée par le serveur');
      } else {
        // Démo : création locale uniquement hors connexion au backend.
        const local: Slot = {
          id: `slot-${Date.now()}`,
          org_id: apiOrgId,
          branch_id: apiBranchId,
          service_id: payload.service_id,
          date: payload.date,
          start_time: payload.start_time,
          end_time: payload.end_time,
          status: 'available',
          capacity: payload.capacity ?? 1,
          booked_count: 0,
          is_active: true,
          resource_id: payload.resource_id ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setSlots((prev) => [local, ...prev]);
        showToast(true, 'Créneau créé (démo local)');
        setFormOpen(false);
      }
    }
    setBusy(false);
  };

  const handleDelete = async () => {
    if (!deleteSlotTarget) return;
    setBusy(true);
    const res = await deleteSlot(apiOrgId, apiBranchId, deleteSlotTarget.id);
    if (res.ok || !rdvCtx.connected) {
      setSlots((prev) => prev.filter((s) => s.id !== deleteSlotTarget.id));
      showToast(true, rdvCtx.connected ? 'Créneau supprimé / fermé' : 'Créneau supprimé (démo local)');
      setDeleteSlotTarget(null);
    } else {
      showToast(false, res.message || 'Suppression refusée (réservations actives ?)');
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 py-7 sm:px-8">
      {/* ─ Header ─ */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-forest/10 text-brand-forest">
            <CalendarClock size={22} />
          </span>
          <div>
            <h1 className="font-editorial text-[26px] font-bold leading-tight text-brand-soil">Gestion des créneaux</h1>
            <p className="text-[13px] text-brand-soil/50">
              Créneaux horaires — {rdvCtx.branchName}
              <span className="ml-2 text-[11px] font-medium" style={{ color: rdvCtx.connected ? '#059669' : '#64708a' }}>
                {rdvCtx.connected ? '• Serveur connecté' : '• Mode démo'}
              </span>
            </p>
          </div>
        </div>
        {viewTab === 'slots' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="app-btn app-btn-outline"
            >
              {loading ? <Loader2 size={13} className="animate-spin" /> : <CalendarDays size={13} />}
              Actualiser
            </button>
            <button type="button" onClick={() => setGenOpen(true)} className="app-btn app-btn-accent">
              <Sparkles size={13} />
              Générer
            </button>
            <button type="button" onClick={() => { setEditSlot(null); setFormOpen(true); }} className="app-btn app-btn-primary">
              <Plus size={13} />
              Nouveau
            </button>
          </div>
        )}
      </motion.div>

      {/* ─ Sous-onglets matérialisés / règles (T3) ─ */}
      <div className="mb-5 inline-flex rounded-xl bg-brand-forest/6 p-1">
        <button
          type="button"
          onClick={() => setViewTab('slots')}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
            viewTab === 'slots' ? 'bg-white text-brand-soil shadow-sm' : 'text-brand-soil/55'
          }`}
        >
          <CalendarClock size={13} /> Créneaux matérialisés
        </button>
        <button
          type="button"
          onClick={() => setViewTab('rules')}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
            viewTab === 'rules' ? 'bg-white text-brand-soil shadow-sm' : 'text-brand-soil/55'
          }`}
        >
          <ShieldCheck size={13} /> Règles &amp; exceptions (T3)
        </button>
      </div>

      {viewTab === 'rules' && (
        <SlotRulesPanel
          orgId={apiOrgId}
          branchId={apiBranchId}
          branchName={rdvCtx.branchName}
          services={serviceOptions}
          connected={rdvCtx.connected}
          showToast={showToast}
        />
      )}

      {viewTab === 'slots' && (<>
      {/* ─ Stats ─ */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={CalendarClock} label="Total" value={stats.total} tone="rgba(108,71,255,0.10)" index={0} />
        <StatCard icon={CheckCircle2} label="Disponibles" value={stats.available} tone="rgba(16,185,129,0.10)" index={1} />
        <StatCard icon={Clock} label="Réservés" value={stats.booked} tone="rgba(14,165,233,0.10)" index={2} />
        <StatCard icon={XCircle} label="Fermés" value={stats.closed} tone="rgba(100,112,138,0.12)" index={3} />
      </div>

      {/* ─ Filtres ─ */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="app-surface-muted mb-5 flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2">
          <Filter size={14} className="shrink-0 text-brand-soil/40" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SlotStatus | 'all')}
            className="app-input w-auto"
          >
            <option value="all">Tous les statuts</option>
            <option value="available">Disponibles</option>
            <option value="booked">Réservés</option>
            <option value="occupied">Occupés</option>
            <option value="closed">Fermés</option>
          </select>
        </div>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="app-input w-auto"
        >
          <option value="all">Tous les services</option>
          {serviceOptions.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <div className="relative flex-1 sm:ml-auto sm:w-[220px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-soil/35" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher créneau…"
            className="app-input pl-9"
          />
        </div>
      </motion.div>

      {/* ─ Table ─ */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className="app-surface overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="app-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Service</th>
                <th>Horaire</th>
                <th>Capacité</th>
                <th>Statut</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filtered.map((slot) => (
                  <motion.tr
                    key={slot.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <td className="app-num text-[13px] font-medium text-brand-soil/80">{slot.date}</td>
                    <td className="text-[13px] text-brand-soil/80">
                      {serviceName(slot, serviceOptions)}
                      {slot.resource_id && (
                        <span className="block text-[10px] text-brand-soil/45">Ressource : {slot.resource_id}</span>
                      )}
                    </td>
                    <td className="app-num text-[13px] text-brand-soil/70">{slot.start_time} – {slot.end_time}</td>
                    <td className="app-num text-[13px] text-brand-soil/70">
                      {slot.booked_count}/{slot.capacity}
                    </td>
                    <td><StatusBadge status={slot.status} /></td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => { setEditSlot(slot); setFormOpen(true); }}
                          aria-label="Modifier"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-brand-soil/45 transition-colors hover:bg-brand-forest/8 hover:text-brand-forest"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteSlotTarget(slot)}
                          aria-label="Supprimer"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-brand-soil/45 transition-colors hover:bg-[#f43f5e]/8 hover:text-[#f43f5e]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <p className="text-[13px] text-brand-soil/45">Aucun créneau trouvé.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
      </>)}

      {/* ─ Toast ─ */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 16, x: '-50%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 left-1/2 z-60 flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold shadow-[0_16px_40px_-16px_rgba(10,14,26,0.4)]"
            style={{
              backgroundColor: toast.ok ? '#10b981' : '#f43f5e',
              color: '#fff',
            }}
          >
            {toast.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <GenerateDialog open={genOpen} onClose={() => setGenOpen(false)} onSubmit={handleGenerate} busy={busy} services={serviceOptions} />
      <SlotFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditSlot(null); }}
        onSubmit={handleCreateOrUpdate}
        busy={busy}
        initial={editSlot}
        services={serviceOptions}
      />
      <DeleteDialog
        open={deleteSlotTarget !== null}
        onClose={() => setDeleteSlotTarget(null)}
        onConfirm={handleDelete}
        busy={busy}
        slot={deleteSlotTarget}
        services={serviceOptions}
      />
    </div>
  );
}
