'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Branch } from '@/types/tonde';
import { printTicketSlip } from './queue-export';
import type { QueueStateApi } from './use-queue-state';
import type { QueueUiActions } from './queue-ui-props';

export function useQueueOverlays(q: QueueStateApi, branch: Branch) {
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [guichetDrawerId, setGuichetDrawerId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [transferIds, setTransferIds] = useState<string[]>([]);
  const [transferOpen, setTransferOpen] = useState(false);
  const [incompleteIds, setIncompleteIds] = useState<string[]>([]);
  const [incompleteOpen, setIncompleteOpen] = useState(false);

  const handleOpenDrawer = useCallback((id: string) => { setPreviewId(null); setGuichetDrawerId(null); setDrawerId(id); }, []);
  const handleOpenPreview = useCallback((id: string) => { setDrawerId(null); setGuichetDrawerId(null); setPreviewId(id); }, []);
  const handleOpenTransfer = useCallback((ids: string[]) => { setTransferIds(ids); setTransferOpen(true); }, []);
  const handleOpenIncomplete = useCallback((ids: string[]) => { setIncompleteIds(ids); setIncompleteOpen(true); }, []);

  const uiActions: QueueUiActions = useMemo(() => ({
    onOpenDrawer: handleOpenDrawer,
    onOpenPreview: handleOpenPreview,
    onCall: (id, g) => { q.callTicket(id, g); },
    onStartServing: (ids) => q.startServing(ids),
    onComplete: (ids) => q.completeTickets(ids, 'DONE'),
    onMarkIncomplete: handleOpenIncomplete,
    onMarkAbsent: (ids) => q.markAbsent(ids),
    onChangePriority: (ids, p) => q.changePriority(ids, p),
    onTransfer: handleOpenTransfer,
    onPrint: (t) => printTicketSlip(t, branch.name),
  }), [
    handleOpenDrawer, handleOpenPreview, handleOpenTransfer, handleOpenIncomplete,
    q.callTicket, q.startServing, q.completeTickets, q.markAbsent, q.changePriority, branch.name,
  ]);

  return {
    drawerId, setDrawerId, previewId, setPreviewId, guichetDrawerId, setGuichetDrawerId,
    createOpen, setCreateOpen, transferIds, transferOpen, setTransferOpen,
    incompleteIds, incompleteOpen, setIncompleteOpen,
    handleOpenDrawer, handleOpenPreview, handleOpenTransfer, uiActions,
  };
}
