export function QueuePageSkeleton() {
  return (
    <div className="animate-pulse px-4 py-6 sm:px-6 lg:px-7" aria-busy="true" aria-label="Chargement de la file d’attente">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2.5">
          <div className="h-7 w-52 rounded-md bg-[#E5E8EF]" />
          <div className="h-3.5 w-40 rounded-md bg-[#EEF1F6]" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded-lg bg-[#EEF1F6]" />
          <div className="h-9 w-36 rounded-lg bg-[#E5E8EF]" />
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <div className="h-8 w-72 rounded-full bg-[#EEF1F6]" />
          <div className="h-8 w-48 rounded-lg bg-[#EEF1F6]" />
          <div className="h-8 w-24 rounded-full bg-[#EEF1F6]" />
          <div className="h-8 w-24 rounded-full bg-[#EEF1F6]" />
        </div>
        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-[#E5E8EF] bg-white">
            <div className="h-10 border-b border-[#EEF1F6] bg-[#FAFBFC]" />
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="flex h-12 items-center gap-4 border-b border-[#EEF1F6] px-4 last:border-b-0">
                <div className="h-4 w-4 rounded bg-[#EEF1F6]" />
                <div className="h-3.5 w-14 rounded bg-[#EEF1F6]" />
                <div className="h-6 w-6 rounded-full bg-[#EEF1F6]" />
                <div className="h-3.5 w-28 rounded bg-[#EEF1F6]" />
                <div className="h-5 w-16 rounded-full bg-[#EEF1F6]" />
                <div className="ml-auto h-3.5 w-12 rounded bg-[#EEF1F6]" />
              </div>
            ))}
          </div>
          <div className="hidden w-[300px] shrink-0 rounded-xl border border-[#E5E8EF] bg-white p-5 min-[1400px]:block">
            <div className="mx-auto h-32 w-32 rounded-full bg-[#F1F3F7]" />
            <div className="mt-5 h-3.5 w-full rounded bg-[#EEF1F6]" />
            <div className="mt-3 h-3.5 w-4/5 rounded bg-[#EEF1F6]" />
            <div className="mt-3 h-3.5 w-3/5 rounded bg-[#EEF1F6]" />
          </div>
        </div>
      </div>
    </div>
  );
}
