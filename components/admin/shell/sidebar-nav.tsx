'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Smartphone, Tv } from 'lucide-react';
import type { Language, UserRole } from '@/types/tonde';
import type { ModuleId } from '@/lib/modules';
import { MODULE_REGISTRY } from '@/lib/modules';
import { cn } from '@/lib/utils';
import { SCROLLBAR_DARK } from '@/lib/admin-scrollbar';
import { NAV_GROUPS } from './nav-config';

export function SidebarNav({
  lang, role, enabledModules, compact, onCloseMobile,
}: {
  lang: Language;
  role: UserRole;
  enabledModules: ModuleId[];
  compact: boolean;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();
  const isItemActive = (to: string) => pathname === to || (to !== '/dashboard' && pathname.startsWith(`${to}/`));

  return (
    <nav
      aria-label="Navigation du dashboard"
      className={cn('flex-1 overflow-y-auto overflow-x-hidden px-2.5 pb-4', SCROLLBAR_DARK)}
    >
      {NAV_GROUPS.map((group, groupIdx) => {
        const items = group.items.filter(
          (item) => enabledModules.includes(item.module) && MODULE_REGISTRY[item.module].roles.includes(role),
        );
        if (items.length === 0) return null;
        return (
          <div key={group.key} className={groupIdx > 0 ? 'mt-5' : ''}>
            {!compact && (
              <p className="mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/30">
                {group.title[lang]}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {items.map((item) => {
                const active = isItemActive(item.to);
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      href={item.to}
                      onClick={onCloseMobile}
                      aria-current={active ? 'page' : undefined}
                      title={compact ? item.labels[lang] : undefined}
                      className={cn(
                        'group flex h-8 items-center gap-2.5 rounded-[4px] text-[12.5px] font-medium transition-colors duration-150',
                        compact ? 'justify-center px-0' : 'px-2',
                        active ? 'bg-white/[0.09] text-white' : 'text-white/60 hover:bg-white/[0.05] hover:text-white',
                      )}
                    >
                      {active ? (
                        <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] bg-white text-brand-deep">
                          <Icon size={11} strokeWidth={2.2} aria-hidden="true" />
                        </span>
                      ) : (
                        <Icon size={14} strokeWidth={1.8} className="shrink-0" aria-hidden="true" />
                      )}
                      {!compact && <span className="truncate">{item.labels[lang]}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div className="mt-5">
        {!compact && <p className="mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/30">Écosystème</p>}
        <ul className="flex flex-col gap-0.5">
          {[
            { to: '/tv', label: 'Écran salle (TV)', icon: Tv },
            { to: '/app', label: 'Application mobile', icon: Smartphone },
          ].map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                href={to}
                target="_blank"
                rel="noreferrer"
                title={compact ? label : undefined}
                className={cn(
                  'flex h-8 items-center rounded-[4px] text-[12.5px] font-medium text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white',
                  compact ? 'justify-center px-0' : 'gap-2.5 px-2',
                )}
              >
                <Icon size={14} strokeWidth={1.8} className="shrink-0" />
                {!compact && (
                  <>
                    <span className="flex-1 truncate">{label}</span>
                    <ArrowUpRight size={12} className="text-white/30" />
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
