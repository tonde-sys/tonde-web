export interface TicketIndexEntry {
  code: string;
  service: string;
  client: string | null;
  status: string;
}

const STORAGE_KEY = 'tonde:admin-ticket-index';

export function saveQueueTicketIndex(entries: TicketIndexEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, 200)));
  } catch {
    // Stockage indisponible (mode privé) : la recherche globale reste sur pages et agences.
  }
}

export function readQueueTicketIndex(): TicketIndexEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TicketIndexEntry =>
        typeof item === 'object' && item !== null && typeof (item as TicketIndexEntry).code === 'string',
    );
  } catch {
    return [];
  }
}
