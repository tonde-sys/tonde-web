/**
 * Service API — réservations (lot B, tâche 9).
 *
 * Alignement avec les endpoints backend :
 *   GET    /api/v1/organizations/{org}/branches/{br}/bookings
 *   POST   /api/v1/organizations/{org}/branches/{br}/slots/{slot_id}/bookings
 *   GET    /api/v1/organizations/{org}/branches/{br}/bookings/{booking_id}
 *   GET    /api/v1/organizations/{org}/branches/{br}/bookings/mine
 *   POST   /api/v1/organizations/{org}/branches/{br}/bookings/{id}/cancel
 *   POST   /api/v1/organizations/{org}/branches/{br}/bookings/{id}/confirm
 *   POST   /api/v1/organizations/{org}/branches/{br}/bookings/{id}/mark-absent
 *   POST   /api/v1/organizations/{org}/branches/{br}/bookings/{id}/complete
 *   POST   /api/v1/organizations/{org}/branches/{br}/bookings/{id}/remind
 *   GET    /api/v1/organizations/{org}/branches/{br}/rdv/stats
 */
import { tondeApi, sessionToken, type ApiResult } from "@/lib/tonde-api";
import type { Booking, BookingStatus } from "@/types/tonde";

interface Envelope<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface BookingQuery {
  date?: string;
  service_id?: string;
  status?: BookingStatus | "all";
  origin?: string;
}

export interface RdvStats {
  total: number;
  confirmed: number;
  cancelled: number;
  completed: number;
  absent: number;
  pending: number;
  completion_rate: number;
}

function unwrap<T>(result: ApiResult<T>):
  | { ok: true; data: T }
  | { ok: false; message: string } {
  if (!result.ok) return { ok: false, message: result.message ?? "Erreur réseau" };
  const env = result.data as Envelope<T> | T;
  if (env && typeof env === "object" && "success" in env) {
    const e = env as Envelope<T>;
    if (e.success) return { ok: true, data: e.data };
    return { ok: false, message: e.message ?? "Échec métier" };
  }
  return { ok: true, data: env as T };
}

export async function listBookings(
  orgId: string,
  branchId: string,
  query: BookingQuery = {},
): Promise<{ ok: true; bookings: Booking[] } | { ok: false; message: string }> {
  const params = new URLSearchParams();
  if (query.date) params.set("date", query.date);
  if (query.service_id) params.set("service_id", query.service_id);
  if (query.status && query.status !== "all") params.set("status", query.status);
  if (query.origin && query.origin !== "all") params.set("origin", query.origin);
  const qs = params.toString();
  const result = await tondeApi<Booking[]>(
    `/organizations/${orgId}/branches/${branchId}/bookings${qs ? `?${qs}` : ""}`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<Booking[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, bookings: unwrapped.data };
}

export interface StaffBookingInput {
  customer_name: string;
  customer_phone?: string;
  customer_email?: string;
  notes?: string;
  service_id?: string;
  client_action_id?: string;
  user_id?: string | null;
  origin?: string;
}

export async function createBooking(
  orgId: string,
  branchId: string,
  slotId: string,
  payload: StaffBookingInput,
): Promise<{ ok: true; booking: Booking } | { ok: false; message: string }> {
  const idempotencyKey = payload.client_action_id;
  const result = await tondeApi<Booking>(
    `/organizations/${orgId}/branches/${branchId}/slots/${slotId}/bookings`,
    {
      method: "POST",
      body: payload,
      token: sessionToken(),
      extraHeaders: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    },
  );
  const unwrapped = unwrap<Booking>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, booking: unwrapped.data };
}

export async function transitionBooking(
  orgId: string,
  branchId: string,
  bookingId: string,
  action: "confirm" | "cancel" | "mark-absent" | "complete" | "remind",
): Promise<{ ok: true; booking: Booking } | { ok: false; message: string }> {
  const result = await tondeApi<Booking>(
    `/organizations/${orgId}/branches/${branchId}/bookings/${bookingId}/${action}`,
    { method: "POST", token: sessionToken() },
  );
  const unwrapped = unwrap<Booking>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, booking: unwrapped.data };
}

export async function getRdvStats(
  orgId: string,
  branchId: string,
): Promise<{ ok: true; stats: RdvStats } | { ok: false; message: string }> {
  const result = await tondeApi<RdvStats>(
    `/organizations/${orgId}/branches/${branchId}/rdv/stats`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<RdvStats>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, stats: unwrapped.data };
}
