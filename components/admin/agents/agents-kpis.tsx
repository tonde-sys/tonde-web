import { computeAgentKpis } from './agents-data';

const VALUE_CLASS =
  'whitespace-nowrap text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil sm:text-[28px]';

function KpiItem({
  value, label, dot, sub, subClass = 'text-[#64708A]',
}: {
  value: string;
  label: string;
  dot?: string;
  sub: string;
  subClass?: string;
}) {
  return (
    <div className="min-w-0">
      <p className={VALUE_CLASS}>{value}</p>
      <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#64708A]">
        {dot && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: dot }} aria-hidden="true" />}
        <span>{label}</span>
      </div>
      <p className={`mt-1 text-[11px] font-medium tabular-nums ${subClass}`}>{sub}</p>
    </div>
  );
}

export function AgentsKpiStrip({
  agents, maxHandleMinutes, scopeSub,
}: {
  agents: Parameters<typeof computeAgentKpis>[0];
  maxHandleMinutes: number;
  scopeSub: string;
}) {
  const kpis = computeAgentKpis(agents, maxHandleMinutes);
  const tmtSubClass = kpis.avgTmtSeconds === 0
    ? 'text-[#64708A]'
    : kpis.meetsTarget ? 'text-[#047857]' : 'text-[#BE123C]';

  return (
    <section
      aria-label="Indicateurs clés des agents"
      className="grid grid-cols-2 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4"
    >
      <KpiItem value={String(kpis.total)} label="Agents" sub={scopeSub} />
      <KpiItem value={String(kpis.online)} label="En ligne" dot="#10B981" sub={`${kpis.offline} hors ligne`} />
      <KpiItem
        value={String(kpis.pause)}
        label="En pause"
        dot="#D97706"
        sub={`${kpis.disabled} désactivé${kpis.disabled > 1 ? 's' : ''}`}
      />
      <KpiItem
        value={kpis.tmtLabel}
        label="TMT moyen équipe"
        sub={`Objectif ≤ ${maxHandleMinutes} min`}
        subClass={tmtSubClass}
      />
    </section>
  );
}
