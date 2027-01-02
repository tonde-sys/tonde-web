'use client';

import { useEffect, useState } from 'react';
import type { Branch } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AdminModal, FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { chipClass } from './invite-agent-modal';
import { getBranchGuichetCodes, getBranchShortLabel } from './agents-data';

export function ReassignGuichetModal({
  open, onOpenChange, count, branches, initialBranchId, initialGuichet, lockBranch, onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  count: number;
  branches: Branch[];
  initialBranchId: string;
  initialGuichet: string | null;
  lockBranch: boolean;
  onConfirm: (branchId: string, guichet: string | null) => void;
}) {
  const [branchId, setBranchId] = useState(initialBranchId);
  const [guichet, setGuichet] = useState<string | null>(initialGuichet);

  useEffect(() => {
    if (!open) return;
    setBranchId(initialBranchId);
    setGuichet(initialGuichet);
  }, [open, initialBranchId, initialGuichet]);

  const branch = branches.find((b) => b.id === branchId) ?? branches[0];
  const codes = branch ? getBranchGuichetCodes(branch) : [];

  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      title={count > 1 ? `Réaffecter ${count} agents` : 'Réaffecter le guichet'}
      description="Réaffectation locale appliquée à la session de démonstration uniquement."
      footer={(
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          <AdminButton variant="primary" onClick={() => { onConfirm(branchId, guichet); onOpenChange(false); }}>
            Réaffecter
          </AdminButton>
        </>
      )}
    >
      <div className="space-y-4">
        <div>
          <FieldLabel hint={lockBranch ? 'Votre périmètre est limité à votre agence.' : 'Changer d’agence déplace l’agent vers la nouvelle structure.'}>
            Agence cible
          </FieldLabel>
          <select
            aria-label="Agence de réaffectation"
            value={branchId}
            disabled={lockBranch}
            onChange={(e) => { setBranchId(e.target.value); setGuichet(null); }}
            className={cn(MODAL_INPUT_CLASS, 'disabled:bg-[#F8FAFC] disabled:text-[#64708A]')}
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{getBranchShortLabel(b)} ({b.code})</option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel>Guichet</FieldLabel>
          <div role="group" aria-label="Guichet de réaffectation" className="flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={guichet === null} onClick={() => setGuichet(null)} className={chipClass(guichet === null)}>
              Non assigné
            </button>
            {codes.map((code) => (
              <button
                key={code} type="button" aria-pressed={guichet === code}
                onClick={() => setGuichet(code)}
                className={cn(chipClass(guichet === code), 'font-mono')}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AdminModal>
  );
}

export type ConfirmAgentConfig =
  | { kind: 'deactivate'; ids: string[]; names: string[] }
  | { kind: 'pin'; ids: string[]; names: string[] };

export function ConfirmAgentModal({
  config, onOpenChange, onConfirm,
}: {
  config: ConfirmAgentConfig | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (config: ConfirmAgentConfig) => void;
}) {
  const isDeactivate = config?.kind === 'deactivate';
  const title = !config
    ? 'Confirmation'
    : isDeactivate
      ? (config.ids.length > 1 ? `Désactiver ${config.ids.length} comptes ?` : `Désactiver ${config.names[0] ?? ''} ?`)
      : 'Réinitialiser le code PIN ?';
  const description = isDeactivate
    ? 'Le compte passera au statut Désactivé dans la session locale et quittera les files actives. Vous pourrez le réactiver depuis son menu.'
    : 'Simulation locale uniquement : aucun e-mail n’est envoyé et aucun code PIN n’est modifié sur un serveur.';
  const names = config?.names ?? [];

  return (
    <AdminModal
      open={Boolean(config)}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={(
        <>
          <AdminButton variant="soft" onClick={() => onOpenChange(false)}>Annuler</AdminButton>
          {isDeactivate ? (
            <AdminButton variant="danger-solid" onClick={() => config && onConfirm(config)}>
              {config && config.ids.length > 1 ? `Désactiver (${config.ids.length})` : 'Désactiver'}
            </AdminButton>
          ) : (
            <AdminButton variant="primary" onClick={() => config && onConfirm(config)}>
              Simuler la réinitialisation
            </AdminButton>
          )}
        </>
      )}
    >
      <div className="rounded-[4px] bg-[#F8FAFC] px-3 py-2.5 text-[12px] leading-relaxed text-brand-soil">
        {names.slice(0, 4).join(', ')}
        {names.length > 4 && <span className="text-[#64708A]"> et {names.length - 4} autre(s)</span>}
      </div>
    </AdminModal>
  );
}
