'use client';

import type { SlaThresholds } from '@/types/tonde';
import type { QueuePermissions } from './queue-types';
import type { QueueStateApi } from './use-queue-state';
import { TicketDrawer } from './ticket-drawer';
import { TicketQuickPreview } from './ticket-quick-preview';
import { GuichetDrawer } from './guichet-drawer';
import { TransferDialog } from './transfer-dialog';
import { CreateTicketDialog } from './create-ticket-dialog';
import { IncompleteDialog } from './incomplete-dialog';
import type { useQueueOverlays } from './use-queue-overlays';

type OverlaysState = ReturnType<typeof useQueueOverlays>;

export function QueueOverlays({
  o, q, permissions, sla, now, branchLabel, branchCode,
}: {
  o: OverlaysState;
  q: QueueStateApi;
  permissions: QueuePermissions;
  sla: SlaThresholds;
  now: number;
  branchLabel: string;
  branchCode: string;
}) {
  return (
    <>
      <TicketDrawer
        ticket={q.tickets.find((t) => t.id === o.drawerId) ?? null}
        onClose={() => o.setDrawerId(null)}
        guichets={q.guichets}
        allTickets={q.tickets}
        branchLabel={branchLabel}
        branchCode={branchCode}
        sla={sla}
        now={now}
        permissions={permissions}
        actions={o.uiActions}
      />
      <TicketQuickPreview
        ticket={o.drawerId ? null : q.tickets.find((t) => t.id === o.previewId) ?? null}
        onClose={() => o.setPreviewId(null)}
        guichets={q.guichets}
        allTickets={q.tickets}
        branchCode={branchCode}
        now={now}
        permissions={permissions}
        actions={o.uiActions}
      />
      <GuichetDrawer
        guichet={q.guichets.find((g) => g.id === o.guichetDrawerId) ?? null}
        onClose={() => o.setGuichetDrawerId(null)}
        tickets={q.tickets}
        now={now}
        maxHandleMinutes={sla.maxHandleMinutes}
        maxWaitMinutes={sla.maxWaitMinutes}
        permissions={permissions}
        onCallNext={q.callNextForGuichet}
        onSetGuichetState={q.setGuichetState}
        onReassign={q.reassignGuichetAgent}
        onOpenTicket={o.handleOpenDrawer}
        onPreviewTicket={o.handleOpenPreview}
      />
      <TransferDialog
        open={o.transferOpen}
        onOpenChange={o.setTransferOpen}
        ticketIds={o.transferIds}
        tickets={q.tickets}
        services={q.services}
        guichets={q.guichets}
        onConfirm={(service, guichetId) => q.transferTickets(o.transferIds, service, guichetId)}
      />
      <CreateTicketDialog
        open={o.createOpen}
        onOpenChange={o.setCreateOpen}
        services={q.services}
        guichets={q.guichets}
        onCreate={(input) => q.createTicket(input)}
      />
      <IncompleteDialog
        open={o.incompleteOpen}
        onOpenChange={o.setIncompleteOpen}
        count={o.incompleteIds.length}
        onConfirm={(note) => q.completeTickets(o.incompleteIds, 'INCOMPLETE', note)}
      />
    </>
  );
}
