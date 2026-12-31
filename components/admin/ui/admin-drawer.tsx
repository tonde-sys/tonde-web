'use client';

import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowUpRight, Minimize2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SCROLLBAR_LIGHT } from '@/lib/admin-scrollbar';

const NAKED_ICON_BTN =
  'rounded-[3px] p-1.5 text-[#334155] transition-colors hover:text-[#0B0F17] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/30';

/**
 * Drawer latéral Mote v1.2 (images 2 & 3) :
 * - angles 0px (`rounded-none`), docké pleine hauteur à droite ;
 * - `↗` / `×` NUS sur une ligne en haut à droite, AU-DESSUS du titre ;
 * - titre 22px font-bold pleine largeur, puis badges (pastille+texte sans fond), sous-titre, boutons (`soft` gris clair + ⋯ inline) ;
 * - onglets optionnels (`tabs`) soulignés avec un seul filet continu en bas de l'en-tête (façon `Order items 2`).
 */
export function AdminDrawer({
  open,
  onOpenChange,
  title,
  subtitle,
  badges,
  headerActions,
  tabs,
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
  /** Barre d'onglets soulignés rendue dans l'en-tête (avec son propre border-b). */
  tabs?: ReactNode;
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
            'fixed inset-y-0 right-0 z-40 flex w-full flex-col rounded-none border-l border-[#E5E8EF] bg-white shadow-[-16px_0_40px_-24px_rgba(10,14,26,0.20)] outline-none transition-[width] duration-200',
            'data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=open]:duration-200',
            expanded ? 'sm:w-[620px] lg:w-[680px]' : 'sm:w-[450px]',
          )}
        >
          <div className={cn('shrink-0 px-5 pt-3.5', tabs ? 'pb-0' : 'border-b border-[#EEF1F6] pb-4')}>
            <div className="flex items-center justify-end gap-1.5">
              {onToggleExpand && (
                <button
                  type="button"
                  onClick={onToggleExpand}
                  title={expanded ? 'Réduire le panneau' : 'Agrandir le panneau'}
                  aria-label={expanded ? 'Réduire le panneau' : 'Agrandir le panneau'}
                  className={NAKED_ICON_BTN}
                >
                  {expanded ? <Minimize2 size={14} /> : <ArrowUpRight size={15} />}
                </button>
              )}
              <DialogPrimitive.Close asChild>
                <button type="button" aria-label="Fermer le panneau" title="Fermer (Échap)" className={NAKED_ICON_BTN}>
                  <X size={16} strokeWidth={1.8} />
                </button>
              </DialogPrimitive.Close>
            </div>

            <DialogPrimitive.Title className="mt-1.5 text-[22px] font-bold leading-[1.18] tracking-[-0.03em] text-[#0B0F17]">
              {title}
            </DialogPrimitive.Title>

            {badges && <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">{badges}</div>}

            {subtitle ? (
              <DialogPrimitive.Description className="mt-1.5 text-[12px] leading-snug text-[#64708A]">
                {subtitle}
              </DialogPrimitive.Description>
            ) : (
              <DialogPrimitive.Description className="sr-only">Panneau de détail</DialogPrimitive.Description>
            )}

            {headerActions && <div className="mt-3.5 mb-4 flex flex-wrap items-center gap-1.5">{headerActions}</div>}

            {tabs && <div className="flex gap-5 border-b border-[#EEF1F6]">{tabs}</div>}
          </div>

          <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 py-5', SCROLLBAR_LIGHT)}>{children}</div>

          {footer && (
            <div className="shrink-0 border-t border-[#EEF1F6] bg-white px-5 py-3">{footer}</div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
