import { UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';

const AVATAR_TONES = [
  { bg: '#F0ECFF', fg: '#5B3DF5' },
  { bg: '#E8F4FD', fg: '#0369A1' },
  { bg: '#E6F8F1', fg: '#047857' },
  { bg: '#FDF3E7', fg: '#B45309' },
  { bg: '#FDECEF', fg: '#BE123C' },
  { bg: '#F1F3F7', fg: '#475569' },
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '—';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function hashString(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function AvatarInitials({
  name,
  size = 24,
  className,
}: {
  name: string | null;
  size?: number;
  className?: string;
}) {
  if (!name || !name.trim()) {
    return (
      <span
        className={cn('flex shrink-0 items-center justify-center rounded-full bg-[#F1F3F7] text-[#94A3B8]', className)}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <UserRound size={Math.max(11, Math.round(size * 0.5))} />
      </span>
    );
  }
  const tone = AVATAR_TONES[hashString(name) % AVATAR_TONES.length];
  return (
    <span
      className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold select-none', className)}
      style={{ width: size, height: size, backgroundColor: tone.bg, color: tone.fg, fontSize: Math.max(9, Math.round(size * 0.38)) }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
