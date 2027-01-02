import type { Branch } from '@/types/tonde';

const VALUE_CLASS =
  'whitespace-nowrap text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil sm:text-[28px]';

function KpiItem({ value, label, dot, sub }: { value: string; label: string; dot?: string; sub: string }) {
  return (
    <div className="min-w-0">
      <p className={VALUE_CLASS}>{value}</p>
      <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#64708A]">
        {dot && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: dot }} aria-hidden="true" />}
        <span>{label}</span>
      </div>
      <p className="mt-1 text-[11px] font-medium tabular-nums text-[#64708A]">{sub}</p>
    </div>
  );
}

export function LocationsKpiStrip({ branches, scopeSub }: { branches: Branch[]; scopeSub: string }) {
  const activeCount = branches.filter((b) => b.status === 'active').length;
  const totalCounters = branches.reduce((sum, b) => sum + b.countersCount, 0);
  const activeCounters = branches.reduce((sum, b) => sum + b.activeCounters, 0);
  const avgWait = branches.length
    ? Math.round(branches.reduce((sum, b) => sum + b.avgWaitMinutes, 0) / branches.length)
    : 0;

  return (
    <section
      aria-label="Indicateurs du réseau d’agences"
      className="grid grid-cols-1 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 sm:grid-cols-3"
    >
      <KpiItem value={String(branches.length)} label="Agences" dot="#10B981" sub={`Total établissements · ${activeCount} active${activeCount > 1 ? 's' : ''}`} />
      <KpiItem value={String(totalCounters)} label="Guichets déployés" sub={`${activeCounters} actifs actuellement · ${scopeSub}`} />
      <KpiItem value={`${avgWait}m`} label="Attente moyenne réseau" sub="Tous établissements confondus (démo)" />
    </section>
  );
}
