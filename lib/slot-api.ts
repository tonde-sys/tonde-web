/**
 * Service API — créneaux (lot B).
 *
 * Alignement avec les endpoints backend :
 *   GET    /api/v1/organizations/{org}/branches/{br}/slots
 *   POST   /api/v1/organizations/{org}/branches/{br}/slots
 *   POST   /api/v1/organizations/{org}/branches/{br}/slots/generate
 *   PATCH  /api/v1/organizations/{org}/branches/{br}/slots/{slot_id}
 *   DELETE /api/v1/organizations/{org}/branches/{br}/slots/{slot_id}
 *   GET    /api/v1/organizations/{org}/branches/{br}/slots/{slot_id}/availability
 *
 * Le backend renvoie l'enveloppe {"success":true,"data":...,"message":...} ;
 * `tondeApi` expose le corps brut, d'où le déwrapping dans chaque fonction.
 */
import { tondeApi, sessionToken, type ApiResult } from "@/lib/tonde-api";
import type { Slot, SlotStatus, SlotGeneratePayload, SlotCreatePayload, SlotUpdatePayload } from "@/types/tonde";

/** Enveloppe standard du backend. */
interface Envelope<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface SlotQuery {
  date?: string;
  service_id?: string;
  status?: SlotStatus | "all";
}

/** Déwrappe l'enveloppe backend et renvoie les données ou une erreur. */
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

export async function listSlots(
  orgId: string,
  branchId: string,
  query: SlotQuery = {},
): Promise<{ ok: true; slots: Slot[] } | { ok: false; message: string }> {
  const params = new URLSearchParams();
  if (query.date) params.set("date", query.date);
  if (query.service_id) params.set("service_id", query.service_id);
  if (query.status && query.status !== "all") params.set("status", query.status);
  const qs = params.toString();
  const result = await tondeApi<Slot[]>(
    `/organizations/${orgId}/branches/${branchId}/slots${qs ? `?${qs}` : ""}`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<Slot[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, slots: unwrapped.data };
}

export async function createSlot(
  orgId: string,
  branchId: string,
  payload: SlotCreatePayload,
): Promise<{ ok: true; slot: Slot } | { ok: false; message: string }> {
  const result = await tondeApi<Slot>(
    `/organizations/${orgId}/branches/${branchId}/slots`,
    { method: "POST", body: payload, token: sessionToken() },
  );
  const unwrapped = unwrap<Slot>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, slot: unwrapped.data };
}

export async function generateSlots(
  orgId: string,
  branchId: string,
  payload: SlotGeneratePayload,
): Promise<{ ok: true; slots: Slot[] } | { ok: false; message: string }> {
  const result = await tondeApi<Slot[]>(
    `/organizations/${orgId}/branches/${branchId}/slots/generate`,
    { method: "POST", body: payload, token: sessionToken() },
  );
  const unwrapped = unwrap<Slot[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, slots: unwrapped.data };
}

export async function updateSlot(
  orgId: string,
  branchId: string,
  slotId: string,
  payload: SlotUpdatePayload,
): Promise<{ ok: true; slot: Slot } | { ok: false; message: string }> {
  const result = await tondeApi<Slot>(
    `/organizations/${orgId}/branches/${branchId}/slots/${slotId}`,
    { method: "PATCH", body: payload, token: sessionToken() },
  );
  const unwrapped = unwrap<Slot>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, slot: unwrapped.data };
}

export async function deleteSlot(
  orgId: string,
  branchId: string,
  slotId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const result = await tondeApi<{ success: boolean; message: string }>(
    `/organizations/${orgId}/branches/${branchId}/slots/${slotId}`,
    { method: "DELETE", token: sessionToken() },
  );
  if (!result.ok) return { ok: false, message: result.message ?? "Erreur réseau" };
  const env = result.data as Envelope<null>;
  if (env && env.success) return { ok: true };
  return { ok: false, message: env?.message ?? "Échec suppression" };
}

export async function getSlotAvailability(
  orgId: string,
  branchId: string,
  serviceId: string,
  date: string,
): Promise<{ ok: true; availability: AvailabilityRow[] } | { ok: false; message: string }> {
  const result = await tondeApi<AvailabilityRow[]>(
    `/organizations/${orgId}/branches/${branchId}/slots/availability?service_id=${encodeURIComponent(serviceId)}&date=${encodeURIComponent(date)}`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<AvailabilityRow[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, availability: unwrapped.data };
}

export interface AvailabilityRow {
  service_id: string;
  service_name: string;
  date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  booked_count: number;
  available: number;
  status: SlotStatus;
}
