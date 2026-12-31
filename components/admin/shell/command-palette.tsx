'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import { ArrowUpRight, Building2, CornerDownLeft, FilePlus2, Megaphone, Search, Ticket, Tv } from 'lucide-react';
import { useTondeStore } from '@/store/tonde-store';
import { MODULE_REGISTRY } from '@/lib/modules';
import { readQueueTicketIndex, type TicketIndexEntry } from '@/lib/admin-ticket-index';
import { cn } from '@/lib/utils';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { ALL_NAV_ITEMS } from './nav-config';
import { TICKET_STATUS_LABELS } from '@/components/admin/ui/admin-badge';
import type { TicketStatus } from '@/types/tonde';

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { branches, setActiveBranchId, enabledModules, role, activeBranchId } = useTondeStore();
  const [query, setQuery] = useState('');
  const [tickets, setTickets] = useState<TicketIndexEntry[]>([]);

  useEffect(() => {
    if (!open) {
      setQuery('');
    } else {
      setTickets(readQueueTicketIndex());
    }
  }, [open]);

  const canOpenQueue = enabledModules.includes('queue') && MODULE_REGISTRY.queue.roles.includes(role);

  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  const visiblePages = ALL_NAV_ITEMS.filter(
    (item, idx, arr) =>
      arr.findIndex((other) => other.to === item.to) === idx &&
      enabledModules.includes(item.module) &&
      MODULE_REGISTRY[item.module].roles.includes(role),
  );

  const quickActions = [
    { id: 'qa-new-ticket', label: 'Créer un ticket manuel', hint: 'Files d’attente', icon: FilePlus2, run: () => run(() => router.push('/queue?new=1')) },
    { id: 'qa-tv', label: 'Ouvrir l’écran salle (TV)', hint: 'Nouvel onglet', icon: Tv, run: () => run(() => window.open('/tv', '_blank', 'noopener')) },
    { id: 'qa-broadcast', label: 'Envoyer un message à la salle', hint: 'Annonce', icon: Megaphone, run: () => run(() => router.push('/broadcast')) },
  ];

  const itemClass =
    'flex cursor-pointer items-center gap-3 rounded-[4px] px-2.5 py-1.5 text-[12.5px] text-brand-soil select-none data-[selected=true]:bg-[#F1F3F7] [&_svg]:text-[#64708A]';

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0B0F17]/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-150" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed top-[14vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-[540px] -translate-x-1/2 overflow-hidden rounded-[6px] border border-[#E5E8EF] bg-white shadow-[0_24px_64px_-16px_rgba(10,14,26,0.25)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-150"
        >
          <DialogPrimitive.Title className="sr-only">Recherche et commandes TONDE</DialogPrimitive.Title>
          <Command label="Recherche globale TONDE" loop shouldFilter>
            <div className="flex h-12 items-center gap-3 border-b border-[#EEF1F6] px-4">
              <Search size={16} className="shrink-0 text-[#94A3B8]" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Rechercher une page, une agence, une action…"
                className="h-full flex-1 bg-transparent text-[14px] text-brand-soil outline-none placeholder:text-[#94A3B8]"
              />
              <kbd className="rounded-[3px] border border-[#E5E8EF] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">ESC</kbd>
            </div>
            <Command.List className={cn('max-h-[360px] overflow-y-auto p-2', SCROLLBAR_LIGHT)}>
              <Command.Empty className="py-8 text-center text-[13px] text-[#64708A]">
                Aucun résultat pour « {query} »
              </Command.Empty>

              <Command.Group heading="Actions rapides" className="mb-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#94A3B8]">
                {quickActions.map((action) => (
                  <Command.Item key={action.id} value={`${action.label} ${action.hint}`} onSelect={action.run} className={itemClass}>
                    <action.icon size={15} />
                    <span className="flex-1 font-medium">{action.label}</span>
                    <span className="text-[11px] text-[#94A3B8]">{action.hint}</span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group heading="Navigation" className="mb-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#94A3B8]">
                {visiblePages.map((item) => (
                  <Command.Item key={item.to} value={`${item.labels.FR} ${item.to}`} onSelect={() => run(() => router.push(item.to))} className={itemClass}>
                    <item.icon size={15} />
                    <span className="flex-1 font-medium">{item.labels.FR}</span>
                    <CornerDownLeft size={12} className="opacity-40" />
                  </Command.Item>
                ))}
              </Command.Group>

              {canOpenQueue && tickets.length > 0 && (
                <Command.Group heading="Tickets (file courante)" className="mb-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#94A3B8]">
                  {tickets.slice(0, 40).map((t) => (
                    <Command.Item
                      key={t.code}
                      value={`Ticket ${t.code} ${t.service} ${t.client ?? 'anonyme'}`}
                      onSelect={() => run(() => router.push(`/queue?search=${encodeURIComponent(t.code)}`))}
                      className={itemClass}
                    >
                      <Ticket size={15} />
                      <span className="font-mono text-[12px] font-semibold">{t.code}</span>
                      <span className="min-w-0 flex-1 truncate text-[12px] text-[#64708A]">
                        {t.client ?? 'Anonyme'} · {t.service}
                      </span>
                      <span className="text-[10px] text-[#94A3B8]">
                        {TICKET_STATUS_LABELS[t.status as TicketStatus] ?? t.status}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group heading="Changer d’agence active" className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#94A3B8]">
                {branches.map((b) => (
                  <Command.Item
                    key={b.id}
                    value={`Agence ${b.name} ${b.city} ${b.code}`}
                    onSelect={() => run(() => setActiveBranchId(b.id))}
                    className={itemClass}
                  >
                    <Building2 size={15} />
                    <span className="flex-1 truncate font-medium">{b.name}</span>
                    {b.id === activeBranchId && <span className="text-[10px] font-medium text-brand-forest">Active</span>}
                    <span className="font-mono text-[11px] text-[#94A3B8]">{b.code}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
            <div className="flex items-center justify-between border-t border-[#EEF1F6] bg-[#FAFBFC] px-4 py-2 text-[11px] text-[#94A3B8]">
              <span className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Ticket size={11} /> {tickets.length > 0 ? `${tickets.length} tickets indexés` : 'Visitez /queue pour indexer les tickets'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                Naviguer avec ↑ ↓ · Ouvrir <ArrowUpRight size={11} />
              </span>
            </div>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
