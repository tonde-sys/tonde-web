'use client';

import type { ComponentProps } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;
export const MenuGroup = DropdownMenu.Group;

export function MenuContent({
  className,
  align = 'end',
  sideOffset = 6,
  ...props
}: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'z-50 min-w-[196px] overflow-hidden rounded-[5px] border border-[#E5E8EF] bg-white p-1 text-brand-soil shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)] outline-none',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 duration-150',
          className,
        )}
        {...props}
      />
    </DropdownMenu.Portal>
  );
}

export function MenuItem({
  className,
  destructive,
  ...props
}: ComponentProps<typeof DropdownMenu.Item> & { destructive?: boolean }) {
  return (
    <DropdownMenu.Item
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded-[3px] px-2.5 py-1.5 text-[12px] font-medium outline-none select-none transition-colors',
        'focus:bg-[#F1F3F7] data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:shrink-0',
        destructive
          ? 'text-[#BE123C] focus:bg-[#F43F5E]/[0.08] focus:text-[#BE123C]'
          : 'text-brand-soil focus:text-brand-soil [&_svg]:text-[#64708A]',
        className,
      )}
      {...props}
    />
  );
}

export function MenuLabel({ className, ...props }: ComponentProps<typeof DropdownMenu.Label>) {
  return (
    <DropdownMenu.Label
      className={cn('px-2.5 pt-2 pb-1 text-[11px] font-medium text-[#94A3B8]', className)}
      {...props}
    />
  );
}

export function MenuSeparator({ className, ...props }: ComponentProps<typeof DropdownMenu.Separator>) {
  return <DropdownMenu.Separator className={cn('my-1 h-px bg-[#EEF1F6]', className)} {...props} />;
}

export function MenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: ComponentProps<typeof DropdownMenu.CheckboxItem>) {
  return (
    <DropdownMenu.CheckboxItem
      checked={checked}
      className={cn(
        'relative flex cursor-pointer items-center gap-2 rounded-[3px] py-1.5 pr-2.5 pl-8 text-[12px] font-medium text-brand-soil outline-none select-none focus:bg-[#F1F3F7]',
        className,
      )}
      {...props}
    >
      <span className="absolute left-2.5 flex h-4 w-4 items-center justify-center">
        <DropdownMenu.ItemIndicator>
          <Check size={13} strokeWidth={2.5} className="text-brand-forest" />
        </DropdownMenu.ItemIndicator>
      </span>
      {children}
    </DropdownMenu.CheckboxItem>
  );
}

export function MenuSubTrigger({ className, children, ...props }: ComponentProps<typeof DropdownMenu.SubTrigger>) {
  return (
    <DropdownMenu.SubTrigger
      className={cn(
        'flex cursor-pointer items-center justify-between gap-2 rounded-[3px] px-2.5 py-1.5 text-[12px] font-medium text-brand-soil outline-none focus:bg-[#F1F3F7]',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight size={13} className="text-[#94A3B8]" />
    </DropdownMenu.SubTrigger>
  );
}

export const MenuSub = DropdownMenu.Sub;

export function MenuSubPanel({
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.SubContent>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.SubContent
        sideOffset={4}
        className={cn(
          'z-50 min-w-[160px] rounded-[5px] border border-[#E5E8EF] bg-white p-1 shadow-[0_10px_28px_-10px_rgba(10,14,26,0.16)] outline-none',
          className,
        )}
        {...props}
      />
    </DropdownMenu.Portal>
  );
}
