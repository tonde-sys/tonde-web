export function DashboardPageSkeleton() {
  return (
    <div className="animate-pulse bg-white px-4 py-6 sm:px-6 lg:px-7" aria-busy="true" aria-label="Chargement de l’aperçu">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2.5">
          <div className="h-7 w-36 rounded-[4px] bg-[#E5E8EF]" />
          <div className="h-3.5 w-72 max-w-full rounded-[3px] bg-[#EEF1F6]" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-24 rounded-[4px] bg-[#EEF1F6]" />
          <div className="h-8 w-28 rounded-[4px] bg-[#E5E8EF]" />
        </div>
      </div>

      <div className="mt-6 flex items-start gap-6">
        <div className="min-w-0 flex-1 space-y-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 border-b border-[#EEF1F6] pb-5 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-2.5">
                <div className="h-7 w-20 rounded-[3px] bg-[#EEF1F6]" />
                <div className="h-3 w-28 rounded-[3px] bg-[#F1F3F7]" />
                <div className="h-2.5 w-20 rounded-[3px] bg-[#F1F3F7]" />
              </div>
            ))}
          </div>

          <div className="space-y-4 border-t border-[#EEF1F6] pt-5">
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 rounded-[3px] bg-[#EEF1F6]" />
              <div className="h-7 w-44 rounded-[4px] bg-[#F1F3F7]" />
            </div>
            <div className="h-6 w-20 rounded-[3px] bg-[#EEF1F6]" />
            <div className="h-[220px] w-full rounded-[4px] bg-[#F8FAFC]" />
          </div>

          <div className="grid gap-6 border-t border-[#EEF1F6] pt-5 lg:grid-cols-2">
            {Array.from({ length: 2 }, (_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-32 rounded-[3px] bg-[#EEF1F6]" />
                {Array.from({ length: 5 }, (_, j) => (
                  <div key={j} className="h-10 border-b border-[#EEF1F6]" />
                ))}
              </div>
            ))}
          </div>

          <div className="space-y-0 border-t border-[#EEF1F6] pt-5">
            <div className="mb-3 h-4 w-28 rounded-[3px] bg-[#EEF1F6]" />
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex h-11 items-center justify-between border-b border-[#EEF1F6] last:border-b-0">
                <div className="h-3 w-12 rounded-[3px] bg-[#EEF1F6]" />
                <div className="h-3 w-32 rounded-[3px] bg-[#F1F3F7]" />
                <div className="h-3 w-16 rounded-[3px] bg-[#F1F3F7]" />
                <div className="h-3 w-14 rounded-[3px] bg-[#EEF1F6]" />
              </div>
            ))}
          </div>
        </div>

        <div className="hidden w-[300px] shrink-0 border-l border-[#EEF1F6] pl-5 min-[1400px]:block">
          <div className="mx-auto h-32 w-32 rounded-full bg-[#F1F3F7]" />
          <div className="mt-5 h-3 w-full rounded-[3px] bg-[#EEF1F6]" />
          <div className="mt-3 h-3 w-4/5 rounded-[3px] bg-[#EEF1F6]" />
          <div className="mt-3 h-3 w-3/5 rounded-[3px] bg-[#EEF1F6]" />
        </div>
      </div>
    </div>
  );
}
