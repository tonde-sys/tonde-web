'use client';

import { useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import { Check, ChevronDown } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Branch } from '@/types/tonde';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/admin/ui/menu';
import { getWeeklyAffluence } from './locations-utils';
import { LocationsMap } from './locations-map';

const SWITCH_ROOT =
  'h-4 w-7 shrink-0 rounded-full bg-[#E5E8EF] transition-colors data-[state=checked]:bg-[#0B0F17] outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35 cursor-pointer';
const SWITCH_THUMB =
  'block h-3 w-3 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-3.5';

export function BranchDrawerOverviewExtras({ branch }: { branch: Branch }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [compare, setCompare] = useState(true);
  const series = getWeeklyAffluence(branch, weekOffset);
  const treated = branch.activeCounters * 28;

  const indicators = [
    { value: `${branch.avgWaitMinutes}m`, label: 'AWT moyen' },
    { value: `${branch.avgHandleMinutes}m`, label: 'TMT moyen' },
    { value: `${branch.noShowRate.toFixed(1).replace('.', ',')} %`, label: 'No-show' },
    { value: `${branch.satisfaction.toFixed(1).replace('.', ',')}/5`, label: 'Satisfaction' },
    { value: String(branch.waitingTickets), label: 'En attente' },
    { value: String(treated), label: 'Traités (estim.)' },
  ];

  return (
    <>
      <section className="border-b border-[#EEF1F6] pb-5">
        <h3 className="text-[13px] font-bold text-brand-soil">Localisation</h3>
        <LocationsMap
          branches={[branch]}
          selectedId={branch.id}
          mini
          className="mt-2.5 h-40 w-full overflow-hidden rounded-[4px] border border-[#E5E8EF] bg-[#F7F8FA]"
        />
        <p className="mt-1.5 text-[11px] text-[#64708A]">{branch.address} · {branch.city}</p>
      </section>

      <section className="border-b border-[#EEF1F6] pb-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-bold text-brand-soil">Fréquentation</h3>
          <Menu>
            <MenuTrigger asChild>
              <button type="button" className="inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[11.5px] font-medium text-[#475569] hover:bg-[#F3F4F6] hover:text-brand-soil cursor-pointer">
                {weekOffset === 0 ? 'Cette semaine' : 'Semaine précédente'}
                <ChevronDown size={11} className="text-[#94A3B8]" />
              </button>
            </MenuTrigger>
            <MenuContent align="end" className="min-w-[168px]">
              <MenuItem onSelect={() => setWeekOffset(0)}>
                <span className="flex-1">Cette semaine</span>
                {weekOffset === 0 && <Check size={12} className="text-brand-forest" />}
              </MenuItem>
              <MenuItem onSelect={() => setWeekOffset(1)}>
                <span className="flex-1">Semaine précédente</span>
                {weekOffset === 1 && <Check size={12} className="text-brand-forest" />}
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>

        <div className="mt-3 h-[140px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#F1F3F7" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64708A' }} />
              <YAxis allowDecimals={false} width={28} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64708A' }} />
              <Tooltip contentStyle={{ borderRadius: 4, border: '1px solid #E5E8EF', fontSize: 11, padding: '4px 8px' }} cursor={{ stroke: '#E5E8EF' }} />
              <Line type="monotone" dataKey="current" name="Visiteurs" stroke="#6C47FF" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
              {compare && (
                <Line type="monotone" dataKey="previous" name="Période passée" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex items-center gap-2 text-[11.5px] text-[#64708A]">
          <Switch.Root
            id="branch-compare-switch"
            aria-label="Comparer à la semaine passée"
            checked={compare}
            onCheckedChange={setCompare}
            className={SWITCH_ROOT}
          >
            <Switch.Thumb className={SWITCH_THUMB} />
          </Switch.Root>
          <label htmlFor="branch-compare-switch" className="cursor-pointer">Comparer à la semaine passée</label>
        </div>
      </section>

      <section>
        <h3 className="text-[13px] font-bold text-brand-soil">Indicateurs clés</h3>
        <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
          {indicators.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="whitespace-nowrap text-[18px] font-semibold leading-none tabular-nums text-brand-soil">{item.value}</p>
              <p className="mt-1.5 text-[11px] leading-tight text-[#64708A]">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
