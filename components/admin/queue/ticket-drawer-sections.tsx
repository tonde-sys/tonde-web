'use client';

import { useState, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronUp, Lock, type LucideIcon } from 'lucide-react';
import type { QueueTicket, Guichet } from './queue-types';
import { CHANNEL_META, LANGUAGE_LABELS } from './queue-types';
import {
  formatClock, formatDurationFr, getPositionInQueue, getQueueWaitMs, getServiceIcon, maskPhone,
} from './queue-utils';
import { PriorityBadge, TicketStatusBadge } from '@/components/admin/ui/admin-badge';
import { AvatarInitials } from '@/components/admin/ui/avatar-initials';
import { cn } from '@/lib/utils';

function KeyRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[112px_1fr] items-center gap-x-4 py-1.5 text-[12px]">
      <span className="text-[#64708A]">{label}</span>
      <div className="flex items-center justify-end text-right font-medium text-brand-soil">{children}</div>
    </div>
  );
}

function StepRow({ icon: Icon, title, sub, right, done }: { icon: LucideIcon; title: string; sub: string; right: string; done?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F1F3F7] text-[#64708A]">
          <Icon size={14} strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold leading-snug text-brand-soil">{title}</p>
          <p className="mt-0.5 text-[11px] text-[#64708A]">{sub}</p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        {done ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#047857]"><Check size={12} /> {right}</span>
        ) : (
          <span className="text-[12px] font-semibold tabular-nums text-brand-soil">{right}</span>
        )}
      </div>
    </div>
  );
}

export function ParcoursSection({ ticket, guichets, now }: { ticket: QueueTicket; guichets: Guichet[]; now: number }) {
  const MainIcon = getServiceIcon(ticket.service);
  const gCode = guichets.find((g) => g.id === ticket.guichetId)?.code;
  const subByStatus: Record<QueueTicket['status'], string> = {
    WAITING: gCode ? `En file · orientation ${gCode}` : 'En file d’attente du service',
    CALLED: `Appelé au guichet ${gCode ?? '—'}`,
    SERVING: `En cours au guichet ${gCode ?? '—'}`,
    DONE: `Servi au guichet ${gCode ?? '—'}`,
    ABSENT: `Non présenté au guichet ${gCode ?? '—'}`,
    INCOMPLETE: 'Dossier non finalisé — pièce(s) manquante(s)',
  };
  const end = ticket.completedAt ?? now;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-brand-soil">Parcours</h3>
        <span className="text-[12px] font-normal text-[#94A3B8]">{2 + ticket.extraServices.length} étapes</span>
      </div>
      <div className="divide-y divide-[#F6F7FA]">
        <StepRow icon={CHANNEL_META[ticket.channel].icon} title="Émission du ticket" sub={`${CHANNEL_META[ticket.channel].label} · ${formatClock(ticket.createdAt)}`} right="Fait" done />
        <StepRow
          icon={MainIcon}
          title={ticket.service}
          sub={subByStatus[ticket.status]}
          right={ticket.status === 'WAITING' ? formatDurationFr(getQueueWaitMs(ticket, now)) : formatClock(ticket.calledAt ?? ticket.createdAt)}
        />
        {ticket.extraServices.map((s) => (
          <StepRow key={s} icon={getServiceIcon(s)} title={s} sub="Service associé au même dossier" right="1 ×" />
        ))}
      </div>
      <div className="mt-1 space-y-1.5 border-t border-[#EEF1F6] pt-3">
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[#64708A]">Temps d’attente</span>
          <span className="font-medium tabular-nums text-[#475569]">{formatDurationFr(getQueueWaitMs(ticket, now))}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#64708A]">Temps total {ticket.completedAt ? 'passé' : 'écoulé'}</span>
          <span className="text-[14px] font-semibold tabular-nums text-brand-soil">{formatDurationFr(Math.max(0, end - ticket.createdAt))}</span>
        </div>
      </div>
    </section>
  );
}

