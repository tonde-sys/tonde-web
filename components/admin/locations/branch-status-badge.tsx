import { BRANCH_STATUS_META, type BranchStatus } from './locations-types';

export function BranchStatusBadge({ status }: { status: BranchStatus }) {
  const meta = BRANCH_STATUS_META[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[12px] font-medium leading-none whitespace-nowrap"
      style={{ color: meta.text }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: meta.dot }} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
