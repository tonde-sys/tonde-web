'use client';

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnalyticsData } from './analytics-data';

const VIOLET_SHADES = ['#6C47FF', '#7D5AFF', '#8B6BFF', '#9D82FF', '#AD97FF', '#C4B5FD'];

interface HourlyTipEntry { dataKey?: string | number; value?: number | string | null }

function HourlyTip({
  active, payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<HourlyTipEntry & { payload?: { hour?: string; awt?: number } }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const get = (k: string) => Number(payload.find((p) => p.dataKey === k)?.value ?? 0);
  return (
    <div className="rounded-[4px] border border-[#E5E8EF] bg-white px-3 py-2 text-[12px] shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)]">
      <p className="text-[11px] font-medium text-[#64708A]">{item.hour}</p>
      <div className="mt-1 space-y-0.5 tabular-nums">
        <p className="text-brand-soil">Créés : <span className="font-semibold">{get('created')}</span></p>
        <p className="text-[#475569]">Servis : <span className="font-semibold">{get('served')}</span></p>
        <p className="text-[#6C47FF]">AWT moyen : <span className="font-semibold">{item.awt} min</span></p>
      </div>
    </div>
  );
}

export function AnalyticsBreakdown({ data }: { data: AnalyticsData }) {
  const maxVol = Math.max(1, ...data.services.map((s) => s.volume));
  const avgHourly = Math.round(data.hourly.reduce((s, h) => s + h.created, 0) / Math.max(1, data.hourly.length));

  return (
    <div className="space-y-8 border-t border-[#EEF1F6] pt-5">
      <div className="grid gap-x-8 gap-y-8 lg:grid-cols-3">
        <section aria-label="Répartition par service" className="min-w-0 lg:col-span-1">
          <h2 className="text-[13px] font-bold text-brand-soil">Répartition par service</h2>
          <div className="mt-4 space-y-3.5">
            {data.services.map((s, i) => (
              <div key={s.name}>
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="truncate font-medium text-brand-soil">{s.name}</span>
                  <span className="shrink-0 tabular-nums text-[#475569]">
                    <span className="font-semibold text-brand-soil">{s.volume.toLocaleString('fr-FR')}</span>
                    <span className="ml-1.5 text-[11px] text-[#94A3B8]">{s.pct} %</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F3F7]" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.round((s.volume / maxVol) * 100)}%`, backgroundColor: VIOLET_SHADES[i % VIOLET_SHADES.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Affluence par tranche horaire" className="min-w-0 lg:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[13px] font-bold text-brand-soil">Affluence par tranche horaire</h2>
            <span className="text-[11px] text-[#64708A]">Moyenne créés / heure : <span className="font-semibold tabular-nums text-brand-soil">{avgHourly}</span></span>
          </div>
          <div className="mt-3 h-[205px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.hourly} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#F1F3F7" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64708A' }} interval={0} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{ fontSize: 10, fill: '#64708A' }} />
                <Tooltip content={<HourlyTip />} cursor={{ fill: '#F8FAFC' }} />
                <ReferenceLine y={avgHourly} stroke="#64708A" strokeDasharray="4 4" />
                <Bar dataKey="created" name="Créés" fill="#6C47FF" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section aria-label="Qualité et satisfaction" className="border-t border-[#EEF1F6] pt-5">
        <h2 className="text-[13px] font-bold text-brand-soil">Qualité &amp; satisfaction</h2>
        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-12">
          <div className="shrink-0">
            <p className="text-[28px] font-semibold leading-none tabular-nums text-brand-soil">
              {data.avgSatisfaction.toFixed(1).replace('.', ',')}<span className="text-[16px] font-medium text-[#94A3B8]"> / 5</span>
            </p>
            <p className="mt-2 text-[11.5px] text-[#64708A]">sur {data.reviewCount.toLocaleString('fr-FR')} évaluations (démo)</p>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-5">
            {data.satisfaction.map((row) => (
              <div key={row.stars}>
                <div className="flex items-center justify-between text-[11.5px] tabular-nums">
                  <span className="font-medium text-brand-soil">{row.stars} ★</span>
                  <span className="text-[#64708A]">{row.pct} %</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3F7]" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${row.pct}%`, backgroundColor: row.stars >= 4 ? '#6C47FF' : '#CBD5E1' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