export function InformationsSection({
  ticket, branchLabel, branchCode, guichets, allTickets, slaMaxWaitMinutes, now,
}: {
  ticket: QueueTicket; branchLabel: string; branchCode: string; guichets: Guichet[];
  allTickets: QueueTicket[]; slaMaxWaitMinutes: number; now: number;
}) {
  const [more, setMore] = useState(false);
  const position = getPositionInQueue(ticket, allTickets);
  const g = guichets.find((x) => x.id === ticket.guichetId);
  const slaMs = Math.max(1, slaMaxWaitMinutes * 60_000);
  const pct = Math.round((getQueueWaitMs(ticket, now) / slaMs) * 100);
  const barClass = pct > 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-brand-forest';

  return (
    <section>
      <h3 className="mb-3 text-[14px] font-semibold text-brand-soil">Informations</h3>
      <KeyRow label="Numéro"><span className="font-mono text-[12px] font-semibold">{ticket.code}</span></KeyRow>
      <KeyRow label="Statut"><TicketStatusBadge status={ticket.status} /></KeyRow>
      <KeyRow label="Priorité"><PriorityBadge priority={ticket.priority} /></KeyRow>
      <KeyRow label="Agence"><span className="truncate">{branchLabel} · {branchCode}</span></KeyRow>
      <KeyRow label="Service"><span>{ticket.service}</span></KeyRow>
      <KeyRow label="Guichet">
        {g ? <span><span className="font-mono">{g.code}</span>{ticket.status === 'WAITING' ? ' (prévu)' : ''}</span> : '—'}
      </KeyRow>
      <KeyRow label="Agent">{g && ticket.status !== 'WAITING' ? g.agentName : '—'}</KeyRow>
      <KeyRow label="Canal"><span>{CHANNEL_META[ticket.channel].label}</span></KeyRow>
      <KeyRow label="Position">{position != null ? <span>{position}{position === 1 ? 'er' : 'e'} dans la file</span> : '—'}</KeyRow>
      <div className="pt-2">
        <div className="grid grid-cols-[112px_1fr] items-center gap-x-4 text-[12px]">
          <span className="text-[#64708A]">Seuil SLA</span>
          <span className="text-right font-medium tabular-nums text-brand-soil">{slaMaxWaitMinutes} min</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F1F3F7]">
            <div className={cn('h-full rounded-full transition-all duration-500', barClass)} style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
          <span className={cn('text-[11px] font-medium tabular-nums', pct > 100 ? 'text-[#BE123C]' : 'text-[#64708A]')}>{pct} %</span>
        </div>
      </div>
      {more && (
        <div className="mt-2 border-t border-[#EEF1F6] pt-2">
          <KeyRow label="Arrivée"><span className="tabular-nums">{formatClock(ticket.createdAt)}</span></KeyRow>
          <KeyRow label="Premier appel"><span className="tabular-nums">{ticket.calledAt ? formatClock(ticket.calledAt) : '—'}</span></KeyRow>
          {ticket.completedAt && <KeyRow label="Clôture"><span className="tabular-nums">{formatClock(ticket.completedAt)}</span></KeyRow>}
          {ticket.notes && (
            <div className="mt-2 rounded-lg bg-[#F8FAFC] px-3 py-2 text-[11px] leading-relaxed text-[#475569]">{ticket.notes}</div>
          )}
        </div>
      )}
      <button type="button" onClick={() => setMore((m) => !m)} className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-brand-soil hover:text-brand-forest cursor-pointer">
        {more ? 'Moins de détails' : 'Plus de détails'} {more ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>
    </section>
  );
}

export function VisitorSection({ ticket, canViewPhone }: { ticket: QueueTicket; canViewPhone: boolean }) {
  return (
    <section>
      <h3 className="mb-3 text-[14px] font-semibold text-brand-soil">Visiteur</h3>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <KeyRow label="Nom">
            {ticket.clientName ? <span className="truncate">{ticket.clientName}</span> : <span className="font-normal text-[#64708A]">Non renseigné</span>}
          </KeyRow>
          <KeyRow label="Téléphone">
            {ticket.clientPhone ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px]">
                {!canViewPhone && <Lock size={11} className="text-[#94A3B8]" aria-label="Masqué selon le rôle" />}
                {canViewPhone ? ticket.clientPhone : maskPhone(ticket.clientPhone)}
              </span>
            ) : 'Non renseigné'}
          </KeyRow>
          <KeyRow label="Langue"><span>{LANGUAGE_LABELS[ticket.lang]}</span></KeyRow>
          <KeyRow label="Rendez-vous">
            {ticket.hasAppointment ? <span className="tabular-nums">{ticket.appointmentTime ?? 'Oui'}</span> : <span className="font-normal text-[#64708A]">Sans rendez-vous</span>}
          </KeyRow>
        </div>
        <AvatarInitials name={ticket.clientName} size={56} className="rounded-xl" />
      </div>
    </section>
  );
}

export function ChronologySection({ ticket }: { ticket: QueueTicket }) {
  const items = [...ticket.events].sort((a, b) => b.at - a.at);
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-brand-soil">Journal des événements</h3>
        <span className="text-[11px] text-[#94A3B8]">Événements horodatés locaux</span>
      </div>
      <ol className="ml-1.5 border-l border-[#E5E8EF] pl-4">
        {items.map((ev, idx) => (
          <li key={ev.id} className="relative pb-5 last:pb-0">
            <span
              className={cn('absolute -left-[21px] top-1.5 h-2 w-2 rounded-full ring-4 ring-white', idx === 0 ? 'bg-brand-forest' : 'bg-[#CBD5E1]')}
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-3">
              <p className="text-[12px] font-medium text-brand-soil">{ev.label}</p>
              <time className="shrink-0 font-mono text-[11px] text-[#64708A]">{formatClock(ev.at)}</time>
            </div>
            {ev.detail && <p className="mt-0.5 text-[11px] leading-relaxed text-[#64708A]">{ev.detail}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
