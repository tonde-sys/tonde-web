'use client';

import type { ReactNode } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Check, ChevronDown, ListFilter } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOption {
  value: string;
  label: string;
  dotColor?: string;
}

export const POPOVER_CONTENT_CLASS =
  'z-50 rounded-xl border border-[#E5E8EF] bg-white p-1.5 text-brand-soil shadow-[0_12px_32px_-12px_rgba(10,14,26,0.16)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 duration-150';

export function FilterPillShell({
  children,
  activeCount = 0,
  open,
  onOpenChange,
  align = 'start',
  className,
  icon,
  label,
}: {
  children: ReactNode;
  activeCount?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'center' | 'end';
  className?: string;
  icon?: ReactNode;
  label: string;
}) {
  const isActive = activeCount > 0;
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger
        type="button"
        aria-label={label}
        className={cn(
          'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30',
          isActive || open
            ? 'border-brand-forest/35 bg-brand-forest/[0.03] text-brand-soil'
            : 'border-[#E5E8EF] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]',
          className,
        )}
      >
        {icon}
        <span>{label}</span>
        {isActive && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-[#0B0F17] px-1 text-[10px] font-semibold leading-none text-white">
            {activeCount}
          </span>
        )}
        <ChevronDown size={12} className="text-[#94A3B8]" aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align={align} sideOffset={6} className={cn(POPOVER_CONTENT_CLASS, 'w-[240px] p-1.5')}>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function FilterPill({
  label,
  options,
  selected,
  onChange,
  align = 'start',
}: {
  label: string;
  options: FilterOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  align?: 'start' | 'center' | 'end';
}) {
  const toggle = (value: string) => {
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
  };

  return (
    <FilterPillShell label={label} activeCount={selected.length} align={align}>
      <div className="max-h-[260px] overflow-y-auto py-0.5">
        {options.map((opt) => {
          const checked = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggle(opt.value)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[12px] font-medium text-brand-soil transition-colors hover:bg-[#F1F3F7]"
            >
              <span
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                  checked ? 'border-[#0B0F17] bg-[#0B0F17] text-white' : 'border-[#CBD5E1] bg-white',
                )}
              >
                {checked && <Check size={11} strokeWidth={3} />}
              </span>
              {opt.dotColor && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: opt.dotColor }} />}
              <span className="truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>
      {selected.length > 0 && (
        <div className="mt-1 border-t border-[#EEF1F6] px-1 pt-1.5 pb-0.5">
          <button
            type="button"
            onClick={() => onChange([])}
            className="w-full rounded-md px-2 py-1 text-left text-[11px] font-medium text-[#64708A] hover:bg-[#F1F3F7] hover:text-brand-soil"
          >
            Effacer le filtre
          </button>
        </div>
      )}
    </FilterPillShell>
  );
}

export function AllFiltersPill({ children, activeCount = 0 }: { children: ReactNode; activeCount?: number }) {
  return (
    <FilterPillShell
      label="Tous les filtres"
      activeCount={activeCount}
      align="end"
      icon={<ListFilter size={13} className="text-[#64708A]" aria-hidden="true" />}
    >
      {children}
    </FilterPillShell>
  );
}
