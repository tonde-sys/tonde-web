'use client';

import type { Branch } from '@/types/tonde';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { FieldLabel, MODAL_INPUT_CLASS } from '@/components/admin/ui/admin-modal';
import { BranchStatusBadge } from './branch-status-badge';
import type { BranchFormValues } from './locations-utils';

const dtClass = 'text-[11px] text-[#64708A]';
const ddClass = 'mt-0.5 text-[12.5px] font-medium text-brand-soil';

export function BranchDrawerInfo({
  branch, draft, editing, errors, onPatch,
}: {
  branch: Branch;
  draft: BranchFormValues;
  editing: boolean;
  errors: Record<string, string>;
  onPatch: (patch: Partial<BranchFormValues>) => void;
}) {
  return (
    <section className="border-b border-[#EEF1F6] pb-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-brand-soil">Informations</h3>
        <BranchStatusBadge status={branch.status} />
      </div>

      {editing ? (
        <div className="mt-3.5 space-y-3">
          <div>
            <FieldLabel error={errors.name}>Nom de l’agence</FieldLabel>
            <input name="name" value={draft.name} onChange={(e) => onPatch({ name: e.target.value })} className={MODAL_INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Code site</FieldLabel>
              <input value={draft.code} readOnly className={`${MODAL_INPUT_CLASS} bg-[#F8FAFC] font-mono text-[12px] text-[#64708A]`} />
            </div>
            <div>
              <FieldLabel error={errors.countersCount}>Guichets déployés</FieldLabel>
              <input name="countersCount" type="number" value={draft.countersCount} onChange={(e) => onPatch({ countersCount: e.target.value })} className={MODAL_INPUT_CLASS} />
            </div>
          </div>
          <div>
            <FieldLabel error={errors.city}>Ville</FieldLabel>
            <input name="city" value={draft.city} onChange={(e) => onPatch({ city: e.target.value })} className={MODAL_INPUT_CLASS} />
          </div>
          <div>
            <FieldLabel error={errors.address}>Adresse</FieldLabel>
            <input name="address" value={draft.address} onChange={(e) => onPatch({ address: e.target.value })} className={MODAL_INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel error={errors.manager}>Responsable</FieldLabel>
              <input name="manager" value={draft.manager} onChange={(e) => onPatch({ manager: e.target.value })} className={MODAL_INPUT_CLASS} />
            </div>
            <div>
              <FieldLabel error={errors.phone}>Téléphone</FieldLabel>
              <input name="phone" value={draft.phone} onChange={(e) => onPatch({ phone: e.target.value })} className={`${MODAL_INPUT_CLASS} font-mono text-[12px]`} />
            </div>
          </div>
          <div>
            <FieldLabel hint="Séparez les services par une virgule." error={errors.servicesRaw}>Services</FieldLabel>
            <input name="servicesRaw" value={draft.servicesRaw} onChange={(e) => onPatch({ servicesRaw: e.target.value })} className={MODAL_INPUT_CLASS} />
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-start justify-between gap-4">
          <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3.5">
            <div><dt className={dtClass}>Code</dt><dd className={`${ddClass} font-mono text-[12px]`}>{branch.code}</dd></div>
            <div><dt className={dtClass}>Ville</dt><dd className={ddClass}>{branch.city}</dd></div>
            <div className="col-span-2"><dt className={dtClass}>Adresse</dt><dd className={ddClass}>{branch.address}</dd></div>
            <div><dt className={dtClass}>Téléphone</dt><dd className={`${ddClass} font-mono text-[12px]`}>{branch.phone}</dd></div>
            <div>
              <dt className={dtClass}>Responsable</dt>
              <dd className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-brand-soil">
                <AvatarInitials name={branch.manager} size={20} />
                <span className="truncate">{branch.manager}</span>
              </dd>
            </div>
            <div>
              <dt className={dtClass}>Guichets actifs</dt>
              <dd className="mt-1 flex items-center gap-2">
                <span className="text-[12.5px] font-medium tabular-nums text-brand-soil">{branch.activeCounters} / {branch.countersCount}</span>
                <span className="h-1 w-12 overflow-hidden rounded-full bg-[#F1F3F7]" aria-hidden="true">
                  <span className="block h-full rounded-full bg-[#6C47FF]" style={{ width: `${Math.min(100, (branch.activeCounters / Math.max(1, branch.countersCount)) * 100)}%` }} />
                </span>
              </dd>
            </div>
          </dl>
        </div>
      )}

      {!editing && (
        <div className="mt-4">
          <p className={dtClass}>Services configurés ({branch.services.length})</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {branch.services.map((srv) => (
              <span key={srv} className="rounded-[3px] bg-[#F1F3F7] px-1.5 py-0.5 text-[11px] font-medium text-[#475569]">{srv}</span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
