import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { AnalyticsKpi } from './analytics-data';

export function AnalyticsKpiStrip({ kpis }: { kpis: AnalyticsKpi[] }) {
  return (
    <section
      aria-label="Indicateurs clés statistiques"
      className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4"
    >
      {kpis.map((k) => {
        const isUp = k.delta.startsWith('+');
        return (
        <div key={k.key} className="min-w-0">
          <p className="whitespace-nowrap text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil sm:text-[27px]">
            {k.value}
          </p>
          <p className="mt-2 text-[12px] font-medium text-[#475569]">{k.label}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold tabular-nums"
              style={{ color: k.good ? '#047857' : '#BE123C' }}
            >
              {isUp ? <ArrowUpRight size={12} aria-hidden="true" /> : <ArrowDownRight size={12} aria-hidden="true" />}
              {k.delta}
            </span>
            <span className="text-[11px] text-[#94A3B8]">{k.sub}</span>
          </div>
        </div>
        );
      })}
    </section>
  );
}
