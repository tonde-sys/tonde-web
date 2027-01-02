'use client';

import * as Switch from '@radix-ui/react-switch';
import { PERMISSION_DEFS, type AgentPermissions, type PermissionKey } from './agents-types';

const SWITCH_ROOT =
  'h-4 w-7 shrink-0 rounded-full bg-[#E5E8EF] transition-colors data-[state=checked]:bg-[#0B0F17] disabled:opacity-45 outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35 cursor-pointer disabled:cursor-not-allowed';
const SWITCH_THUMB =
  'block h-3 w-3 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-3.5';

export function AgentDrawerPermissions({
  permissions, disabled, readOnlyReason, onToggle,
}: {
  permissions: AgentPermissions;
  disabled: boolean;
  readOnlyReason?: string;
  onToggle: (key: PermissionKey, value: boolean) => void;
}) {
  return (
    <section className="border-b border-[#EEF1F6] pb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-bold text-brand-soil">Permissions</h3>
        {readOnlyReason && <span className="text-[11px] text-[#94A3B8]">{readOnlyReason}</span>}
      </div>

      <div className="mt-2">
        {PERMISSION_DEFS.map((p) => {
          const checked = Boolean(permissions[p.key]);
          return (
            <div key={p.key} className="flex items-center justify-between gap-4 border-b border-[#EEF1F6] py-2.5 last:border-b-0">
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-brand-soil">{p.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#64708A]">{p.description}</p>
              </div>
              <Switch.Root
                aria-label={p.label}
                checked={checked}
                disabled={disabled}
                onCheckedChange={(v) => onToggle(p.key, v)}
                className={SWITCH_ROOT}
              >
                <Switch.Thumb className={SWITCH_THUMB} />
              </Switch.Root>
            </div>
          );
        })}
      </div>
    </section>
  );
}
