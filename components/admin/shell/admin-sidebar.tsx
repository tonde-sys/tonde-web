'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen, LogOut, PanelLeft, PanelLeftClose, Search, UserCog, X,
} from 'lucide-react';
import type { UserRole } from '@/types/tonde';
import { useTondeStore } from '@/store/tonde-store';
import { cn } from '@/lib/utils';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import {
  Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuLabel, MenuSeparator,
  MenuSub, MenuSubPanel, MenuSubTrigger, MenuTrigger,
} from '@/components/admin/ui/menu';
import { LOGOUT_LABEL, ROLE_DISPLAY_LABELS, SEARCH_PLACEHOLDER } from './nav-config';
import { AgencySelectorDark, LanguageInlineSwitch, NotificationsPopover } from './sidebar-selectors';
import { SidebarNav } from './sidebar-nav';

export function AdminSidebar({
  collapsed = false,
  onToggleCollapse,
  onOpenPalette,
  onCloseMobile,
  isMobile = false,
}: {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onOpenPalette: () => void;
  onCloseMobile?: () => void;
  isMobile?: boolean;
}) {
  const router = useRouter();
  const { lang, role, setRole, enabledModules } = useTondeStore();
  const compact = collapsed && !isMobile;
  const testableRoles: UserRole[] = ['ADMIN_ORG', 'ADMIN_AGENCE', 'SUPERVISEUR', 'AGENT'];

  return (
    <div className="flex h-full w-full flex-col bg-brand-deep text-white">
      {/* Logo + collapse */}
      <div className={cn('flex h-14 shrink-0 items-center gap-2.5', compact ? 'justify-center px-2' : 'px-4')}>
        <Link href="/dashboard" onClick={onCloseMobile} className="flex min-w-0 flex-1 items-center gap-2.5">
          <img
            src="/assets/logo/Glossy%20Blue%20Circuit%20Network%20Icon.png"
            alt="TONDE"
            width={26}
            height={26}
            className="h-[26px] w-[26px] shrink-0 rounded-[4px] object-cover"
          />
          {!compact && <span className="truncate text-[15px] font-semibold tracking-[-0.02em] text-white">TONDE</span>}
        </Link>
        {isMobile ? (
          <button type="button" onClick={onCloseMobile} aria-label="Fermer le menu" className="rounded-[3px] p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-white">
            <X size={16} />
          </button>
        ) : !compact && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Réduire la barre latérale"
            title="Réduire le menu"
            className="rounded-[3px] p-1.5 text-white/40 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <PanelLeftClose size={15} />
          </button>
        ) : onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Déployer la barre latérale"
            title="Déployer le menu"
            className="absolute top-20 -right-3 z-10 hidden rounded-[4px] border border-[#E5E8EF] bg-white p-1 text-brand-soil shadow-sm lg:block cursor-pointer"
          >
            <PanelLeft size={13} />
          </button>
        ) : null}
      </div>

      {/* Recherche */}
      <div className={cn('pb-2.5', compact ? 'px-3' : 'px-3')}>
        <button
          type="button"
          onClick={onOpenPalette}
          title={compact ? 'Rechercher (Ctrl+K)' : undefined}
          className={cn(
            'flex w-full items-center rounded-[4px] border border-white/[0.07] bg-white/[0.04] text-[12px] text-white/40 transition-colors hover:bg-white/[0.07] hover:text-white/65 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-sprout/40',
            compact ? 'h-8 justify-center' : 'h-8 gap-2 px-2.5',
          )}
        >
          <Search size={13} />
          {!compact && (
            <>
              <span className="flex-1 text-left">{SEARCH_PLACEHOLDER[lang]}</span>
              <kbd className="rounded-[3px] bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-white/40">⌘K</kbd>
            </>
          )}
        </button>
      </div>

      {/* Sélecteur agence */}
      <div className={cn('pb-3', compact ? 'px-3' : 'px-3')}>
        <AgencySelectorDark collapsed={compact} />
      </div>

      {/* Navigation */}
      <SidebarNav lang={lang} role={role} enabledModules={enabledModules} compact={compact} onCloseMobile={onCloseMobile} />

      {/* Pied */}
      <div className="shrink-0 border-t border-white/[0.06] p-3">
        <div className={cn('flex items-center', compact ? 'justify-center' : 'justify-between px-1 pb-2')}>
          {!compact && (
            <span
              className="flex items-center gap-2 text-[11px] text-white/50"
              title="Données de démonstration locales — session API non branchée (W-01 / W-03)"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              <span>Mode démo</span>
              <span className="rounded-[3px] bg-white/[0.07] px-1.5 py-0.5 text-[10px] text-white/45">local</span>
            </span>
          )}
          <NotificationsPopover collapsed={compact} side="right" />
        </div>

        <Menu>
          <MenuTrigger asChild>
            <button
              type="button"
              aria-label="Menu du profil utilisateur"
              className={cn(
                'flex w-full items-center gap-2.5 rounded-[4px] text-left transition-colors hover:bg-white/[0.06] cursor-pointer outline-none',
                compact ? 'justify-center p-1.5' : 'px-2 py-2',
              )}
            >
              <AvatarInitials name="Administrateur TONDE" size={28} />
              {!compact && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium text-white">Administrateur</span>
                    <span className="block truncate text-[10px] text-white/45">{ROLE_DISPLAY_LABELS[role][lang]}</span>
                  </span>
                  <span className="text-[14px] tracking-widest text-white/35">…</span>
                </>
              )}
            </button>
          </MenuTrigger>
          <MenuContent side="top" align={compact ? 'center' : 'start'} sideOffset={8} className="w-[248px]">
            <div className="px-2.5 py-2">
              <p className="text-[12px] font-semibold text-brand-soil">Administrateur</p>
              <p className="text-[11px] text-[#64708A]">admin@tonde.app</p>
            </div>
            <div className="px-1.5 pb-1">
              <LanguageInlineSwitch />
            </div>
            <MenuSub>
              <MenuSubTrigger>Rôle RBAC (test) · {role}</MenuSubTrigger>
              <MenuSubPanel>
                <MenuLabel>Simuler un rôle</MenuLabel>
                {testableRoles.map((r) => (
                  <MenuCheckboxItem
                    key={r}
                    checked={role === r}
                    onCheckedChange={() => setRole(r)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    <span className="flex flex-col">
                      <span>{ROLE_DISPLAY_LABELS[r]?.FR ?? r}</span>
                      <span className="text-[10px] font-normal text-[#94A3B8]">{r}</span>
                    </span>
                  </MenuCheckboxItem>
                ))}
              </MenuSubPanel>
            </MenuSub>
            <MenuSeparator />
            <MenuItem onSelect={() => router.push('/settings')}>
              <UserCog size={14} /> Mon compte & paramètres
            </MenuItem>
            <MenuItem onSelect={() => window.open('https://fastapi.tonde.app/docs', '_blank', 'noopener')}>
              <BookOpen size={14} /> Documentation API
            </MenuItem>
            <MenuSeparator />
            <MenuItem destructive onSelect={() => router.push('/login')}>
              <LogOut size={14} /> {LOGOUT_LABEL[lang]}
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </div>
  );
}
