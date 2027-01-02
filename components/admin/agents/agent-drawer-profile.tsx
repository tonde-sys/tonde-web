'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Copy } from 'lucide-react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { chipClass } from './invite-agent-modal';
import { getBranchGuichetCodes, getBranchShortLabel } from './agents-data';
import { ROLE_META, type AgentRecord, type AgentRole } from './agents-types';

function KV({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] text-[#94A3B8]">{label}</p>
      <p className={cn('mt-0.5 break-words text-[12.5px] text-brand-soil', mono && 'font-mono text-[12px] font-medium')}>{value}</p>
    </div>
  );
}

export function AgentDrawerProfile({
  draft, branch, editing, canEditPermissions, errors, onPatch,
}: {
  draft: AgentRecord;
  branch: Branch | undefined;
  editing: boolean;
  canEditPermissions: boolean;
  errors: Record<string, string>;
  onPatch: (patch: Partial<AgentRecord>) => void;
}) {
  const [showMore, setShowMore] = useState(false);
  const guichets = branch ? getBranchGuichetCodes(branch) : [];

  const copyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(draft.email);
      toast.success('E-mail copié dans le presse-papiers');
    } catch {
      toast.info(draft.email);
    }
  };

  return (
    <section className="border-b border-[#EEF1F6] pb-5">
      <h3 className="text-[13px] font-bold text-brand-soil">Profil & affectation</h3>

      {!editing ? (
        <>
          <div className="mt-3 flex items-start justify-between gap-4">
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3">
              <KV label="Matricule" value={draft.id} mono />
              <KV label="Rôle" value={ROLE_META[draft.role].label} />
              <KV label="Agence" value={`${branch ? getBranchShortLabel(branch) : '—'} — ${branch?.code ?? ''}`} />
              <KV label="Guichet assigné" value={draft.guichet ?? 'Non assigné'} mono={Boolean(draft.guichet)} />
            </div>
            <AvatarInitials name={draft.name} size={56} className="rounded-[4px]" />
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] text-[#94A3B8]">Email</p>
              <p className="mt-0.5 break-all text-[12.5px] text-brand-soil">{draft.email}</p>
            </div>
            <button
              type="button"
              onClick={copyEmail}
              aria-label="Copier l’e-mail"
              title="Copier l’e-mail"
              className="shrink-0 rounded-[4px] p-1.5 text-[#64708A] transition-colors hover:bg-[#F1F3F7] hover:text-brand-soil cursor-pointer"
            >
              <Copy size={13} />
            </button>
          </div>

          <div className="mt-3">
            <p className="text-[11px] text-[#94A3B8]">Services</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {draft.services.map((s) => (
                <span key={s} className="rounded-[3px] bg-[#F1F3F7] px-1.5 py-0.5 text-[11px] font-medium text-[#475569]">{s}</span>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-expanded={showMore}
            onClick={() => setShowMore((v) => !v)}
            className="mt-3 text-[12px] font-medium text-brand-forest hover:underline cursor-pointer"
          >
            {showMore ? 'Moins de détails ↑' : 'Plus de détails →'}
          </button>

          {showMore && (
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#EEF1F6] pt-3">
              <KV label="Date d’embauche" value={draft.hiredAt} />
              <KV label="Téléphone pro" value={draft.phone} mono />
              <div className="col-span-2"><KV label="Horaires de shift" value={draft.shiftHours} /></div>
            </div>
          )}
        </>
      ) : (
        <div className="mt-3 space-y-3.5">
          <div>
            <FieldLabel error={errors.name}>Nom complet</FieldLabel>
            <input
              name="edit-name" aria-label="Nom complet" value={draft.name}
              onChange={(e) => onPatch({ name: e.target.value })} className={MODAL_INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel error={errors.email}>Email professionnel</FieldLabel>
            <input
              name="edit-email" type="email" aria-label="Email professionnel" value={draft.email}
              onChange={(e) => onPatch({ email: e.target.value })} className={MODAL_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel hint={!canEditPermissions ? 'Réservé aux administrateurs' : undefined}>Rôle</FieldLabel>
              <select
                aria-label="Rôle de l’agent" value={draft.role} disabled={!canEditPermissions}
                onChange={(e) => onPatch({ role: e.target.value as AgentRole })} className={MODAL_INPUT_CLASS}
              >
                {(Object.keys(ROLE_META) as AgentRole[]).map((r) => (
                  <option key={r} value={r}>{ROLE_META[r].label}</option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>Guichet</FieldLabel>
              <select
                aria-label="Guichet assigné" value={draft.guichet ?? ''}
                onChange={(e) => onPatch({ guichet: e.target.value || null })} className={MODAL_INPUT_CLASS}
              >
                <option value="">Non assigné</option>
                {guichets.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div>
            <FieldLabel error={errors.services}>Services autorisés</FieldLabel>
            <div className="flex flex-wrap gap-1.5">
              {(branch?.services.length ? branch.services : draft.services).map((s) => {
                const active = draft.services.includes(s);
                return (
                  <button
                    key={s} type="button" aria-pressed={active} className={chipClass(active)}
                    onClick={() => onPatch({
                      services: active ? draft.services.filter((x) => x !== s) : [...draft.services, s],
                    })}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
