'use client';

import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Bell, Building2, Check, ChevronsUpDown } from 'lucide-react';
import { useTondeStore } from '@/store/tonde-store';
import type { Language } from '@/types/tonde';
import { cn } from '@/lib/utils';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from '@/components/admin/ui/menu';
import { POPOVER_CONTENT_CLASS } from '@/components/admin/ui/filter-pill';

const INITIAL_NOTIFICATIONS = [
  { id: 1, level: 'critical', msg: 'Guichet G-04 fermé — file Virements à réaffecter', time: 'il y a 3 min' },
  { id: 2, level: 'critical', msg: 'File « Retrait caisse » : attente supérieure au seuil SLA', time: 'il y a 7 min' },
  { id: 3, level: 'warning', msg: 'Temps moyen de traitement au-dessus du seuil (10 min)', time: 'il y a 11 min' },
  { id: 4, level: 'info', msg: '3 tickets VIP en attente d’un guichet libre', time: 'il y a 18 min' },
];

const DOT_TONE: Record<string, string> = { critical: '#F43F5E', warning: '#D97706', info: '#0284C7' };

export function AgencySelectorDark({ collapsed = false }: { collapsed?: boolean }) {
  const { branches, activeBranch, setActiveBranchId } = useTondeStore();

  return (
    <Menu>
      <MenuTrigger asChild>
        <button
          type="button"
          title={collapsed ? `${activeBranch.name} (${activeBranch.code})` : undefined}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-[4px] border border-white/[0.08] bg-white/[0.04] text-left transition-colors hover:bg-white/[0.07] outline-none focus-visible:ring-2 focus-visible:ring-brand-sprout/40 cursor-pointer',
            collapsed ? 'h-8 justify-center px-0' : 'px-2.5 py-1.5',
          )}
          aria-label="Changer d’agence active"
        >
          <Building2 size={14} className="shrink-0 text-white/45" />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium leading-tight text-white/90">
                  {activeBranch.name.replace(/^.*—\s*/, '')}
                </span>
                <span className="mt-0.5 block font-mono text-[10px] leading-tight text-white/40">{activeBranch.code}</span>
              </span>
              <ChevronsUpDown size={13} className="shrink-0 text-white/35" />
            </>
          )}
        </button>
      </MenuTrigger>
      <MenuContent align="start" sideOffset={6} className="w-[290px]">
        <MenuLabel>Agences de l’organisation</MenuLabel>
        {branches.map((b) => {
          const active = b.id === activeBranch.id;
          return (
            <MenuItem key={b.id} onSelect={() => setActiveBranchId(b.id)} className="justify-between">
              <span className="min-w-0 flex-1">
                <span className="block truncate">{b.name}</span>
                <span className="block font-mono text-[10px] font-normal text-[#94A3B8]">{b.code} · {b.city}</span>
              </span>
              {active && <Check size={14} className="!text-brand-forest" />}
            </MenuItem>
          );
        })}
      </MenuContent>
    </Menu>
  );
}

export function NotificationsPopover({
  collapsed = false,
  side = 'bottom',
  tone = 'dark',
}: {
  collapsed?: boolean;
  side?: 'right' | 'bottom' | 'top';
  tone?: 'dark' | 'light';
}) {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);
  const unread = INITIAL_NOTIFICATIONS.filter((n) => !readIds.includes(n.id));

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`Notifications (${unread.length} non lues)`}
          title="Notifications"
          className={cn(
            'relative flex items-center justify-center rounded-[4px] transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-sprout/40',
            tone === 'light' ? 'text-[#64708A] hover:bg-[#F1F3F7] hover:text-brand-soil' : 'text-white/50 hover:bg-white/[0.06] hover:text-white',
            collapsed ? 'h-8 w-8' : 'h-7 w-7',
          )}
        >
          <Bell size={14} />
          {unread.length > 0 && (
            <span className={cn('absolute top-0.5 right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-[3px] bg-[#F43F5E] px-1 text-[8px] font-bold text-white ring-2', tone === 'light' ? 'ring-white' : 'ring-brand-deep')}>
              {unread.length}
            </span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content side={side} align={side === 'bottom' ? 'end' : 'end'} sideOffset={12} className={cn(POPOVER_CONTENT_CLASS, 'w-[310px] p-0')}>
          <div className="flex items-center justify-between border-b border-[#EEF1F6] px-3.5 py-2.5">
            <span className="text-[13px] font-semibold text-brand-soil">Notifications</span>
            {unread.length > 0 && (
              <button
                type="button"
                onClick={() => setReadIds(INITIAL_NOTIFICATIONS.map((n) => n.id))}
                className="text-[11px] font-medium text-brand-forest hover:underline cursor-pointer"
              >
                Tout marquer lu
              </button>
            )}
          </div>
          <div className={cn('max-h-[280px] overflow-y-auto', SCROLLBAR_LIGHT)}>
            {INITIAL_NOTIFICATIONS.map((n) => {
              const isRead = readIds.includes(n.id);
              return (
                <div key={n.id} className={cn('flex items-start gap-2.5 border-b border-[#EEF1F6] px-3.5 py-2.5 last:border-b-0', isRead && 'opacity-50')}>
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: DOT_TONE[n.level] }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] leading-snug text-brand-soil">{n.msg}</p>
                    <p className="mt-1 text-[10px] text-[#94A3B8]">{n.time}</p>
                  </div>
                  {!isRead && (
                    <button
                      type="button"
                      onClick={() => setReadIds((prev) => [...prev, n.id])}
                      aria-label="Marquer comme lue"
                      className="text-[#94A3B8] hover:text-brand-soil cursor-pointer text-sm leading-none"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function LanguageInlineSwitch() {
  const { lang, setLang } = useTondeStore();
  const langs: Language[] = ['FR', 'RN', 'SW', 'EN'];

  return (
    <div
      className="flex items-center justify-between rounded-[4px] bg-[#F8FAFC] px-2.5 py-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="text-[11px] font-medium text-[#64708A]">Langue</span>
      <div className="flex items-center gap-0.5">
        {langs.map((l) => (
          <button
            key={l}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setLang(l);
            }}
            aria-pressed={lang === l}
            className={cn(
              'rounded-[3px] px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer',
              lang === l ? 'bg-[#0B0F17] text-white' : 'text-[#64708A] hover:bg-[#EEF1F6]',
            )}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
