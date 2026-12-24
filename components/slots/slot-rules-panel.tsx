'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CalendarOff, Plus, Trash2, Loader2, Filter, ShieldCheck, Info,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  listSlotRules, createSlotRule, updateSlotRule, deleteSlotRule,
} from '@/lib/slot-rule-api';
import type { SlotRule, SlotRuleType, SlotRuleCreatePayload } from '@/types/tonde';
import type { BranchServiceOption } from '@/lib/rdv-context';

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

const RULE_TYPE_CONFIG: Record<SlotRuleType, { label: string; color: string; bg: string; hint: string }> = {
  holiday: {
    label: 'Jour férié',
    color: '#dc2626',
    bg: 'rgba(220,38,38,0.10)',
    hint: 'Journée entière fermée : aucun créneau généré sur cette date (ou ces dates).',
  },
  closure: {
    label: 'Fermeture exceptionnelle',
    color: '#ea580c',
    bg: 'rgba(234,88,12,0.10)',
    hint: 'Ferme l’agence ou un service à une date/plage. Option : limiter à certaines plages horaires.',
  },
  special_hours: {
    label: 'Horaires spéciaux',
    color: '#2563eb',
    bg: 'rgba(37,99,235,0.10)',
    hint: 'Ne génère que les créneaux qui tiennent entièrement dans la plage d’ouverture spéciale indiquée.',
  },
  absence: {
    label: 'Absence professionnel',
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.10)',
    hint: 'Exclut les créneaux assignés à la ressource absente (`resource_id`). Ne bloque pas les autres ressources.',
  },
};

function isoPlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildDemoRules(orgId: string, branchId: string): SlotRule[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'demo-rule-1', org_id: orgId, branch_id: branchId, service_id: null, resource_id: null,
      rule_type: 'holiday', start_date: isoPlusDays(12), end_date: isoPlusDays(12),
      weekdays: null, start_time: null, end_time: null, label: 'Fête nationale', is_active: true,
      created_at: now, updated_at: now,
    },
    {
      id: 'demo-rule-2', org_id: orgId, branch_id: branchId, service_id: null, resource_id: null,
      rule_type: 'closure', start_date: isoPlusDays(5), end_date: isoPlusDays(6),
      weekdays: null, start_time: null, end_time: null, label: 'Travaux réseau — fermeture exceptionnelle',
      is_active: true, created_at: now, updated_at: now,
    },
    {
      id: 'demo-rule-3', org_id: orgId, branch_id: branchId, service_id: null, resource_id: 'res-demo-01',
      rule_type: 'absence', start_date: isoPlusDays(3), end_date: isoPlusDays(4),
      weekdays: null, start_time: null, end_time: null, label: 'Congés annuels — Agent Guichet 3',
      is_active: true, created_at: now, updated_at: now,
    },
  ];
}

function summarizeDays(rule: SlotRule): string {
  if (!rule.weekdays || rule.weekdays.length === 0 || rule.weekdays.length === 7) return '';
  return ` · ${[...rule.weekdays].sort((a, b) => a - b).map((d) => WEEKDAY_LABELS[d] ?? d).join(', ')}`;
}

function summarizeHours(rule: SlotRule): string {
  if (rule.rule_type === 'holiday' || !rule.start_time || !rule.end_time) return 'Journée entière';
  if (rule.rule_type === 'special_hours') return `Ouvert ${rule.start_time}–${rule.end_time}`;
  return `Fermé ${rule.start_time}–${rule.end_time}`;
}

function validateRuleForm(input: {
  ruleType: SlotRuleType;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  resourceId: string;
}): string | null {
  const { ruleType, startDate, endDate, startTime, endTime, allDay, resourceId } = input;
  if (!startDate) return 'La date de début est requise.';
  const effectiveEnd = endDate || startDate;
  if (effectiveEnd < startDate) return 'La date de fin doit être postérieure ou égale à la date de début.';
  const spanMs = new Date(effectiveEnd).getTime() - new Date(startDate).getTime();
  if (spanMs > 366 * 86400_000) return 'La plage d’une règle ne peut pas dépasser 366 jours.';

  if (ruleType === 'special_hours') {
    if (!startTime || !endTime) return 'Les horaires de début et de fin sont obligatoires pour des horaires spéciaux.';
    if (endTime <= startTime) return 'L’heure de fin doit être postérieure à l’heure de début.';
  } else if (ruleType !== 'holiday' && !allDay) {
    if (!startTime || !endTime) return 'Renseignez début et fin, ou cochez « Journée entière ».';
    if (endTime <= startTime) return 'L’heure de fin doit être postérieure à l’heure de début.';
  }

  if (ruleType === 'absence' && !resourceId.trim()) {
    return 'L’identifiant de ressource (professionnel) est requis pour une absence.';
  }
  return null;
}

