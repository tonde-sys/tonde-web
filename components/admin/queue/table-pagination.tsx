'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export function TablePagination({
  total, pageSize, currentPage, start, onPageChange, onPageSizeChange,
}: {
  total: number;
  pageSize: number;
  currentPage: number;
  start: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1F6] px-1 py-2.5 text-[12px] text-[#64708A]">
      <span>
        {total > 0 ? (
          <>Affichage de <span className="font-medium tabular-nums text-brand-soil">{start + 1}–{Math.min(start + pageSize, total)}</span> sur <span className="font-medium tabular-nums text-brand-soil">{total}</span> tickets</>
        ) : '0 ticket'}
      </span>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-1.5">
          <span className="hidden sm:inline">Lignes</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Nombre de lignes par page"
            className="h-7 rounded-[3px] border border-[#E5E8EF] bg-white px-1.5 text-[12px] text-brand-soil outline-none focus:border-brand-forest"
          >
            {[15, 30, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            aria-label="Page précédente"
            className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#E5E8EF] text-brand-soil hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="px-2 tabular-nums">{currentPage} / {totalPages}</span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            aria-label="Page suivante"
            className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#E5E8EF] text-brand-soil hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
