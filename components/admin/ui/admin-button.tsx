'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type AdminButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid';
type AdminButtonSize = 'sm' | 'md' | 'icon';

export interface AdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AdminButtonVariant;
  size?: AdminButtonSize;
  icon?: LucideIcon;
  /** Texte de raccourci affiché dans une chip (ex: "A", "Ctrl+E"). */
  shortcut?: string;
  loading?: boolean;
}

const BASE =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/35 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none';

const VARIANTS: Record<AdminButtonVariant, string> = {
  primary: 'bg-[#0B0F17] text-white hover:bg-[#1E293B] active:bg-[#0A0E1A]',
  secondary: 'border border-[#E5E8EF] bg-white text-brand-soil hover:bg-[#F8FAFC] hover:border-[#CBD5E1]',
  ghost: 'text-[#475569] hover:bg-[#F1F3F7] hover:text-brand-soil',
  danger: 'border border-[#F43F5E]/25 bg-white text-[#BE123C] hover:bg-[#F43F5E]/[0.06]',
  'danger-solid': 'bg-[#F43F5E] text-white hover:bg-[#E11D48]',
};

const SIZES: Record<AdminButtonSize, string> = {
  sm: 'h-8 px-2.5 text-[12px]',
  md: 'h-9 px-3 text-[12px]',
  icon: 'h-8 w-8 p-0',
};

export const AdminButton = forwardRef<HTMLButtonElement, AdminButtonProps>(
  function AdminButton(
    { variant = 'secondary', size = 'md', icon: Icon, shortcut, loading, className, children, disabled, ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled || loading}
        className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
        {...props}
      >
        {loading ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : Icon ? <Icon size={14} strokeWidth={1.8} aria-hidden="true" /> : null}
        {children && <span>{children}</span>}
        {shortcut && (
          <kbd
            className={cn(
              'ml-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none',
              variant === 'primary' || variant === 'danger-solid'
                ? 'bg-white/15 text-white/80'
                : 'bg-[#F1F3F7] text-[#64708A]',
            )}
          >
            {shortcut}
          </kbd>
        )}
      </button>
    );
  },
);
