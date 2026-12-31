'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bell, X } from 'lucide-react';
import {
  ALERT_TONE_DOT, formatRelativeMinutes, type DashboardAlert,
} from './dashboard-alerts';

export function DashboardAlertsPanel({
  alerts, now, onOpenAlert,
}: {
  alerts: DashboardAlert[];
  now: number;
  onOpenAlert: (alert: DashboardAlert) => void;
}) {
  const [dismissedKeys, setDismissedKeys] = useState<string[]>([]);
  const visible = alerts.filter((a) => !dismissedKeys.includes(a.key));

  const markAllRead = () => {
    setDismissedKeys((prev) => Array.from(new Set([...prev, ...alerts.map((a) => a.key)])));
  };

  return (
    <section aria-label="Alertes récentes" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <h2 className="text-[13px] font-bold text-brand-soil">Alertes récentes</h2>
        <div className="flex items-center gap-3">
          <span className="text-[11px] tabular-nums text-[#94A3B8]">{visible.length} active{visible.length > 1 ? 's' : ''}</span>
          {visible.length > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="cursor-pointer text-[11.5px] font-medium text-[#64708A] transition-colors hover:text-brand-soil"
            >
              Tout marquer lu
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center py-6 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#F1F3F7] text-[#94A3B8]">
            <Bell size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <p className="mt-3 text-[14px] font-semibold text-brand-soil">Aucune alerte active</p>
          <p className="mt-1 max-w-[250px] text-[12px] leading-relaxed text-[#64708A]">
            Les alertes de seuil d’attente et d’état des guichets s’afficheront ici.
          </p>
        </div>
      ) : (
        <ul>
          {visible.map((a) => (
            <li key={a.key} className="flex items-start gap-2.5 border-b border-[#EEF1F6] py-2.5 last:border-b-0">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: ALERT_TONE_DOT[a.tone] }}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onOpenAlert(a)}
                className="min-w-0 flex-1 cursor-pointer text-left outline-none focus-visible:underline"
              >
                <p className="line-clamp-2 text-[12.5px] leading-snug text-brand-soil">{a.message}</p>
                <span className="mt-0.5 block text-[11px] text-[#94A3B8]">{formatRelativeMinutes(now - a.at)}</span>
              </button>
              <button
                type="button"
                aria-label={`Ignorer l’alerte : ${a.message}`}
                title="Ignorer l’alerte"
                onClick={() => setDismissedKeys((prev) => [...prev, a.key])}
                className="rounded-[3px] p-1 text-[#94A3B8] transition-colors hover:text-brand-soil cursor-pointer"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex justify-end">
        <Link href="/queue" className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-soil transition-colors hover:text-brand-forest">
          Ouvrir la page Files <ArrowRight size={12} />
        </Link>
      </div>
    </section>
  );
}
