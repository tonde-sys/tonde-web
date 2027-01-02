function Bar({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-[4px] bg-[#F1F3F7] ${className}`} />;
}

export function AgentsPageSkeleton() {
  return (
    <div className="bg-white px-4 py-6 sm:px-6 lg:px-7" role="status" aria-label="Chargement des agents">
      <span className="sr-only">Chargement des agents…</span>
      <div className="flex items-start justify-between gap-4">
        <div>
          <Bar className="h-7 w-28" />
          <Bar className="mt-2.5 h-3.5 w-72 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Bar className="h-8 w-24" />
          <Bar className="h-8 w-36" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <Bar className="h-7 w-16" />
            <Bar className="mt-2 h-3 w-24" />
            <Bar className="mt-1.5 h-2.5 w-28" />
          </div>
        ))}
      </div>

      <div className="mt-5 flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => <Bar key={i} className="h-7 w-20" />)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Bar className="h-7 w-full sm:w-56" />
        <Bar className="h-7 w-20 rounded-full" />
        <Bar className="h-7 w-16 rounded-full" />
      </div>

      <div className="mt-4 border-t border-[#E5E8EF] pt-2">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="flex h-12 items-center gap-3 border-b border-[#EEF1F6] last:border-b-0">
            <Bar className="h-7 w-7 rounded-full" />
            <Bar className="h-3.5 w-40" />
            <Bar className="ml-auto h-3 w-20" />
            <Bar className="h-3 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
