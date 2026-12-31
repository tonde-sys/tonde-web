'use client';

import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowUpRight, Minimize2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AdminButton } from './admin-button';

export function AdminDrawer({
  open,
  onOpenChange,
  title,
  subtitle,
  badges,
  headerActions,
  children,
  footer,
  expanded = false,
  onToggleExpand,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  subtitle?: ReactNode;
  badges?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  expanded?: boolean;
  onToggleExpand?: () => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-[#0B0F17]/[0.06] data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-150" />
        <DialogPrimitive.Content
          className={cn(
            'fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l border-[#E5E8EF] bg-white shadow-[-16px_0_40px_-24px_rgba(10,14,26,0.20)] outline-none transition-[width] duration-200',
            'data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=open]:duration-200',
            expanded ? 'sm:w-[620px] lg:w-[680px]' : 'sm:w-[450px]',
          )}
        >
          <div className="shrink-0 border-b border-[#EEF1F6] px-5 pt-5 pb-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <DialogPrimitive.Title className="text-[20px] font-semibold leading-snug tracking-[-0.02em] text-brand-soil">
                  {title}
                </DialogPrimitive.Title>
                {badges && <div className="mt-2 flex flex-wrap items-center gap-1.5">{badges}</div>}
                {subtitle ? (
                  <DialogPrimitive.Description className="mt-2 text-[12px] text-[#64708A]">
                    {subtitle}
                  </DialogPrimitive.Description>
                ) : (
                  <DialogPrimitive.Description className="sr-only">Panneau de détail</DialogPrimitive.Description>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                {onToggleExpand && (
                  <AdminButton
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={onToggleExpand}
                    title={expanded ? 'Réduire le panneau' : 'Agrandir le panneau'}
                    aria-label={expanded ? 'Réduire le panneau' : 'Agrandir le panneau'}
                  >
                    {expanded ? <Minimize2 size={14} /> : <ArrowUpRight size={15} />}
                  </AdminButton>
                )}
                <DialogPrimitive.Close asChild>
                  <AdminButton variant="ghost" size="icon" className="h-7 w-7" aria-label="Fermer le panneau" title="Fermer (Échap)">
                    <X size={16} />
                  </AdminButton>
                </DialogPrimitive.Close>
              </div>
            </div>
            {headerActions && <div className="mt-4 flex flex-wrap items-center gap-2">{headerActions}</div>}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>

          {footer && (
            <div className="shrink-0 border-t border-[#EEF1F6] bg-white px-5 py-3.5">{footer}</div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
