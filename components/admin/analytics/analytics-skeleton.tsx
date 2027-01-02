export function AnalyticsPageSkeleton() {
  return (
    <div className="animate-pulse bg-white px-4 py-6 sm:px-6 lg:px-7" aria-label="Chargement des statistiques">
      <div className="h-8 w-44 rounded-[4px] bg-[#F1F3F7]" />
      <div className="mt-2 h-3 w-72 rounded-[4px] bg-[#F1F3F7]" />
      <div className="mt-7 grid grid-cols-2 gap-6 border-b border-[#EEF1F6] pb-6 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-16 rounded-[4px] bg-[#F1F3F7]" />)}
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="h-60 rounded-[4px] bg-[#F1F3F7] lg:col-span-2" />
        <div className="h-60 rounded-[4px] bg-[#F1F3F7]" />
      </div>
    </div>
  );
}
