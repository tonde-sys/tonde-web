export type Language = "FR" | "EN" | "RN" | "SW";

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN_ORG"
  | "ADMIN_AGENCE"
  | "SUPERVISEUR"
  | "AGENT"
  | "CLIENT";

export type TicketStatus =
  | "WAITING"
  | "CALLED"
  | "SERVING"
  | "DONE"
  | "ABSENT"
  | "INCOMPLETE";

export type PriorityLevel = "standard" | "priority" | "urgent" | "vip";

export type WsEventType =
  | "TICKET_CREATED"
  | "TICKET_CALLED"
  | "QUEUE_UPDATE"
  | "TICKET_ABSENT"
  | "TICKET_TRANSFERRED"
  | "GUICHET_STATUS"
  | "AGENT_PAUSE"
  | "BROADCAST_MESSAGE";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  detail: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface Organization {
  id: string;
  name: string;
  sector: "BANKING" | "HEALTHCARE" | "PUBLIC_ADMIN" | "TELECOM";
  country: string;
  timezone: string;
  defaultLanguage: Language;
  contactEmail: string;
}

export interface BranchSchedule {
  weekdays: string;
  saturday: string;
  sunday: string;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  status: "active" | "maintenance" | "closed";
  countersCount: number;
  activeCounters: number;
  services: string[];
  waitingTickets: number;
  avgWaitMinutes: number;
  avgHandleMinutes: number;
  noShowRate: number;
  satisfaction: number;
  schedule: BranchSchedule;
  manager: string;
  phone: string;
}

export interface SlaThresholds {
  maxWaitMinutes: number;
  maxHandleMinutes: number;
  maxCounterIdleMinutes: number;
  maxNoShowPercent: number;
  audioAnnouncement: boolean;
  smsFallback: boolean;
  broadcastBanner: string;
}

export interface WsMessage<TPayload = unknown> {
  event: WsEventType;
  timestamp: string;
  payload: TPayload;
}

// ─────────────────────────────────────────────────────────────────────────────
// Lot B — créneaux (slots) et réservations (bookings)
// ─────────────────────────────────────────────────────────────────────────────

export type SlotStatus = "available" | "booked" | "occupied" | "closed";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "absent"
  | "completed";

export interface Slot {
  id: string;
  org_id: string;
  branch_id: string;
  service_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: SlotStatus;
  capacity: number;
  booked_count: number;
  is_active: boolean;
  published?: boolean;
  resource_id?: string | null;
  service_name?: string | null;
  available?: boolean;
  created_at: string;
  updated_at: string;
}

export interface SlotCreatePayload {
  service_id: string;
  date: string;
  start_time: string;
  end_time: string;
  capacity?: number;
  resource_id?: string | null;
}

export interface SlotUpdatePayload {
  status?: SlotStatus;
  capacity?: number;
  is_active?: boolean;
  start_time?: string;
  end_time?: string;
  resource_id?: string | null;
}

export interface SlotGeneratePayload {
  service_id: string;
  date: string;
  start_time: string;
  end_time: string;
  step_minutes: number;
  capacity?: number;
  resource_id?: string | null;
}

export interface Booking {
  id: string;
  org_id: string;
  branch_id: string;
  service_id: string;
  slot_id: string;
  date: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  status: BookingStatus;
  notes: string | null;
  origin?: string;
  reference_code?: string | null;
  service_name?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

// Tâche 3 — règles de génération (fériés, fermetures, horaires spéciaux, absences)
export type SlotRuleType = "holiday" | "closure" | "special_hours" | "absence";

export interface SlotRule {
  id: string;
  org_id: string;
  branch_id: string;
  service_id: string | null;
  resource_id: string | null;
  rule_type: SlotRuleType;
  start_date: string;
  end_date: string;
  weekdays: number[] | null;
  start_time: string | null;
  end_time: string | null;
  label: string | null;
  is_active: boolean;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SlotRuleCreatePayload {
  rule_type: SlotRuleType;
  start_date: string;
  end_date?: string | null;
  weekdays?: number[] | null;
  start_time?: string | null;
  end_time?: string | null;
  service_id?: string | null;
  resource_id?: string | null;
  label?: string | null;
}

export type SlotRuleUpdatePayload = Partial<SlotRuleCreatePayload> & {
  is_active?: boolean;
};
