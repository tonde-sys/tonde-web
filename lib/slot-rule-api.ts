/**
 * Service API — règles de génération de créneaux (Lot B, Tâche 3).
 *
 * Endpoints (PR backend #27) :
 *   GET    /api/v1/organizations/{org}/branches/{br}/slot-rules
 *   POST   /api/v1/organizations/{org}/branches/{br}/slot-rules
 *   PATCH  /api/v1/organizations/{org}/branches/{br}/slot-rules/{rule_id}
 *   DELETE /api/v1/organizations/{org}/branches/{br}/slot-rules/{rule_id}
 */
import { tondeApi, sessionToken } from "@/lib/tonde-api";
import type {
  SlotRule,
  SlotRuleCreatePayload,
  SlotRuleUpdatePayload,
  SlotRuleType,
} from "@/types/tonde";

interface Envelope<T> {
  success: boolean;
  data: T;
  message?: string;
  closed_unbooked_slots?: number;
}

function unwrap<T>(
  result: Awaited<ReturnType<typeof tondeApi<T>>>,
): { ok: true; data: T; closedCount?: number; message?: string } | { ok: false; message: string } {
  if (!result.ok) {
    return { ok: false, message: result.message || "Le serveur a refusé l'opération" };
  }
  const body = result.data as unknown as Envelope<T>;
  if (body && typeof body === "object" && "success" in body) {
    if (body.success) {
      return { ok: true, data: body.data, closedCount: body.closed_unbooked_slots, message: body.message };
    }
    return { ok: false, message: body.message || "Échec métier" };
  }
  return { ok: true, data: result.data as T };
}

function basePath(orgId: string, branchId: string): string {
  return `/organizations/${orgId}/branches/${branchId}/slot-rules`;
}

export interface SlotRuleQuery {
  rule_type?: SlotRuleType | "all";
  start_date?: string;
  end_date?: string;
}

export async function listSlotRules(
  orgId: string,
  branchId: string,
  query: SlotRuleQuery = {},
): Promise<{ ok: true; rules: SlotRule[] } | { ok: false; message: string }> {
  const params = new URLSearchParams();
  if (query.rule_type && query.rule_type !== "all") params.set("rule_type", query.rule_type);
  if (query.start_date) params.set("start_date", query.start_date);
  if (query.end_date) params.set("end_date", query.end_date);
  const qs = params.toString();
  const res = unwrap(
    await tondeApi<SlotRule[]>(`${basePath(orgId, branchId)}${qs ? `?${qs}` : ""}`, {
      method: "GET",
      token: sessionToken(),
    }),
  );
  if (!res.ok) return res;
  return { ok: true, rules: Array.isArray(res.data) ? res.data : [] };
}

export async function createSlotRule(
  orgId: string,
  branchId: string,
  payload: SlotRuleCreatePayload,
): Promise<
  | { ok: true; rule: SlotRule; closedCount: number; message?: string }
  | { ok: false; message: string }
> {
  const res = unwrap(
    await tondeApi<SlotRule>(basePath(orgId, branchId), {
      method: "POST",
      body: payload,
      token: sessionToken(),
    }),
  );
  if (!res.ok) return res;
  return { ok: true, rule: res.data, closedCount: res.closedCount ?? 0, message: res.message };
}

export async function updateSlotRule(
  orgId: string,
  branchId: string,
  ruleId: string,
  payload: SlotRuleUpdatePayload,
): Promise<
  | { ok: true; rule: SlotRule; closedCount: number; message?: string }
  | { ok: false; message: string }
> {
  const res = unwrap(
    await tondeApi<SlotRule>(`${basePath(orgId, branchId)}/${ruleId}`, {
      method: "PATCH",
      body: payload,
      token: sessionToken(),
    }),
  );
  if (!res.ok) return res;
  return { ok: true, rule: res.data, closedCount: res.closedCount ?? 0, message: res.message };
}

export async function deleteSlotRule(
  orgId: string,
  branchId: string,
  ruleId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const res = unwrap(
    await tondeApi<{ deleted: boolean }>(`${basePath(orgId, branchId)}/${ruleId}`, {
      method: "DELETE",
      token: sessionToken(),
    }),
  );
  if (!res.ok) return { ok: false, message: res.message };
  return { ok: true };
}
