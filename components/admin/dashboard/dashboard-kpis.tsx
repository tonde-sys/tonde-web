import { formatDurationFr } from '../queue/queue-utils';
import { sparklinePoints, type DashboardKpis } from './dashboard-metrics';

function Sparkline({ values, stroke = '#6C47FF' }: { values: number[]; stroke?: string }) {
  return (
    <svg viewBox="0 0 64 24" className="hidden h-6 w-16 shrink-0 overflow-visible min-[460px]:block" aria-hidden="true">
      <polyline
        points={sparklinePoints(values)}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const VALUE_CLASS =
  'whitespace-nowrap text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil sm:text-[28px]';

export function DashboardKpiStrip({
  kpis, maxWaitMinutes, maxHandleMinutes,
}: {
  kpis: DashboardKpis;
  maxWaitMinutes: number;
  maxHandleMinutes: number;
}) {
  const slaWaitMs = maxWaitMinutes * 60_000;
  const slaHandleMs = maxHandleMinutes * 60_000;
  const waitOk = kpis.avgWaitMs <= slaWaitMs;
  const handleOk = kpis.avgTmtMs <= slaHandleMs;

  return (
    <section
      aria-label="Indicateurs clés de la session"
      className="grid grid-cols-2 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className={VALUE_CLASS}>{kpis.doneCount}</p>
          <Sparkline values={[6, 8, 7, 11, 10, 14, Math.max(1, kpis.doneCount)]} />
        </div>
        <p className="mt-2 text-[12px] text-[#64708A]">Tickets servis</p>
        <p className="mt-1 text-[11px] font-medium tabular-nums text-[#047857]">
          {kpis.doneShare} % des {kpis.totalCount} tickets de la session
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className={VALUE_CLASS}>{formatDurationFr(kpis.avgWaitMs)}</p>
          <Sparkline values={[42, 38, 45, 40, 36, 33, kpis.avgWaitMs / 60_000]} />
        </div>
        <p className="mt-2 text-[12px] text-[#64708A]">Temps d’attente (AWT)</p>
        <p className="mt-1 text-[11px] tabular-nums">
          <span className="text-[#64708A]">Seuil {maxWaitMinutes} min · </span>
          <span className={waitOk ? 'font-medium text-[#047857]' : 'font-medium text-[#BE123C]'}>
            {waitOk ? 'Objectif tenu' : 'Au-dessus du seuil'}
          </span>
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className={VALUE_CLASS}>{formatDurationFr(kpis.avgTmtMs)}</p>
          <Sparkline values={[9.4, 8.8, 8.9, 8.1, 7.6, 7.4, kpis.avgTmtMs / 60_000]} stroke="#0B0F17" />
        </div>
        <p className="mt-2 text-[12px] text-[#64708A]">Temps de service (AHT)</p>
        <p className="mt-1 text-[11px] tabular-nums">
          <span className="text-[#64708A]">Objectif ≤ {maxHandleMinutes} min · </span>
          <span className={handleOk ? 'font-medium text-[#047857]' : 'font-medium text-[#BE123C]'}>
            {handleOk ? 'Conforme' : 'Dépassé'}
          </span>
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className={VALUE_CLASS}>
            {kpis.onlineCount}
            <span className="text-[#94A3B8]"> / {kpis.guichetTotal}</span>
          </p>
          <Sparkline values={[4, 5, 5, 6, 6, 5, kpis.onlineCount]} stroke="#0B0F17" />
        </div>
        <p className="mt-2 text-[12px] text-[#64708A]">Guichets actifs</p>
        <p className="mt-1 text-[11px] font-medium tabular-nums text-[#64708A]">
          {kpis.pauseCount} en pause · {kpis.closedCount} fermé{kpis.closedCount > 1 ? 's' : ''}
        </p>
      </div>
    </section>
  );
}
