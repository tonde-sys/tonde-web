'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Clock, Crosshair, MoreHorizontal, Pencil } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminDrawer } from '@/components/admin/ui/admin-drawer';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';
import { BranchStatusBadge } from './branch-status-badge';
import { BranchDrawerInfo } from './branch-drawer-info';
import { BranchDrawerOverviewExtras } from './branch-drawer-overview';
import { BranchGuichetsSection } from './branch-drawer-guichets';
import {
  branchFormSchema, branchToFormValues, type BranchFormValues,
} from './locations-utils';

type DrawerTab = 'overview' | 'guichets' | 'schedule';

function BranchDrawerContent({
  branch, canEdit, canChangeStatus, activeBranchId, initialEditing, onClose, onSave, onOpenSchedule, onStatus, onPilot,
}: {
  branch: Branch;
  canEdit: boolean;
  canChangeStatus: boolean;
  activeBranchId: string;
  initialEditing: boolean;
  onClose: () => void;
  onSave: (id: string, values: BranchFormValues) => void;
  onOpenSchedule: (branch: Branch) => void;
  onStatus: (id: string, status: Branch['status']) => void;
  onPilot: (id: string) => void;
}) {
  const [draft, setDraft] = useState<BranchFormValues>(() => branchToFormValues(branch));
  const [editing, setEditing] = useState(initialEditing && canEdit);
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<DrawerTab>('overview');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const base = branchToFormValues(branch);
  const isDirty = (Object.keys(base) as (keyof BranchFormValues)[]).some((k) => draft[k] !== base[k]);

  const toggleEdit = (next: boolean) => {
    setEditing(next);
    if (next) setTab('overview');
    else {
      setDraft(branchToFormValues(branch));
      setErrors({});
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'e') return;
      if (!canEdit) return;
      if (document.querySelectorAll('[role="dialog"][data-state="open"]').length !== 1) return;
      e.preventDefault();
      toggleEdit(!editing);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  useEffect(() => {
    if (!editing) return;
    const timer = window.setTimeout(() => {
      document.querySelector<HTMLInputElement>('[data-branch-drawer-root] input[name="name"]')?.focus();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [editing]);

  const handleSave = () => {
    const parsed = branchFormSchema.safeParse(draft);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      toast.error('Vérifiez les champs en surbrillance');
      return;
    }
    setErrors({});
    onSave(branch.id, parsed.data);
    setDraft(parsed.data);
    setEditing(false);
  };

  const tabBtn = (value: DrawerTab, label: string, count?: number) => (
    <button
      key={value}
      type="button"
      onClick={() => setTab(value)}
      className={cn(
        '-mb-px border-b-2 pt-1 pb-2.5 text-[12.5px] transition-colors cursor-pointer',
        tab === value ? 'border-[#0B0F17] font-semibold text-brand-soil' : 'border-transparent text-[#64708A] hover:text-brand-soil',
      )}
    >
      {label}
      {count !== undefined && <span className="ml-1.5 text-[11px] font-normal text-[#94A3B8]">{count}</span>}
    </button>
  );

  return (
    <AdminDrawer
      open
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={branch.name}
      badges={(
        <>
          <BranchStatusBadge status={branch.status} />
          <span className="text-[12px] font-medium text-[#64708A]">{branch.activeCounters}/{branch.countersCount} guichets actifs</span>
          {branch.id === activeBranchId && <span className="text-[12px] font-medium text-[#6C47FF]">Agence de pilotage</span>}
        </>
      )}
      subtitle={`${branch.code} · ${branch.city}`}
      expanded={expanded}
      onToggleExpand={() => setExpanded((v) => !v)}
      headerActions={(
        <>
          {canEdit && <AdminButton variant="primary" icon={Pencil} shortcut="Ctrl+E" onClick={() => toggleEdit(!editing)}>Modifier</AdminButton>}
          {canEdit && <AdminButton variant="soft" icon={Clock} onClick={() => onOpenSchedule(branch)}>Horaires</AdminButton>}
          <Menu>
            <MenuTrigger asChild>
              <AdminButton variant="soft" size="icon" className="ml-1" aria-label="Plus d’actions"><MoreHorizontal size={14} /></AdminButton>
            </MenuTrigger>
            <MenuContent align="end">
              <MenuItem disabled={branch.id === activeBranchId} onSelect={() => onPilot(branch.id)}>
                <Crosshair size={13} /> {branch.id === activeBranchId ? 'Agence de pilotage active' : 'Piloter cette agence'}
              </MenuItem>
              {canChangeStatus && (
                <>
                  <MenuSeparator />
                  {branch.status !== 'active' && <MenuItem onSelect={() => onStatus(branch.id, 'active')}>Réactiver l’agence</MenuItem>}
                  {branch.status !== 'maintenance' && <MenuItem onSelect={() => onStatus(branch.id, 'maintenance')}>Passer en maintenance</MenuItem>}
                  {branch.status !== 'closed' && <MenuItem destructive onSelect={() => onStatus(branch.id, 'closed')}>Fermer temporairement</MenuItem>}
                </>
              )}
            </MenuContent>
          </Menu>
        </>
      )}
      tabs={(<>{tabBtn('overview', 'Vue d’ensemble')}{tabBtn('guichets', 'Services & Guichets', branch.countersCount)}{tabBtn('schedule', 'Horaires')}</>)}
      footer={isDirty ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={cn('text-[11.5px]', Object.keys(errors).length ? 'text-[#BE123C]' : 'text-[#64708A]')}>Modifications non enregistrées</span>
          <div className="flex items-center gap-2">
            <AdminButton variant="soft" onClick={() => toggleEdit(false)}>Annuler</AdminButton>
            <AdminButton variant="primary" onClick={handleSave}>Enregistrer</AdminButton>
          </div>
        </div>
      ) : undefined}
    >
      <div data-branch-drawer-root>
        {tab === 'overview' && (
          <div className="space-y-5">
            <BranchDrawerInfo branch={branch} draft={draft} editing={editing} errors={errors} onPatch={(p) => setDraft((d) => ({ ...d, ...p }))} />
            <BranchDrawerOverviewExtras branch={branch} />
          </div>
        )}
        {tab === 'guichets' && <BranchGuichetsSection branch={branch} />}
        {tab === 'schedule' && (
          <section>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-brand-soil">Horaires d’ouverture</h3>
              {canEdit && <AdminButton variant="soft" size="sm" onClick={() => onOpenSchedule(branch)}>Modifier les horaires</AdminButton>}
            </div>
            <dl className="mt-3 divide-y divide-[#EEF1F6] text-[12.5px]">
              {([['Lundi – Vendredi', branch.schedule.weekdays], ['Samedi', branch.schedule.saturday], ['Dimanche', branch.schedule.sunday]] as const).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2.5">
                  <dt className="text-[#64708A]">{k}</dt><dd className="font-mono text-[12px] font-medium text-brand-soil">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </AdminDrawer>
  );
}

type BranchDrawerProps = Parameters<typeof BranchDrawerContent>[0];
export function BranchDrawer(props: Omit<BranchDrawerProps, 'branch'> & { branch: Branch | null }) {
  if (!props.branch) return null;
  return <BranchDrawerContent key={`${props.branch.id}-${props.initialEditing ? 'edit' : 'view'}`} {...props} branch={props.branch} />;
}
