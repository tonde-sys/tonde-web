'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Search } from 'lucide-react';
import { Toaster } from 'sonner';
import { cn } from '@/lib/utils';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';
import { AdminSidebar } from './admin-sidebar';
import { CommandPalette } from './command-palette';
import { NotificationsPopover } from './sidebar-selectors';

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-white font-sans text-brand-soil antialiased">
      {/* Sidebar desktop */}
      <aside
        className={cn(
          'relative z-30 hidden h-full shrink-0 transition-[width] duration-200 lg:block',
          collapsed ? 'w-[68px]' : 'w-[248px]',
        )}
      >
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      </aside>

      {/* Sidebar mobile (drawer) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-[#0B0F17]/30" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="fixed inset-y-0 left-0 z-50 w-[260px] shadow-2xl">
            <AdminSidebar
              isMobile
              onCloseMobile={() => setMobileOpen(false)}
              onOpenPalette={() => {
                setMobileOpen(false);
                setPaletteOpen(true);
              }}
            />
          </aside>
        </div>
      )}

      {/* Zone principale */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Barre utilitaire mobile uniquement — pas de topbar desktop (style Mote) */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#E5E8EF] bg-white px-4 lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              className="flex h-8 w-8 items-center justify-center rounded-[4px] text-brand-soil hover:bg-[#F1F3F7]"
            >
              <Menu size={18} />
            </button>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-brand-soil">TONDE</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Rechercher"
              className="flex h-8 w-8 items-center justify-center rounded-[4px] text-[#64708A] hover:bg-[#F1F3F7]"
            >
              <Search size={16} />
            </button>
            <NotificationsPopover tone="light" />
          </div>
        </header>

        <main className={cn('min-h-0 flex-1 overflow-y-auto overflow-x-clip bg-white', SCROLLBAR_LIGHT)}>{children}</main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <Toaster
        theme="light"
        position="bottom-right"
        closeButton
        toastOptions={{
          classNames: {
            toast: '!rounded-[5px] !border-[#E5E8EF] !bg-white !text-brand-soil !shadow-[0_12px_32px_-12px_rgba(10,14,26,0.18)] !text-[13px]',
            description: '!text-[#64708A] !text-[12px]',
          },
        }}
      />
    </div>
  );
}
