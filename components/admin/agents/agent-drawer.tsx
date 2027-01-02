'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowRightLeft, MoreHorizontal, Pencil, RotateCcw } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminDrawer } from '@/components/admin/ui/admin-drawer';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/admin/ui/menu';
import { AgentStatusBadge } from './agent-status-badge';
import { AgentDrawerProfile } from './agent-drawer-profile';
import { AgentDrawerPermissions } from './agent-drawer-permissions';
import { AgentDrawerPerformance } from './agent-drawer-performance';
import { getBranchShortLabel } from './agents-data';
import {
  ROLE_META, effectiveStatus,
  type AgentPermissionsMatrix, type AgentRecord, type PermissionKey,
} from './agents-types';

const editSchema = z.object({
  name: z.string().trim().min(3, 'Le nom doit contenir au moins 3 caractères.'),
  email: z.string().trim().email('Adresse e-mail invalide.'),
  services: z.array(z.string()).min(1, 'Sélectionnez au moins un service.'),
});

function cloneAgent(a: AgentRecord): AgentRecord {
  return { ...a, services: [...a.services], permissions: { ...a.permissions } };
}

function AgentDrawerContent({
  agent, branch, perms, initialEditing, onClose, onUpdate, onReassign, onResetPin, onToggleActive,
}: {
  agent: AgentRecord;
  branch: Branch | undefined;
  perms: AgentPermissionsMatrix;
  initialEditing: boolean;
  onClose: () => void;
  onUpdate: (updated: AgentRecord) => void;
  onReassign: (id: string) => void;
  onResetPin: (id: string) => void;
  onToggleActive: (id: string) => void;
}) {
  const [draft, setDraft] = useState<AgentRecord>(() => cloneAgent(agent));
  const [editing, setEditing] = useState(initialEditing && perms.canEdit && agent.isActive);
  const [expanded, setExpanded] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isDirty =
    JSON.stringify(draft.permissions) !== JSON.stringify(agent.permissions) ||
    draft.name !== agent.name || draft.email !== agent.email || draft.role !== agent.role ||
    draft.guichet !== agent.guichet ||
    JSON.stringify(draft.services) !== JSON.stringify(agent.services);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'e') return;
      if (!perms.canEdit || !agent.isActive) return;
      if (document.querySelectorAll('[role="dialog"][data-state="open"]').length > 1) return;
      e.preventDefault();
      setEditing((v) => !v);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [perms.canEdit, agent.isActive]);

  const handleSave = () => {
    if (editing) {
      const parsed = editSchema.safeParse({ name: draft.name, email: draft.email, services: draft.services });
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
    }
    const clean = cloneAgent({ ...draft, name: draft.name.trim(), email: draft.email.trim() });
    onUpdate(clean);
    setDraft(clean);
    setEditing(false);
    toast.success('Modifications enregistrées (session démo, non persistée)');
  };

  const handleCancel = () => {
    setDraft(cloneAgent(agent));
    setEditing(false);
    setErrors({});
  };

  const permReason = !perms.canEditPermissions
    ? 'Réservé aux administrateurs'
    : !draft.isActive ? 'Compte désactivé' : undefined;

  const roleColorClass = agent.role === 'supervisor' ? 'text-[#6C47FF]' : agent.role === 'admin_agency' ? 'text-[#0369A1]' : 'text-[#475569]';

  return (
    <AdminDrawer
      open
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={agent.name}
      badges={(
        <>
          <AgentStatusBadge status={effectiveStatus(agent)} />
          <span className={cn('text-[12px] font-medium', roleColorClass)}>{ROLE_META[agent.role].label}</span>
        </>
      )}
      subtitle={`${ROLE_META[agent.role].label} · ${branch ? getBranchShortLabel(branch) : '—'} (${branch?.code ?? '—'})`}
      expanded={expanded}
      onToggleExpand={() => setExpanded((v) => !v)}
      headerActions={(
        <>
          {perms.canEdit && agent.isActive && (
            <AdminButton variant="primary" icon={Pencil} shortcut="Ctrl+E" onClick={() => setEditing((v) => !v)}>
              Modifier
            </AdminButton>
          )}
          {perms.canEdit && (
            <AdminButton variant="soft" icon={ArrowRightLeft} onClick={() => onReassign(agent.id)}>
              Réaffecter
            </AdminButton>
          )}
          {(perms.canEdit || perms.canDeactivate) && (
            <Menu>
              <MenuTrigger asChild>
                <AdminButton variant="soft" size="icon" className="ml-1" aria-label="Plus d’actions">
                  <MoreHorizontal size={14} />
                </AdminButton>
              </MenuTrigger>
              <MenuContent align="end">
                {perms.canEdit && agent.isActive && (
                  <MenuItem onSelect={() => onResetPin(agent.id)}>
                    <RotateCcw size={13} /> Réinitialiser le code PIN
                  </MenuItem>
                )}
                {perms.canDeactivate && (
                  <>
                    {perms.canEdit && agent.isActive && <MenuSeparator />}
                    {agent.isActive ? (
                      <MenuItem destructive onSelect={() => onToggleActive(agent.id)}>Désactiver le compte</MenuItem>
                    ) : (
                      <MenuItem onSelect={() => onToggleActive(agent.id)}>Réactiver le compte</MenuItem>
                    )}
                  </>
                )}
              </MenuContent>
            </Menu>
          )}
        </>
      )}
      footer={isDirty ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={cn('text-[11.5px]', Object.keys(errors).length ? 'text-[#BE123C]' : 'text-[#64708A]')}>Modifications non enregistrées</span>
          <div className="flex items-center gap-2">
            <AdminButton variant="soft" onClick={handleCancel}>Annuler</AdminButton>
            <AdminButton variant="primary" onClick={handleSave}>Enregistrer</AdminButton>
          </div>
        </div>
      ) : undefined}
    >
      <div className="space-y-5">
        <AgentDrawerProfile
          draft={draft} branch={branch} editing={editing}
          canEditPermissions={perms.canEditPermissions} errors={errors}
          onPatch={(patch) => setDraft((d) => ({ ...d, ...patch }))}
        />
        <AgentDrawerPermissions
          permissions={draft.permissions}
          disabled={!perms.canEditPermissions || !draft.isActive}
          readOnlyReason={permReason}
          onToggle={(key: PermissionKey, value: boolean) =>
            setDraft((d) => ({ ...d, permissions: { ...d.permissions, [key]: value } }))}
        />
        <AgentDrawerPerformance agent={draft} />
      </div>
    </AdminDrawer>
  );
}

export function AgentDrawer(props: {
  agent: AgentRecord | null;
  branch: Branch | undefined;
  perms: AgentPermissionsMatrix;
  initialEditing: boolean;
  onClose: () => void;
  onUpdate: (updated: AgentRecord) => void;
  onReassign: (id: string) => void;
  onResetPin: (id: string) => void;
  onToggleActive: (id: string) => void;
}) {
  if (!props.agent) return null;
  return <AgentDrawerContent key={`${props.agent.id}-${props.initialEditing ? 'edit' : 'view'}`} {...props} agent={props.agent} />;
}
