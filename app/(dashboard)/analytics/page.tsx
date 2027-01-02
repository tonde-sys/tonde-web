'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { MODULE_REGISTRY } from '@/lib/modules';
import { useTondeStore } from '@/store/tonde-store';
import { AdminButton } from '@/components/admin/ui/admin-button';
import { AnalyticsHeader } from '@/components/admin/analytics/analytics-header';
import { AnalyticsKpiStrip } from '@/components/admin/analytics/analytics-kpis';
import { AnalyticsMainCharts } from '@/components/admin/analytics/analytics-main-charts';
import { AnalyticsTable } from '@/components/admin/analytics/analytics-table';
import { AnalyticsBreakdown } from '@/components/admin/analytics/analytics-breakdown';
import { AnalyticsPageSkeleton } from '@/components/admin/analytics/analytics-skeleton';
import {
  buildAnalyticsData, exportAnalyticsCsv, PERIOD_LABELS, type AnalyticsPeriod,
} from '@/components/admin/analytics/analytics-data';

function AnalyticsPageContent() {
  const router = useRouter();
  const { branches, activeBranch, role, sla, enabledModules } = useTondeStore();
  const [period, setPeriod] = useState<AnalyticsPeriod>('7d');
  const [branchIds, setBranchIds] = useState<string[]>([]);

  const lockAgency = role === 'ADMIN_AGENCE';
  const data = useMemo(
    () => buildAnalyticsData(period, branchIds, branches, sla, lockAgency ? activeBranch.id : undefined),
    [period, branchIds, branches, sla, lockAgency, activeBranch.id],
  );

  const moduleAllowed = enabledModules.includes('analytics') && MODULE_REGISTRY.analytics.roles.includes(role);

  if (!moduleAllowed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white p-6">
        <div className="w-full max-w-md rounded-[4px] border border-[#E5E8EF] bg-white p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#64708A]">
            <ShieldAlert size={20} />
          </span>
          <h1 className="mt-4 text-[18px] font-semibold text-brand-soil">Accès restreint</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-[#64708A]">
            {!enabledModules.includes('analytics')
              ? 'Le module Statistiques est désactivé pour cette institution.'
              : 'Votre rôle actuel ne donne pas accès aux statistiques analytiques.'}
          </p>
          <AdminButton variant="primary" className="mt-5" onClick={() => router.push('/dashboard')}>Ouvrir Aperçu</AdminButton>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white px-4 py-6 sm:px-6 lg:px-7">
      <AnalyticsHeader
        period={period}
        onPeriodChange={setPeriod}
        branches={branches}
        selectedBranchIds={branchIds}
        onBranchIdsChange={setBranchIds}
        lockAgency={lockAgency}
        branchCode={activeBranch.code}
        branchName={activeBranch.name}
        onExport={() => {
          exportAnalyticsCsv(data, PERIOD_LABELS[period]);
          toast.success(`Export CSV généré (${PERIOD_LABELS[period]}) — agrégats affichés`);
        }}
      />
      <div className="mt-6"><AnalyticsKpiStrip kpis={data.kpis} /></div>
      <div className="mt-6">
        <AnalyticsMainCharts data={data} maxWaitMinutes={sla.maxWaitMinutes} maxHandleMinutes={sla.maxHandleMinutes} />
      </div>
      <div className="mt-6">
        <AnalyticsTable rows={data.agencyRows} maxWaitMinutes={sla.maxWaitMinutes} maxNoShowPercent={sla.maxNoShowPercent} />
      </div>
      <div className="mt-6"><AnalyticsBreakdown data={data} /></div>
    </div>
  );
}

export default function AnalyticsPage() {
  return <Suspense fallback={<AnalyticsPageSkeleton />}><AnalyticsPageContent /></Suspense>;
}
