import { cn } from '@/lib/utils';

export function RadialGauge({
  percent,
  value,
  label,
  color = '#6C47FF',
  className,
}: {
  percent: number;
  value: string;
  label: string;
  color?: string;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const radius = 78;
  const cx = 100;
  const cy = 96;
  const semiCircumference = Math.PI * radius;
  const dashOffset = semiCircumference * (1 - clamped / 100);

  return (
    <div className={cn('relative mx-auto w-full max-w-[196px]', className)}>
      <svg viewBox="0 0 200 112" className="w-full overflow-visible" role="img" aria-label={`${label} : ${value}`}>
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="#EEF1F6"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={semiCircumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 500ms ease-out' }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center text-center">
        <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-brand-soil">
          {value}
        </span>
        <span className="mt-1.5 text-[11px] leading-tight text-[#64708A]">{label}</span>
      </div>
    </div>
  );
}
