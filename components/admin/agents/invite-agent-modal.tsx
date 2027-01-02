'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { z } from 'zod';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { ROLE_DESCRIPTIONS, type AgentRecord, type AgentRole } from './agents-types';
import { getBranchGuichetCodes, getBranchShortLabel } from './agents-data';

const inviteSchema = z.object({
  name: z.string().trim().min(3, 'Le nom doit contenir au moins 3 caractères.'),
  email: z.string().trim().email('Adresse e-mail invalide.'),
  role: z.enum(['agent', 'supervisor', 'admin_agency']),
  branchId: z.string().min(1),
  services: z.array(z.string()).min(1, 'Sélectionnez au moins un service.'),
});

export interface NewAgentInput {
  name: string;
  email: string;
  role: AgentRole;
  branchId: string;
  services: string[];
  guichet: string | null;
}

export function chipClass(active: boolean): string {
  return cn(
    'inline-flex h-7 items-center gap-1.5 rounded-[4px] border px-2.5 text-[11.5px] font-medium transition-colors cursor-pointer',
    active
      ? 'border-brand-forest/40 bg-brand-forest/[0.05] text-brand-forest'
      : 'border-[#E5E8EF] bg-white text-[#475569] hover:bg-[#F8FAFC]',
  );
}

function firstService(branch: Branch | undefined): string[] {
  return branch?.services[0] ? [branch.services[0]] : ['Renseignements'];
}

export function InviteAgentModal({
  open, onOpenChange, branches, initialBranchId, lockBranch, existingAgents, onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branches: Branch[];
  initialBranchId: string;
  lockBranch: boolean;
  existingAgents: AgentRecord[];
  onCreate: (input: NewAgentInput) => void;
}) {
  const defaultBranch = branches.find((b) => b.id === initialBranchId) ?? branches[0];
  const [form, setForm] = useState<NewAgentInput>({
    name: '', email: '', role: 'agent', branchId: defaultBranch?.id ?? '1',
    services: firstService(defaultBranch), guichet: null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    const b = branches.find((x) => x.id === initialBranchId) ?? branches[0];
    setForm({
      name: '', email: '', role: 'agent', branchId: b?.id ?? '1',
      services: firstService(b), guichet: null,
    });
    setErrors({});
  }, [open, initialBranchId, branches]);

  const selectedBranch = branches.find((b) => b.id === form.branchId) ?? branches[0];
  const guichetCodes = selectedBranch ? getBranchGuichetCodes(selectedBranch) : [];
  const occupied = new Set(
    existingAgents
      .filter((a) => a.isActive && a.branchId === form.branchId && a.guichet !== null)
      .map((a) => a.guichet as string),
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = inviteSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    onCreate({
      name: parsed.data.name, email: parsed.data.email, role: parsed.data.role,
      branchId: parsed.data.branchId, services: form.services, guichet: form.guichet,
    });
    onOpenChange(false);
  };

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title="Inviter un agent"
      description="Ajout local à la session de démonstration — aucun compte ni e-mail réel n’est créé sur le serveur (W-03)."
      maxWidthClass="max-w-[520px]"
      footer={(
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton type="submit" form="invite-agent-form" variant="primary">Inviter l’agent</AdminButton>
        </>
      )}
    >
      <form id="invite-agent-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <FieldLabel error={errors.name}>Nom complet</FieldLabel>
          <input name="name" type="text" aria-label="Nom complet" value={form.name} placeholder="ex. Jean-Pierre Nkurunziza"
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={cn(MODAL_INPUT_CLASS, errors.name && 'border-[#F43F5E] focus:border-[#F43F5E] focus:ring-[#F43F5E]/15')} />
        </div>

        <div>
          <FieldLabel error={errors.email}>Email professionnel</FieldLabel>
          <input name="email" type="email" aria-label="Email professionnel" value={form.email} placeholder="prenom.nom@banque.bi"
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className={cn(MODAL_INPUT_CLASS, errors.email && 'border-[#F43F5E] focus:border-[#F43F5E] focus:ring-[#F43F5E]/15')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel>Rôle</FieldLabel>
            <select name="role" aria-label="Rôle" value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as AgentRole }))} className={MODAL_INPUT_CLASS}>
              <option value="agent">Agent</option>
              <option value="supervisor">Superviseur</option>
              <option value="admin_agency">Admin agence</option>
            </select>
            <p className="mt-1 text-[11px] leading-snug text-[#64708A]">{ROLE_DESCRIPTIONS[form.role]}</p>
          </div>
          <div>
            <FieldLabel>Agence</FieldLabel>
            <select name="branchId" aria-label="Agence" value={form.branchId} disabled={lockBranch}
              onChange={(e) => {
                const b = branches.find((x) => x.id === e.target.value);
                setForm((f) => ({ ...f, branchId: e.target.value, services: firstService(b), guichet: null }));
              }}
              className={cn(MODAL_INPUT_CLASS, 'disabled:bg-[#F8FAFC] disabled:text-[#64708A]')}>
              {branches.map((b) => <option key={b.id} value={b.id}>{getBranchShortLabel(b)} ({b.code})</option>)}
            </select>
            {lockBranch && <p className="mt-1 text-[11px] leading-snug text-[#64708A]">Périmètre limité à votre agence.</p>}
          </div>
        </div>

        <div>
          <FieldLabel error={errors.services}>Services autorisés</FieldLabel>
          <div role="group" aria-label="Services autorisés" className="flex flex-wrap gap-1.5">
            {(selectedBranch?.services.length ? selectedBranch.services : ['Renseignements']).map((s) => {
              const active = form.services.includes(s);
              return (
                <button
                  key={s} type="button" aria-pressed={active} className={chipClass(active)}
                  onClick={() => setForm((f) => ({
                    ...f,
                    services: active ? f.services.filter((x) => x !== s) : [...f.services, s],
                  }))}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieldLabel hint="Un guichet peut être laissé non assigné.">Guichet par défaut</FieldLabel>
          <div role="group" aria-label="Guichet par défaut" className="flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={form.guichet === null} onClick={() => setForm((f) => ({ ...f, guichet: null }))} className={chipClass(form.guichet === null)}>
              Non assigné
            </button>
            {guichetCodes.map((code) => (
              <button key={code} type="button" aria-pressed={form.guichet === code}
                onClick={() => setForm((f) => ({ ...f, guichet: code }))}
                className={cn(chipClass(form.guichet === code), 'font-mono')}>
                {code}
                {occupied.has(code) && <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-label="Occupé" />}
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[#94A3B8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
            Guichet déjà assigné à un agent actif de cette agence
          </p>
        </div>

        <p className="rounded-[4px] bg-[#F8FAFC] px-3 py-2 text-[11px] leading-relaxed text-[#64708A]">
          En production, l’agent définira son code PIN depuis le lien d’activation envoyé par e-mail. En démo, aucun e-mail ni PIN n’est généré sur un serveur.
        </p>
      </form>
    </AdminModal>
  );
}
