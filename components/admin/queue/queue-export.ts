import { format } from 'date-fns';
import type { QueueTicket } from './queue-types';
import { getQueueWaitMs } from './queue-utils';

export function exportTicketsCsv(tickets: QueueTicket[], now: number, scopeLabel: string): void {
  const headers = ['Code', 'Visiteur', 'Service', 'Priorité', 'Statut', 'Canal', 'Guichet', 'Attente (min)', 'Arrivée'];
  const rows = tickets.map((t) => [
    t.code,
    t.clientName ?? 'Anonyme',
    t.service,
    t.priority,
    t.status,
    t.channel,
    t.guichetId ? `G-${t.guichetId.slice(-2)}` : '—',
    (getQueueWaitMs(t, now) / 60_000).toFixed(1).replace('.', ','),
    format(new Date(t.createdAt), 'HH:mm'),
  ]);
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tonde-file-${scopeLabel.replace(/\s+/g, '-').toLowerCase()}-${format(new Date(now), 'HH-mm')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printTicketSlip(ticket: QueueTicket, branchName: string): void {
  const win = window.open('', '_blank', 'width=380,height=620');
  if (!win) return;
  const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const time = format(new Date(ticket.createdAt), 'HH:mm');
  win.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${safe(ticket.code)}</title>
  <style>body{font-family:ui-monospace,monospace;text-align:center;padding:28px;color:#0B0F17}h1{font-size:40px;margin:18px 0 6px}hr{border:none;border-top:1px dashed #94A3B8;margin:18px 0}p{margin:6px 0;font-size:13px}</style></head>
  <body><p>TONDE · ${safe(branchName)}</p><hr><p>TICKET</p><h1>${safe(ticket.code)}</h1><p>${safe(ticket.service)}</p>
  <p>Priorité : ${safe(ticket.priority.toUpperCase())}</p><hr><p>Émis à ${time}</p><p>Conservez ce ticket et surveillez l’écran d’appel.</p></body></html>`);
  win.document.close();
  win.focus();
  win.print();
}
