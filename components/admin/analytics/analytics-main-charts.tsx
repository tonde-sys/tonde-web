'use client';

import { useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import type { AnalyticsData } from './analytics-data';

const SWITCH_ROOT =
  'h-4 w-7 shrink-0 rounded-full bg-[#E5E8EF] transition-colors data-[state=checked]:bg-[#0B0F17] outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35 cursor-pointer';
const SWITCH_THUMB =
  'block h-3 w-3 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-3.5';

interface TipEntry { dataKey?: string | number; value?: number | string | null }

function AffluenceTip({
  active, payload, label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TipEntry>;
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  const rows = [
    { key: 'created', label: 'Créés', color: '#6C47FF' },
    { key: 'served', label: 'Servis', color: '#0B0F17' },
    { key: 'prev', label: 'Période précédente', color: '#94A3B8' },
  ];
  return (
    <div className="rounded-[4px] border border-[#E5E8EF] bg-white px-3 py-2 shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)]">
      <p className="text-[11px] font-medium text-[#64708A]">{label}</p>
      <div className="mt-1.5 space-y-1">
        {rows.map((r) => {
          const val = payload.find((p) => p.dataKey === r.key)?.value;
          if (val == null) return null;
          return (
            <div key={r.key} className="flex items-center justify-between gap-5 text-[12px]">
              <span className="flex items-center gap-1.5 text-[#475569]">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
                {r.label}
              </span>
              <span className="font-semibold tabular-nums text-brand-soil">{Number(val).toLocaleString('fr-FR')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AnalyticsMainCharts({
  data, maxWaitMinutes, maxHandleMinutes,
}: {
  data: AnalyticsData;
  maxWaitMinutes: number;
  maxHandleMinutes: number;
}) {
  const [compare, setCompare] = useState(true);

  return (
    <div className="grid gap-x-8 gap-y-8 border-t border-[#EEF1F6] pt-5 lg:grid-cols-3">
      <section aria-label="Évolution de l’affluence" className="min-w-0 lg:col-span-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-[13px] font-bold text-brand-soil">Évolution de l’affluence</h2>
            <span className="text-[11px] text-[#94A3B8]">Créés vs servis (démo)</span>
          </div>
          <span className="text-[12px] text-[#64708A]">
            Total : <span className="font-semibold tabular-nums text-brand-soil">{data.totalCreated.toLocaleString('fr-FR')}</span> tickets
          </span>
        </div>

        <div className="mt-3 h-[230px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.affluence} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#F1F3F7" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={20} tick={{ fontSize: 10.5, fill: '#64708A' }} dy={6} />
              <YAxis axisLine={false} tickLine={false} width={38} allowDecimals={false} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} tick={{ fontSize: 10.5, fill: '#64708A' }} />
              <Tooltip content={<AffluenceTip />} cursor={{ stroke: '#E5E8EF' }} />
              <Line type="monotone" dataKey="created" name="Créés" stroke="#6C47FF" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
              <Line type="monotone" dataKey="served" name="Servis" stroke="#0B0F17" strokeWidth={1.8} dot={false} />
              {compare && (
                <Line type="monotone" dataKey="prev" name="Période précédente" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11.5px] text-[#64708A]">
            <Switch.Root id="analytics-compare-switch" aria-label="Comparer à la période précédente" checked={compare} onCheckedChange={setCompare} className={SWITCH_ROOT}>
              <Switch.Thumb className={SWITCH_THUMB} />
            </Switch.Root>
            <label htmlFor="analytics-compare-switch" className="cursor-pointer">Comparer à la période précédente</label>
          </div>
          <div className="flex items-center gap-3 text-[10.5px] text-[#64708A]">
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#6C47FF]" aria-hidden="true" />Créés</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#0B0F17]" aria-hidden="true" />Servis</span>
            <span className={`flex items-center gap-1.5 ${compare ? '' : 'opacity-40'}`}><span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />Préc.</span>
          </div>
        </div>
      </section>

      <section aria-label="SLA & temps d’attente" className="min-w-0 lg:col-span-1">
        <h2 className="text-[13px] font-bold text-brand-soil">SLA &amp; temps d’attente</h2>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <p className="text-[28px] font-semibold leading-none tabular-nums text-brand-soil">{data.slaScore}<span className="text-[16px] text-[#64708A]"> %</span></p>
          <span className="text-[11px] text-[#64708A]">Servis dans le SLA (≤ {maxWaitMinutes} min)</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3F7]" aria-hidden="true">
          <div className="h-full rounded-full bg-[#6C47FF]" style={{ width: `${data.slaScore}%` }} />
        </div>

        <div className="mt-4 h-[145px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.slaBuckets} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#F1F3F7" />
              <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 9.5, fill: '#64708A' }} interval={0} />
              <YAxis axisLine={false} tickLine={false} width={36} allowDecimals={false} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} tick={{ fontSize: 9.5, fill: '#64708A' }} />
              <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: 4, border: '1px solid #E5E8EF', fontSize: 11, padding: '4px 8px' }} />
              <Bar dataKey="count" name="Tickets" radius={[3, 3, 0, 0]}>
                {data.slaBuckets.map((b) => <Cell key={b.range} fill={b.over ? '#F43F5E' : '#6C47FF'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-[11px] text-[#94A3B8]">En rose : tranches dépassant le seuil SLA · AHT cible ≤ {maxHandleMinutes} min</p>
      </section>
    </div>
  );
}
