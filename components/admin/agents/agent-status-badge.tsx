import { STATUS_META, type AgentStatus } from './agents-types';

/** Pastille 6px + texte coloré SANS fond pilule (charte v1.2 §6.4). */
export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium leading-none"
      style={{ color: meta.text }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: meta.dot }} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
