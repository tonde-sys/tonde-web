'use client';

import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ViewTabItem {
  value: string;
  label: string;
  count?: number;
}

export function ViewTabs({
  tabs,
  value,
  onChange,
  onAddView,
}: {
  tabs: ViewTabItem[];
  value: string;
  onChange: (value: string) => void;
  onAddView?: () => void;
}) {
  return (
    <div role="tablist" aria-label="Vues de la liste" className="flex flex-wrap items-center gap-1">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              'inline-flex h-8 items-center rounded-full px-3 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35',
              active
                ? 'bg-[#0B0F17] text-white'
                : 'text-[#64708A] hover:bg-[#EEF1F6] hover:text-brand-soil',
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className={cn('ml-1.5 tabular-nums text-[11px]', active ? 'text-white/65' : 'text-[#94A3B8]')}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
      {onAddView && (
        <button
          type="button"
          onClick={onAddView}
          aria-label="Créer une vue enregistrée"
          title="Créer une vue enregistrée"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-[#EEF1F6] hover:text-brand-soil cursor-pointer"
        >
          <Plus size={14} />
        </button>
      )}
    </div>
  );
}
