'use client';

import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AdminButton } from './admin-button';

export const MODAL_INPUT_CLASS =
  'h-10 w-full rounded-lg border border-[#E5E8EF] bg-white px-3 text-[13px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-brand-forest/15';

export function FieldLabel({
  children,
  hint,
  error,
  className,
}: {
  children: ReactNode;
  hint?: string;
  error?: string;
  className?: string;
}) {
  return (
    <div className={cn('mb-1.5', className)}>
      <div className="text-[12px] font-medium text-brand-soil">{children}</div>
      {hint && <p className="mt-0.5 text-[11px] text-[#64708A]">{hint}</p>}
      {error && <p className="mt-1 text-[11px] font-medium text-[#BE123C]">{error}</p>}
    </div>
  );
}

export function AdminModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  maxWidthClass = 'max-w-[480px]',
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0B0F17]/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-150" />
        <DialogPrimitive.Content
          className={cn(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-[#E5E8EF] bg-white shadow-[0_24px_64px_-16px_rgba(10,14,26,0.25)] outline-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-150',
            maxWidthClass,
          )}
        >
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
            <div>
              <DialogPrimitive.Title className="text-[18px] font-semibold tracking-[-0.015em] text-brand-soil">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="mt-1 text-[12px] text-[#64708A]">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <AdminButton variant="ghost" size="icon" className="h-7 w-7 shrink-0" aria-label="Fermer la fenêtre">
                <X size={15} />
              </AdminButton>
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-5">{children}</div>
          {footer && (
            <div className="flex items-center justify-end gap-2 border-t border-[#EEF1F6] bg-white px-6 py-3.5">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
