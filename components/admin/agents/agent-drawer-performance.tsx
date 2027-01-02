'use client';

import { useMemo, useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import { Check, ChevronDown } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '@/lib/utils';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/admin/ui/menu';
import { formatAgentTmt } from './agents-utils';
import { getAgentHourlySeries } from './agents-data';
import type { AgentRecord } from './agents-types';

const SWITCH_ROOT =
  'h-4 w-7 shrink-0 rounded-full bg-[#E5E8EF] transition-colors data-[state=checked]:bg-[#0B0F17] outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35 cursor-pointer';
const SWITCH_THUMB =
  'block h-3 w-3 translate-x-0.5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-3.5';

export function AgentDrawerPerformance({ agent }: { agent: AgentRecord }) {
  const [period, setPeriod] = useState<'today' | 'week'>('today');
  const [compare, setCompare] = useState(true);
  const series = useMemo(() => getAgentHourlySeries(agent, period), [agent, period]);
  const ticketsValue = period === 'today' ? agent.ticketsToday : Math.round(agent.ticketsToday * 1.18);

  return (
    <section>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-brand-soil">Performance</h3>
        <Menu>
          <MenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[11.5px] font-medium text-[#475569] transition-colors hover:bg-[#F3F4F6] hover:text-brand-soil cursor-pointer"
            >
              {period === 'today' ? 'Aujourd’hui' : 'Moyenne semaine'}
              <ChevronDown size={11} className="text-[#94A3B8]" />
            </button>
          </MenuTrigger>
          <MenuContent align="end" className="min-w-[168px]">
            <MenuItem onSelect={() => setPeriod('today')}>
              <span className="flex-1">Aujourd’hui</span>
              {period === 'today' && <Check size={12} className="text-brand-forest" />}
            </MenuItem>
            <MenuItem onSelect={() => setPeriod('week')}>
              <span className="flex-1">Moyenne semaine</span>
              {period === 'week' && <Check size={12} className="text-brand-forest" />}
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-3">
        {[
          { value: String(ticketsValue), label: 'Tickets traités' },
          { value: formatAgentTmt(agent.tmtSeconds), label: 'TMT individuel' },
          { value: agent.satisfaction > 0 ? `${agent.satisfaction.toFixed(1).replace('.', ',')}/5` : '—', label: 'Satisfaction' },
        ].map((item) => (
          <div key={item.label} className="min-w-0">
            <p className="whitespace-nowrap text-[18px] font-semibold leading-none tabular-nums text-brand-soil">{item.value}</p>
            <p className="mt-1.5 text-[11px] leading-tight text-[#64708A]">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <p className="text-[11.5px] font-medium text-[#475569]">Tickets traités par heure</p>
        <div className="mt-2 h-[140px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#F1F3F7" />
              <XAxis dataKey="h" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64708A' }} />
              <YAxis allowDecimals={false} width={26} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64708A' }} />
              <Tooltip
                contentStyle={{ borderRadius: 4, border: '1px solid #E5E8EF', fontSize: 11, padding: '4px 8px' }}
                cursor={{ stroke: '#E5E8EF' }}
              />
              <Line type="monotone" dataKey="count" name="Tickets" stroke="#6C47FF" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
              {compare && (
                <Line
                  type="monotone" dataKey="prev" name={period === 'today' ? 'Hier' : 'Référence'}
                  stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" dot={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11.5px] text-[#64708A]">
            <Switch.Root id="agent-compare-switch" aria-label="Comparer à la période précédente" checked={compare} onCheckedChange={setCompare} className={SWITCH_ROOT}>
              <Switch.Thumb className={SWITCH_THUMB} />
            </Switch.Root>
            <label htmlFor="agent-compare-switch" className="cursor-pointer">
              {period === 'today' ? 'Comparer à hier' : 'Comparer à la référence'}
            </label>
          </div>
          <div className="flex items-center gap-3 text-[10.5px] text-[#64708A]">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6C47FF]" aria-hidden="true" /> Courant
            </span>
            <span className={cn('flex items-center gap-1.5', !compare && 'opacity-40')}>
              <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" /> {period === 'today' ? 'Hier' : 'Réf.'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
