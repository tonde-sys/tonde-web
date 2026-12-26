'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Bookmark, CheckCircle2, XCircle, UserX, Bell,
  Clock, CheckCheck, RotateCcw, Filter, Search, Loader2, UserPlus,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTondeStore } from '@/store/tonde-store';
import {
  listBookings, transitionBooking, createBooking, type StaffBookingInput,
} from "@/lib/booking-api";
import { listSlots } from "@/lib/slot-api";
import type { Booking, BookingStatus, Slot } from "@/types/tonde";
import { resolveRdvContext, type BranchServiceOption } from "@/lib/rdv-context";
import { StaffBookingDialog } from "@/components/bookings/staff-booking-dialog";

// ─────────────────────────────────────────────────────────────────────────────
// CONST
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; bg: string; dot: string }> = {
  pending: { label: 'En attente', color: '#f59e0b', bg: 'rgba(245,158,11,0.10)', dot: '#f59e0b' },
  confirmed: { label: 'Confirmé', color: '#0ea5e9', bg: 'rgba(14,165,233,0.10)', dot: '#0ea5e9' },
  cancelled: { label: 'Annulé', color: '#64708a', bg: 'rgba(100,112,138,0.12)', dot: '#64708a' },
  absent: { label: 'Absent', color: '#f43f5e', bg: 'rgba(244,63,94,0.10)', dot: '#f43f5e' },
  completed: { label: 'Terminé', color: '#10b981', bg: 'rgba(16,185,129,0.10)', dot: '#10b981' },
};

// Actions disponibles selon le statut (back-end autorise confirm/absent/complete/remind/cancel).
const ACTION_LABELS: Record<string, { label: string; icon: React.ElementType; tone: string }> = {
  confirm: { label: 'Confirmer', icon: CheckCircle2, tone: '#0ea5e9' },
  complete: { label: 'Terminer', icon: CheckCheck, tone: '#10b981' },
  'mark-absent': { label: 'Absent', icon: UserX, tone: '#f43f5e' },
  remind: { label: 'Rappel', icon: Bell, tone: '#f59e0b' },
  cancel: { label: 'Annuler', icon: XCircle, tone: '#64708a' },
};

const SERVICES = [
  { id: 'svc-1', name: 'Ouverture de compte' },
  { id: 'svc-2', name: 'Retrait caisse' },
  { id: 'svc-3', name: 'Virements' },
  { id: 'svc-4', name: 'Prêts & Crédit' },
  { id: 'svc-5', name: 'VIP Conseil' },
];

