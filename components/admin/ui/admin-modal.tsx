'use client';

import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';

export const MODAL_INPUT_CLASS =
  'h-9 w-full rounded-[4px] border border-[#E5E8EF] bg-white px-2.5 text-[12.5px] text-brand-soil placeholder:text-[#94A3B8] transition-colors focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-brand-forest/15';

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

/** Modale centrée Mote v1.2 : coins 6px max, titre 19px bold, croix nue en haut à droite, inputs 4px, pied gris très léger. */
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
          onOpenAutoFocus={(e) => {
            const field = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(
              'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea',
            );
            if (field) {
              e.preventDefault();
              field.focus();
            }
          }}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[6px] border border-[#E5E8EF] bg-white shadow-[0_24px_64px_-16px_rgba(10,14,26,0.25)] outline-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-150',
            maxWidthClass,
          )}
        >
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#EEF1F6] px-5 pt-4 pb-3.5">
            <div className="min-w-0">
              <DialogPrimitive.Title className="text-[19px] font-bold leading-snug tracking-[-0.02em] text-brand-soil">
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-[12px] leading-snug text-[#64708A]">
                  {description}
                </DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">Fenêtre de formulaire</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                aria-label="Fermer la fenêtre"
                className="shrink-0 rounded-[3px] p-1 text-[#64708A] transition-colors hover:text-brand-soil cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            </DialogPrimitive.Close>
          </div>
          <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 py-4', SCROLLBAR_LIGHT)}>{children}</div>
          {footer && (
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#EEF1F6] bg-[#FAFAFA] px-5 py-3">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