interface SlotRulesPanelProps {
  orgId: string;
  branchId: string;
  branchName: string;
  services: BranchServiceOption[];
  connected: boolean;
  showToast: (ok: boolean, msg: string) => void;
}

export function SlotRulesPanel({
  orgId, branchId, branchName, services, connected, showToast,
}: SlotRulesPanelProps) {
  const [rules, setRules] = useState<SlotRule[]>(() =>
    connected ? [] : buildDemoRules(orgId, branchId),
  );
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [filterType, setFilterType] = useState<SlotRuleType | 'all'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SlotRule | null>(null);

  const serviceName = useCallback(
    (id: string | null) => (id ? services.find((s) => s.id === id)?.name ?? `Service ${id.slice(0, 8)}` : 'Toute l’agence'),
    [services],
  );

  const refresh = useCallback(async () => {
    if (!connected) {
      setRules(buildDemoRules(orgId, branchId));
      return;
    }
    setLoading(true);
    const res = await listSlotRules(orgId, branchId);
    if (res.ok) setRules(res.rules);
    else showToast(false, `Règles : ${res.message}`);
    setLoading(false);
  }, [connected, orgId, branchId, showToast]);

  useEffect(() => { refresh(); }, [refresh]);

  const visible = useMemo(
    () => rules.filter((r) => filterType === 'all' || r.rule_type === filterType),
    [rules, filterType],
  );

  const handleCreate = async (payload: SlotRuleCreatePayload) => {
    setBusy(true);
    if (!connected) {
      const now = new Date().toISOString();
      const local: SlotRule = {
        id: `demo-rule-${Date.now()}`,
        org_id: orgId,
        branch_id: branchId,
        service_id: payload.service_id ?? null,
        resource_id: payload.resource_id ?? null,
        rule_type: payload.rule_type,
        start_date: payload.start_date,
        end_date: payload.end_date || payload.start_date,
        weekdays: payload.weekdays ?? null,
        start_time: payload.start_time ?? null,
        end_time: payload.end_time ?? null,
        label: payload.label ?? null,
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      setRules((prev) => [local, ...prev]);
      showToast(true, 'Règle ajoutée (mode démo local)');
      setFormOpen(false);
      setBusy(false);
      return;
    }

    const res = await createSlotRule(orgId, branchId, payload);
    if (res.ok) {
      setRules((prev) => [res.rule, ...prev]);
      const suffix = res.closedCount > 0
        ? ` — ${res.closedCount} créneau(x) non réservé(s) fermé(s)`
        : '';
      showToast(true, `${res.message || 'Règle créée'}${suffix}`);
      setFormOpen(false);
    } else {
      showToast(false, res.message);
    }
    setBusy(false);
  };

  const handleToggle = async (rule: SlotRule) => {
    const nextActive = !rule.is_active;
    setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, is_active: nextActive } : r)));
    if (!connected) return;
    const res = await updateSlotRule(orgId, branchId, rule.id, { is_active: nextActive });
    if (!res.ok) {
      setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, is_active: !nextActive } : r)));
      showToast(false, res.message);
    } else {
      showToast(true, nextActive ? 'Règle réactivée' : 'Règle mise en pause');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    if (!connected) {
      setRules((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast(true, 'Règle supprimée (mode démo local)');
      setBusy(false);
      return;
    }
    const res = await deleteSlotRule(orgId, branchId, deleteTarget.id);
    if (res.ok) {
      setRules((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast(true, 'Règle supprimée');
    } else {
      showToast(false, res.message);
    }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <div className="app-surface-muted flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-start">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand-forest" />
        <div className="text-[12px] leading-relaxed text-brand-soil/70">
          <p className="font-semibold text-brand-soil">
            Règles de génération — {branchName}
            {!connected && ' (mode démo : connectez une session API pour appliquer au serveur)'}
          </p>
          <p className="mt-0.5">
            Les règles filtrent la génération des créneaux et ferment automatiquement les créneaux déjà matérialisés
            <strong> sans réservation active</strong>. Les RDV déjà réservés ne sont jamais annulés automatiquement.
            Le listing visiteur continue de lire les créneaux matérialisés ouverts.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={14} className="text-brand-soil/40" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as SlotRuleType | 'all')}
            className="app-input w-auto"
          >
            <option value="all">Tous les types de règles</option>
            <option value="holiday">Jours fériés</option>
            <option value="closure">Fermetures exceptionnelles</option>
            <option value="special_hours">Horaires spéciaux</option>
            <option value="absence">Absences de professionnels</option>
          </select>
          <span className="app-num text-[12px] text-brand-soil/50">{visible.length} règle(s)</span>
        </div>
        <button type="button" onClick={() => setFormOpen(true)} className="app-btn app-btn-primary">
          <Plus size={14} />
          Nouvelle règle
        </button>
      </div>

      <div className="app-surface overflow-hidden">
        {loading && (
          <div className="flex items-center gap-2 px-4 py-3 text-[12px] text-brand-soil/50">
            <Loader2 size={13} className="animate-spin" /> Chargement des règles…
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="app-table">
            <thead>
              <tr>
                <th>Règle</th>
                <th>Période</th>
                <th>Horaires</th>
                <th>Périmètre</th>
                <th>Statut</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {visible.map((rule) => {
                  const cfg = RULE_TYPE_CONFIG[rule.rule_type] ?? RULE_TYPE_CONFIG.closure;
                  return (
                    <motion.tr
                      key={rule.id}
                      layout
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={!rule.is_active ? 'opacity-60' : ''}
                    >
                      <td>
                        <span className="app-badge mb-1 inline-flex" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                          {cfg.label}
                        </span>
                        {rule.label && <p className="text-[12px] font-medium text-brand-soil/80">{rule.label}</p>}
                      </td>
                      <td className="app-num text-[12px] text-brand-soil/75">
                        {rule.start_date === rule.end_date
                          ? rule.start_date
                          : `${rule.start_date} → ${rule.end_date}`}
                        {summarizeDays(rule)}
                      </td>
                      <td className="text-[12px] text-brand-soil/75">{summarizeHours(rule)}</td>
                      <td className="text-[12px] text-brand-soil/70">
                        <div>{serviceName(rule.service_id)}</div>
                        {rule.resource_id && (
                          <div className="app-num text-[11px] text-brand-soil/45">Ressource : {rule.resource_id}</div>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggle(rule)}
                          className="app-badge cursor-pointer transition-opacity hover:opacity-80"
                          style={rule.is_active
                            ? { backgroundColor: 'rgba(16,185,129,0.12)', color: '#059669' }
                            : { backgroundColor: 'rgba(100,112,138,0.14)', color: '#64708a' }}
                          title={rule.is_active ? 'Cliquer pour mettre en pause' : 'Cliquer pour réactiver'}
                        >
                          {rule.is_active ? 'Active' : 'En pause'}
                        </button>
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(rule)}
                            aria-label="Supprimer la règle"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-brand-soil/45 transition-colors hover:bg-[#f43f5e]/8 hover:text-[#f43f5e]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {visible.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <CalendarOff size={26} className="mx-auto mb-2 text-brand-soil/25" />
                    <p className="text-[13px] text-brand-soil/50">Aucune règle enregistrée pour cette sélection.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RuleFormDialog
        open={formOpen}
        busy={busy}
        services={services}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
      />

      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/45 p-4 backdrop-blur-[3px]"
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="app-surface w-full max-w-[420px] p-6"
            >
              <h3 className="font-editorial text-[17px] font-bold text-brand-soil">Supprimer cette règle ?</h3>
              <p className="mt-2 text-[12px] text-brand-soil/60">
                « {deleteTarget.label || RULE_TYPE_CONFIG[deleteTarget.rule_type].label} » sera supprimée.
                Les créneaux déjà matérialisés restent dans leur état actuel ; la suppression n’annule aucune réservation.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setDeleteTarget(null)} className="app-btn app-btn-outline">Annuler</button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDelete}
                  className="app-btn"
                  style={{ backgroundColor: '#f43f5e', color: '#fff' }}
                >
                  {busy && <Loader2 size={13} className="animate-spin" />} Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RuleFormDialog({
  open, busy, services, onClose, onSubmit,
}: {
  open: boolean;
  busy: boolean;
  services: BranchServiceOption[];
  onClose: () => void;
  onSubmit: (payload: SlotRuleCreatePayload) => void;
}) {
  const [ruleType, setRuleType] = useState<SlotRuleType>('holiday');
  const [label, setLabel] = useState('');
  const [startDate, setStartDate] = useState(isoPlusDays(1));
  const [endDate, setEndDate] = useState('');
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [allDay, setAllDay] = useState(true);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [serviceId, setServiceId] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
    }
  }, [open]);

  const toggleWeekday = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  };

  const handleSubmit = () => {
    const message = validateRuleForm({
      ruleType, startDate, endDate, startTime, endTime,
      allDay: ruleType === 'holiday' ? true : allDay,
      resourceId,
    });
    if (message) {
      setError(message);
      return;
    }
    const usesRange = ruleType !== 'holiday' && (ruleType === 'special_hours' || !allDay);
    onSubmit({
      rule_type: ruleType,
      start_date: startDate,
      end_date: endDate || startDate,
      weekdays: weekdays.length > 0 ? weekdays : null,
      start_time: usesRange ? startTime : null,
      end_time: usesRange ? endTime : null,
      service_id: serviceId || null,
      resource_id: resourceId.trim() || null,
      label: label.trim() || null,
    });
  };

  const showHours = ruleType === 'special_hours' || ((ruleType === 'closure' || ruleType === 'absence') && !allDay);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand-deep/45 p-4 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="app-surface my-auto w-full max-w-[560px] p-6"
          >
            <h2 className="font-editorial text-[19px] font-bold text-brand-soil">Nouvelle règle de génération</h2>
            <p className="mt-0.5 text-[12px] text-brand-soil/55">
              Distincte des créneaux matérialisés : elle s’applique aux prochaines générations.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {(Object.keys(RULE_TYPE_CONFIG) as SlotRuleType[]).map((type) => {
                const cfg = RULE_TYPE_CONFIG[type];
                const active = ruleType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { setRuleType(type); setError(null); }}
                    className="rounded-xl border px-3 py-2 text-left text-[12px] font-semibold transition-all"
                    style={active
                      ? { borderColor: cfg.color, backgroundColor: cfg.bg, color: cfg.color }
                      : { borderColor: 'rgba(100,112,138,0.18)', color: '#3f4654' }}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-[11px] text-brand-soil/60">
              <Info size={12} className="mt-0.5 shrink-0" /> {RULE_TYPE_CONFIG[ruleType].hint}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="col-span-2 block">
                <span className="app-label mb-1 block">Libellé (facultatif)</span>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Ex. Fête nationale, fermeture pour travaux…"
                  className="app-input w-full"
                />
              </label>
              <label className="block">
                <span className="app-label mb-1 block">Date de début *</span>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="app-input w-full" />
              </label>
              <label className="block">
                <span className="app-label mb-1 block">Date de fin (défaut : même jour)</span>
                <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} className="app-input w-full" />
              </label>

              <div className="col-span-2">
                <span className="app-label mb-1 block">Jours de la semaine (vide = tous les jours)</span>
                <div className="flex flex-wrap gap-1.5">
                  {WEEKDAY_LABELS.map((lbl, idx) => {
                    const on = weekdays.includes(idx);
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => toggleWeekday(idx)}
                        className="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        style={on
                          ? { backgroundColor: 'rgba(22,101,52,0.12)', color: '#166534' }
                          : { backgroundColor: 'rgba(100,112,138,0.08)', color: '#64708a' }}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {ruleType !== 'holiday' && ruleType !== 'special_hours' && (
                <label className="col-span-2 flex items-center gap-2 text-[12px] text-brand-soil/75">
                  <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
                  Journée entière (sinon fermer/exclure une plage horaire précise)
                </label>
              )}

              {showHours && (
                <>
                  <label className="block">
                    <span className="app-label mb-1 block">{ruleType === 'special_hours' ? 'Ouverture (début) *' : 'Début fermeture *'}</span>
                    <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="app-input w-full" />
                  </label>
                  <label className="block">
                    <span className="app-label mb-1 block">{ruleType === 'special_hours' ? 'Fermeture (fin) *' : 'Fin fermeture *'}</span>
                    <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="app-input w-full" />
                  </label>
                </>
              )}

              <label className="block">
                <span className="app-label mb-1 block">Service concerné</span>
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="app-input w-full">
                  <option value="">Tous les services de l’agence</option>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="app-label mb-1 block">
                  Ressource {ruleType === 'absence' ? '*' : '(facultatif)'}
                </span>
                <input
                  value={resourceId}
                  onChange={(e) => setResourceId(e.target.value)}
                  placeholder={ruleType === 'absence' ? 'ID professionnel (requis)' : 'Laisser vide = toutes'}
                  className="app-input w-full"
                />
              </label>
            </div>

            {error && (
              <p className="mt-3 rounded-lg bg-[#f43f5e]/10 px-3 py-2 text-[12px] font-medium text-[#e11d48]">{error}</p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="app-btn app-btn-outline">Annuler</button>
              <button type="button" disabled={busy} onClick={handleSubmit} className="app-btn app-btn-primary">
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Enregistrer la règle
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