function serviceName(b: Booking, options: BranchServiceOption[] = SERVICES): string {
  return b.service_name || options.find((s) => s.id === b.service_id)?.name || 'Service';
}

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA (démo)
// ─────────────────────────────────────────────────────────────────────────────

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildMockBookings(): Booking[] {
  const today = todayISO();
  const data: Array<[string, string, string, BookingStatus, string]> = [
    [today, 'svc-1', 'Marie Nkurunziza', 'confirmed', '+257 799 123456'],
    [today, 'svc-2', 'Jean-Bosco Ndayishimiye', 'pending', '+257 788 234567'],
    [today, 'svc-3', 'Aline Mukamana', 'confirmed', '+257 766 345678'],
    [today, 'svc-4', 'Rodrigue K.', 'completed', '+257 755 456789'],
    [today, 'svc-5', 'Clarisse Niyonzima', 'confirmed', '+257 733 567890'],
    [today, 'svc-2', 'Pascal Kambale', 'absent', '+257 777 678901'],
    [today, 'svc-1', 'Diane Uwera', 'cancelled', '+257 722 789012'],
    [today, 'svc-3', 'Patrick Nsengimana', 'pending', '+257 711 890123'],
    [today, 'svc-4', 'Jean-Pierre Habimana', 'confirmed', '+257 799 901234'],
    [today, 'svc-5', 'Thierry Hakizimana', 'completed', '+257 788 012345'],
  ];
  return data.map((d, i) => ({
    id: `bk-${i + 1}`,
    org_id: 'org-bcb-01',
    branch_id: '1',
    service_id: d[1],
    slot_id: `slot-${i + 1}`,
    date: d[0],
    user_id: i % 3 === 1 ? null : `user-demo-${i + 1}`,
    customer_name: d[2],
    customer_phone: d[4],
    customer_email: null,
    status: d[3],
    notes: null,
    origin: i % 3 === 1 ? 'staff_created' : 'self_service',
    service_name: SERVICES.find((s) => s.id === d[1])?.name ?? 'Service',
    start_time: `${String(9 + i).padStart(2, '0')}:00`,
    end_time: `${String(9 + i).padStart(2, '0')}:30`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// STAT CARD
// ─────────────────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon, label, value, sub, tone, index,
}: { icon: React.ElementType; label: string; value: number; sub?: string; tone: string; index: number }) {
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
        {sub && <p className="mt-0.5 text-[10px] text-brand-soil/40">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BADGE
// ─────────────────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: BookingStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span className="app-badge" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: cfg.dot }} aria-hidden="true" />
      {cfg.label}
    </span>
  );
}

function OriginBadge({ origin }: { origin?: string }) {
  const staff = origin === 'staff_created';
  return (
    <span
      className="app-badge"
      style={staff
        ? { backgroundColor: 'rgba(124,58,237,0.10)', color: '#7c3aed' }
        : { backgroundColor: 'rgba(15,118,110,0.10)', color: '#0f766e' }}
    >
      {staff ? 'Accueil / Agent' : 'App mobile'}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ACTION BUTTON
// ─────────────────────────────────────────────────────────────────────────────

function ActionBtn({
  action, onClick, disabled,
}: { action: keyof typeof ACTION_LABELS; onClick: () => void; disabled?: boolean }) {
  const cfg = ACTION_LABELS[action];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={cfg.label}
      className="flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition-colors disabled:opacity-30"
      style={{ color: cfg.tone, backgroundColor: `${cfg.tone}14` }}
    >
      <cfg.icon size={12} />
      <span className="hidden sm:inline">{cfg.label}</span>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────────────────────────

export default function BookingsPage() {
  const { organization, activeBranch } = useTondeStore();
  const [bookings, setBookings] = useState<Booking[]>(() => buildMockBookings());
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const [staffDialogOpen, setStaffDialogOpen] = useState(false);
  const [rdvCtx, setRdvCtx] = useState<{
    connected: boolean; orgId: string; branchId: string; branchName: string; services: BranchServiceOption[];
  }>({
    connected: false, orgId: organization.id, branchId: activeBranch.id, branchName: activeBranch.name, services: SERVICES,
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [originFilter, setOriginFilter] = useState<string>('all');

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

  const stats = useMemo(() => {
    const count = (s: BookingStatus) => bookings.filter((b) => b.status === s).length;
    const completed = count('completed');
    const total = bookings.length;
    return {
      total,
      confirmed: count('confirmed'),
      cancelled: count('cancelled'),
      completed,
      absent: count('absent'),
      pending: count('pending'),
      completion_rate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, [bookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && b.service_id !== serviceFilter) return false;
      if (originFilter !== 'all' && (b.origin ?? 'self_service') !== originFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${b.customer_name} ${serviceName(b, serviceOptions)} ${b.date} ${b.customer_phone ?? ''} ${b.reference_code ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, serviceFilter, originFilter, search, serviceOptions]);

  const refresh = useCallback(async () => {
    setLoading(true);
    const bRes = await listBookings(apiOrgId, apiBranchId, {});
    if (bRes.ok && (rdvCtx.connected || bRes.bookings.length > 0)) setBookings(bRes.bookings);
    setLoading(false);
  }, [apiOrgId, apiBranchId, rdvCtx.connected]);

  useEffect(() => { refresh(); }, [refresh]);

  const loadSlotsForStaff = useCallback(async (serviceId: string, date: string): Promise<Slot[]> => {
    if (!rdvCtx.connected) {
      const now = new Date().toISOString();
      return ['09:00', '09:30', '10:00', '10:30', '14:00', '14:30'].map((start, idx) => {
        const [h, m] = start.split(':').map(Number);
        const end = `${String(h).padStart(2, '0')}:${String(m + 30).padStart(2, '0')}`;
        return {
          id: `demo-slot-${serviceId}-${idx}`,
          org_id: apiOrgId, branch_id: apiBranchId, service_id: serviceId,
          date, start_time: start, end_time: end, status: 'available' as const,
          capacity: 2, booked_count: idx === 2 ? 2 : 0, is_active: true,
          created_at: now, updated_at: now,
        };
      });
    }
    const res = await listSlots(apiOrgId, apiBranchId, { date, service_id: serviceId });
    if (!res.ok) {
      showToast(false, `Créneaux indisponibles : ${res.message}`);
      return [];
    }
    return res.slots;
  }, [rdvCtx.connected, apiOrgId, apiBranchId, showToast]);

  const submitStaffBooking = useCallback(async (
    slotId: string,
    payload: StaffBookingInput,
  ): Promise<{ ok: boolean; message?: string }> => {
    if (!rdvCtx.connected) {
      const now = new Date().toISOString();
      const service = serviceOptions.find((s) => s.id === payload.service_id) ?? serviceOptions[0];
      const local: Booking = {
        id: `bk-staff-${Date.now()}`,
        org_id: apiOrgId, branch_id: apiBranchId,
        service_id: service?.id ?? 'svc-1', slot_id: slotId,
        date: new Date().toISOString().slice(0, 10),
        user_id: null, customer_name: payload.customer_name,
        customer_phone: payload.customer_phone ?? null,
        customer_email: payload.customer_email ?? null,
        status: 'confirmed', notes: payload.notes ?? null,
        origin: 'staff_created', service_name: service?.name ?? 'Service',
        created_at: now, updated_at: now,
      };
      setBookings((prev) => [local, ...prev]);
      showToast(true, 'RDV staff enregistré (mode démo local)');
      return { ok: true };
    }
    const res = await createBooking(apiOrgId, apiBranchId, slotId, payload);
    if (res.ok) {
      setBookings((prev) => [res.booking, ...prev.filter((b) => b.id !== res.booking.id)]);
      showToast(true, `RDV enregistré${res.booking.reference_code ? ` — code ${res.booking.reference_code}` : ''}`);
      return { ok: true };
    }
    return { ok: false, message: res.message || 'Le serveur a refusé la réservation.' };
  }, [rdvCtx.connected, apiOrgId, apiBranchId, serviceOptions, showToast]);

  const handleTransition = async (booking: Booking, action: "confirm" | "cancel" | "mark-absent" | "complete" | "remind") => {
    const res = await transitionBooking(apiOrgId, apiBranchId, booking.id, action);
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, ...res.booking } : b)));
      showToast(true, ACTION_LABELS[action].label);
    } else if (rdvCtx.connected) {
      showToast(false, res.message || 'Transition refusée par le serveur');
    } else {
      // Démo hors ligne uniquement : transition locale.
      const newStatus: BookingStatus =
        action === 'confirm' ? 'confirmed' :
        action === 'cancel' ? 'cancelled' :
        action === 'mark-absent' ? 'absent' :
        action === 'complete' ? 'completed' : booking.status;
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, status: newStatus } : b)));
      showToast(true, `${ACTION_LABELS[action].label} (démo local)`);
    }
  };

  const actionable = (b: Booking) => {
    // Peuvent agir : pending → confirm/cancel ; confirmed → complete/absent/remind/cancel
    if (b.status === 'pending') return ['confirm', 'cancel', 'remind'] as const;
    if (b.status === 'confirmed') return ['complete', 'mark-absent', 'remind', 'cancel'] as const;
    return [] as const;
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
            <Bookmark size={22} />
          </span>
          <div>
            <h1 className="font-editorial text-[26px] font-bold leading-tight text-brand-soil">Gestion des réservations</h1>
            <p className="text-[13px] text-brand-soil/50">
              Réservations RDV — {rdvCtx.branchName}
              <span className="ml-2 text-[11px] font-medium" style={{ color: rdvCtx.connected ? '#059669' : '#64708a' }}>
                {rdvCtx.connected ? '• Serveur connecté' : '• Mode démo'}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setStaffDialogOpen(true)} className="app-btn app-btn-primary">
            <UserPlus size={14} />
            Nouveau RDV (staff)
          </button>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="app-btn app-btn-outline"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
            Actualiser
          </button>
        </div>
      </motion.div>

      {/* ─ Stats ─ */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard icon={Bookmark} label="Total" value={stats.total} tone="rgba(108,71,255,0.10)" index={0} />
        <StatCard icon={Clock} label="En attente" value={stats.pending} tone="rgba(245,158,11,0.10)" index={1} />
        <StatCard icon={CheckCircle2} label="Confirmés" value={stats.confirmed} tone="rgba(14,165,233,0.10)" index={2} />
        <StatCard icon={CheckCheck} label="Terminés" value={stats.completed} tone="rgba(16,185,129,0.10)" index={3} />
        <StatCard icon={UserX} label="Absents" value={stats.absent} tone="rgba(244,63,94,0.10)" index={4} />
        <StatCard icon={XCircle} label="Annulés" value={stats.cancelled} tone="rgba(100,112,138,0.12)" index={5} />
      </div>

      {/* ─ Completion rate banner ─ */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="app-surface-muted mb-5 flex items-center gap-4 px-4 py-3"
      >
        <span className="app-label">Taux de complétion</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-forest/8">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.completion_rate}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full"
            style={{ backgroundColor: '#10b981' }}
          />
        </div>
        <span className="app-num text-[15px] font-bold text-brand-soil">{stats.completion_rate}%</span>
      </motion.div>

      {/* ─ Filtres ─ */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.12 }}
        className="app-surface-muted mb-5 flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2">
          <Filter size={14} className="shrink-0 text-brand-soil/40" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'all')}
            className="app-input w-auto"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmés</option>
            <option value="completed">Terminés</option>
            <option value="absent">Absents</option>
            <option value="cancelled">Annulés</option>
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
        <select
          value={originFilter}
          onChange={(e) => setOriginFilter(e.target.value)}
          className="app-input w-auto"
          aria-label="Filtrer par origine"
        >
          <option value="all">Toutes les origines</option>
          <option value="self_service">App mobile (self_service)</option>
          <option value="staff_created">Staff — guichet/tél. (staff_created)</option>
        </select>
        <div className="relative flex-1 sm:ml-auto sm:w-[220px]">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-soil/35" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher client…"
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
                <th>Client</th>
                <th>Origine</th>
                <th>Statut</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filtered.map((booking) => {
                  const actions = actionable(booking);
                  return (
                    <motion.tr
                      key={booking.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <td className="app-num text-[13px] font-medium text-brand-soil/80">
                        {booking.date}
                        {booking.start_time && (
                          <span className="block text-[11px] font-normal text-brand-soil/50">
                            {booking.start_time}{booking.end_time ? `–${booking.end_time}` : ''}
                          </span>
                        )}
                      </td>
                      <td className="text-[13px] text-brand-soil/80">{serviceName(booking, serviceOptions)}</td>
                      <td className="text-[13px] text-brand-soil/80">
                        <span className="font-medium">{booking.customer_name}</span>
                        {booking.customer_phone && (
                          <span className="app-num ml-2 text-[11px] text-brand-soil/45">{booking.customer_phone}</span>
                        )}
                        {booking.reference_code && (
                          <span className="block text-[10px] text-brand-soil/40">Réf : {booking.reference_code}</span>
                        )}
                        {booking.status === 'pending' && booking.expires_at && (
                          <span className="block text-[10px] text-[#d97706]">
                            Place bloquée (TTL) — expire à {new Date(booking.expires_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </td>
                      <td><OriginBadge origin={booking.origin} /></td>
                      <td><StatusBadge status={booking.status} /></td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          {actions.map((action) => (
                            <ActionBtn
                              key={action}
                              action={action}
                              onClick={() => handleTransition(booking, action)}
                            />
                          ))}
                          {actions.length === 0 && (
                            <span className="text-[11px] text-brand-soil/30">—</span>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <p className="text-[13px] text-brand-soil/45">Aucune réservation trouvée.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <StaffBookingDialog
        open={staffDialogOpen}
        onClose={() => setStaffDialogOpen(false)}
        services={serviceOptions}
        connected={rdvCtx.connected}
        loadSlots={loadSlotsForStaff}
        onSubmit={submitStaffBooking}
      />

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
    </div>
  );
}
