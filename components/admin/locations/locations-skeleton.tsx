export function LocationsPageSkeleton() {
  return (
    <div className="animate-pulse bg-white px-4 py-6 sm:px-6 lg:px-7" aria-label="Chargement des agences">
      <div className="h-8 w-40 rounded-[4px] bg-[#F1F3F7]" />
      <div className="mt-2 h-3 w-72 rounded-[4px] bg-[#F1F3F7]" />
      <div className="mt-7 grid grid-cols-1 gap-6 border-b border-[#EEF1F6] pb-6 sm:grid-cols-3">
        <div className="h-16 rounded-[4px] bg-[#F1F3F7]" />
        <div className="h-16 rounded-[4px] bg-[#F1F3F7]" />
        <div className="h-16 rounded-[4px] bg-[#F1F3F7]" />
      </div>
      <div className="mt-5 h-7 w-80 rounded-[4px] bg-[#F1F3F7]" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-11 w-full rounded-[4px] bg-[#F1F3F7]/80" />
        ))}
      </div>
    </div>
  );
}
