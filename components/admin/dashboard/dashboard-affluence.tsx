'use client';

import { useMemo, useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import {
  Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { cn } from '@/lib/utils';
import { PERIOD_META, getAffluenceSeries, type DashboardPeriod } from './dashboard-metrics';

interface TooltipEntry {
  dataKey?: string | number;
  value?: number | string | null;
}

function AffluenceTooltip({
  active, payload, label, currentName, previousName,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  label?: string | number;
  currentName: string;
  previousName: string;
}) {
  if (!active || !payload?.length) return null;
  const current = payload.find((p) => p.dataKey === 'current')?.value;
  const previous = payload.find((p) => p.dataKey === 'previous')?.value;

  return (
    <div className="rounded-[4px] border border-[#E5E8EF] bg-white px-3 py-2 shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)]">
      <p className="text-[11px] text-[#64708A]">{label}</p>
      <div className="mt-1.5 space-y-1">
        <div className="flex items-center justify-between gap-4 text-[12px]">
          <span className="flex items-center gap-1.5 text-[#475569]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6C47FF]" aria-hidden="true" />
            {currentName}
          </span>
          <span className="ml-3 font-semibold tabular-nums text-brand-soil">{Number(current ?? 0)}</span>
        </div>
        {previous != null && (
          <div className="flex items-center justify-between gap-4 text-[12px]">
            <span className="flex items-center gap-1.5 text-[#475569]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
              {previousName}
            </span>
            <span className="ml-3 font-semibold tabular-nums text-brand-soil">{Number(previous)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function DashboardAffluence() {
  const [period, setPeriod] = useState<DashboardPeriod>('jour');
  const [compare, setCompare] = useState(true);
  const meta = PERIOD_META[period];
  const { points, total, peakLabel } = useMemo(() => getAffluenceSeries(period), [period]);

  return (
    <section aria-label="Affluence" className="border-t border-[#EEF1F6] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-[13px] font-bold text-brand-soil">Affluence</h2>
          <span className="text-[11px] text-[#94A3B8]">Profil de référence (démo)</span>
        </div>
        <div role="tablist" aria-label="Période d’affluence" className="flex items-center gap-1">
          {(['jour', 'semaine', 'mois'] as const).map((p) => {
            const active = period === p;
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(p)}
                className={cn(
                  'h-7 cursor-pointer rounded-[4px] px-2.5 text-[12px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/25',
                  active ? 'bg-[#F1F3F7] font-semibold text-brand-soil' : 'font-medium text-[#64708A] hover:text-brand-soil',
                )}
              >
                {PERIOD_META[p].tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span data-testid="affluence-total" className="text-[26px] font-semibold leading-none tabular-nums text-brand-soil">{total}</span>
          <span className="text-[12px] text-[#64708A]">{meta.unit}</span>
        </div>
        <span className="text-[11px] text-[#94A3B8]">Pic : {peakLabel}</span>
      </div>

      <div className="mt-3 h-[220px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="affluenceAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6C47FF" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#6C47FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#F1F3F7" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              minTickGap={24}
              tick={{ fontSize: 11, fill: '#64708A' }}
              dy={6}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={30}
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#64708A' }}
            />
            <Tooltip
              content={<AffluenceTooltip currentName={meta.legendCurrent} previousName={meta.legendPrevious} />}
              cursor={{ stroke: '#CBD5E1', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="current"
              stroke="#6C47FF"
              strokeWidth={2}
              fill="url(#affluenceAreaFill)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
            />
            {compare && (
              <Line
                type="monotone"
                dataKey="previous"
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
                activeDot={{ r: 3, strokeWidth: 1.5, stroke: '#fff' }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Switch.Root
            id="affluence-compare-switch"
            checked={compare}
            onCheckedChange={setCompare}
            aria-label={meta.compareLabel}
            className="relative h-4 w-7 shrink-0 cursor-pointer rounded-full bg-[#E5E8EF] outline-none transition-colors data-[state=checked]:bg-[#0B0F17] focus-visible:ring-2 focus-visible:ring-brand-forest/30"
          >
            <Switch.Thumb className="block h-3 w-3 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-3.5" />
          </Switch.Root>
          <label htmlFor="affluence-compare-switch" className="cursor-pointer text-[11.5px] text-[#64708A]">
            {meta.compareLabel}
          </label>
        </div>
        <div className="flex items-center gap-4">
          {compare && (
            <span className="flex items-center gap-1.5 text-[11px] text-[#64708A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
              {meta.legendPrevious}
            </span>
          )}
          <span className="flex items-center gap-1.5 text-[11px] text-[#64708A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6C47FF]" aria-hidden="true" />
            {meta.legendCurrent}
          </span>
        </div>
      </div>
    </section>
  );
}
