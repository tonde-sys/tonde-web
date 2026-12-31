import {
  CalendarCheck, Monitor, Smartphone, Tablet, type LucideIcon,
} from 'lucide-react';
import type {
  Language, PriorityLevel, TicketStatus, UserRole, WsEventType,
} from '@/types/tonde';

export type TicketChannel = 'borne' | 'mobile' | 'guichet' | 'rdv';
export type GuichetBaseState = 'online' | 'pause' | 'closed';

export interface Guichet {
  id: string;
  code: string;
  agentId: string;
  agentName: string;
  services: string[];
  state: GuichetBaseState;
}

/** Types d'événements : WS officiels + étapes locales sans équivalent WS dédié. */
export type TicketEventType =
  | WsEventType
  | 'SERVICE_STARTED'
  | 'TICKET_COMPLETED'
  | 'PRIORITY_CHANGED'
  | 'AGENT_REASSIGNED';

export interface TicketEvent {
  id: string;
  type: TicketEventType;
  label: string;
  detail?: string;
  at: number;
}

export interface QueueTicket {
  id: string;
  code: string;
  service: string;
  extraServices: string[];
  priority: PriorityLevel;
  status: TicketStatus;
  channel: TicketChannel;
  clientName: string | null;
  clientPhone: string | null;
  lang: Language;
  hasAppointment: boolean;
  appointmentTime: string | null;
  notes?: string;
  /** Pour WAITING : guichet préférentiel (cible de transfert) ; sinon guichet d'appel/service. */
  guichetId: string | null;
  createdAt: number;
  calledAt: number | null;
  servingAt: number | null;
  completedAt: number | null;
  events: TicketEvent[];
}

export interface SavedView {
  id: string;
  label: string;
  preset: 'vip-urgent' | 'sla' | 'rdv' | 'named';
}

export interface QueueFilters {
  view: string; // 'ALL' | TicketStatus | SavedView.id
  service: string[];
  priority: PriorityLevel[];
  guichet: string[];
  channel: TicketChannel[];
  arrival: 'all' | '30m' | '1h';
  slaOnly: boolean;
  search: string;
}

export type QueueLayoutMode = 'table' | 'status' | 'guichets';

export interface QueuePermissions {
  canViewQueue: boolean;
  canCreate: boolean;
  canCall: boolean;
  canTransfer: boolean;
  canPriority: boolean;
  canNoShow: boolean;
  canManageGuichet: boolean;
  canReassign: boolean;
  canViewPhone: boolean;
}

const ALL_ALLOWED: QueuePermissions = {
  canViewQueue: true,
  canCreate: true,
  canCall: true,
  canTransfer: true,
  canPriority: true,
  canNoShow: true,
  canManageGuichet: true,
  canReassign: true,
  canViewPhone: true,
};

export function getQueuePermissions(role: UserRole): QueuePermissions {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'ADMIN_ORG':
      return ALL_ALLOWED;
    case 'ADMIN_AGENCE':
      return { ...ALL_ALLOWED, canReassign: false };
    case 'SUPERVISEUR':
      return { ...ALL_ALLOWED, canManageGuichet: true, canReassign: false, canViewPhone: false };
    case 'AGENT':
      return {
        ...ALL_ALLOWED,
        canCreate: false,
        canPriority: false,
        canManageGuichet: false,
        canReassign: false,
        canViewPhone: false,
      };
    default:
      return { ...ALL_ALLOWED, canViewQueue: false, canCreate: false, canCall: false, canTransfer: false, canPriority: false, canNoShow: false, canManageGuichet: false, canReassign: false, canViewPhone: false };
  }
}

export const CHANNEL_META: Record<TicketChannel, { label: string; icon: LucideIcon }> = {
  borne: { label: "Borne d'accueil", icon: Tablet },
  mobile: { label: 'Application mobile', icon: Smartphone },
  guichet: { label: 'Guichet (accueil)', icon: Monitor },
  rdv: { label: 'Rendez-vous', icon: CalendarCheck },
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  FR: 'Français',
  RN: 'Kirundi',
  SW: 'Kiswahili',
  EN: 'Anglais',
};

export const PRIORITY_WEIGHT: Record<PriorityLevel, number> = {
  urgent: 4,
  vip: 3,
  priority: 2,
  standard: 1,
};
