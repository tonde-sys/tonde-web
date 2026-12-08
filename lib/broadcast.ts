import { sessionToken, tondeApi, type ApiResult } from "@/lib/tonde-api";

/** Importance d'un message, comme côté backend et mobile. */
export type BroadcastLevel = "info" | "warning" | "urgent";

/** Message de l'agence à sa salle d'attente (contrat `broadcast_message`). */
export interface AgencyBroadcast {
  type?: "broadcast_message";
  id: string;
  agency_id: string;
  message: string;
  level: BroadcastLevel;
  sent_at: string;
  expires_at: string;
}

export const BROADCAST_MAX_LENGTH = 280;

export const BROADCAST_TTL_OPTIONS = [
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 60, label: "1 h" },
  { minutes: 120, label: "2 h" },
  { minutes: 240, label: "4 h" },
  { minutes: 720, label: "Journée (12 h)" },
] as const;

const path = (orgId: string, branchId: string) =>
  `/organizations/${encodeURIComponent(orgId)}/branches/${encodeURIComponent(branchId)}/broadcast`;

export function isActive(message: AgencyBroadcast | null, now = Date.now()) {
  return !!message && new Date(message.expires_at).getTime() > now;
}

// ── Relais de démonstration ────────────────────────────────────────────────
// Sans backend joignable, le message est gardé dans le navigateur et relayé
// aux autres onglets (écran /tv) par BroadcastChannel : la démo montre le même
// parcours que la production, où le relais est le WebSocket du serveur.

const CHANNEL = "tonde-broadcast";
const storageKey = (branchId: string) => `tonde:broadcast:${branchId}`;

export function readLocalBroadcast(branchId: string): AgencyBroadcast | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(branchId));
    const parsed = raw ? (JSON.parse(raw) as AgencyBroadcast) : null;
    return isActive(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function relay(branchId: string, message: AgencyBroadcast | null) {
  if (typeof window === "undefined") return;
  try {
    if (message) window.localStorage.setItem(storageKey(branchId), JSON.stringify(message));
    else window.localStorage.removeItem(storageKey(branchId));
  } catch {
    // Stockage indisponible (navigation privée) : le relais direct suffit.
  }
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage({ branchId, message });
    channel.close();
  } catch {
    // Navigateur sans BroadcastChannel.
  }
}

/** Écoute les messages relayés (écran TV). Retourne la fonction d'arrêt. */
export function subscribeBroadcast(
  listener: (branchId: string, message: AgencyBroadcast | null) => void,
): () => void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return () => {};
  }
  const channel = new BroadcastChannel(CHANNEL);
  channel.onmessage = (event: MessageEvent) => {
    const data = event.data as { branchId?: string; message?: AgencyBroadcast | null };
    if (data?.branchId) listener(data.branchId, data.message ?? null);
  };
  return () => channel.close();
}

// ── API ────────────────────────────────────────────────────────────────────

export type BroadcastOutcome =
  | { mode: "live"; message: AgencyBroadcast | null }
  | { mode: "demo"; message: AgencyBroadcast | null }
  | { mode: "error"; code: string; message: string };

function demoMessage(branchId: string, text: string, level: BroadcastLevel, ttl: number) {
  const now = new Date();
  return {
    type: "broadcast_message" as const,
    id: `demo-${now.getTime().toString(36)}`,
    agency_id: branchId,
    message: text,
    level,
    sent_at: now.toISOString(),
    expires_at: new Date(now.getTime() + ttl * 60_000).toISOString(),
  };
}

/** Le serveur est-il absent (démo) plutôt qu'en train de refuser ? */
const unreachable = (r: ApiResult<unknown>) =>
  !r.ok && (r.code === "NETWORK_UNAVAILABLE" || r.status === 401) && !sessionToken();

export async function sendBroadcast(
  orgId: string,
  branchId: string,
  text: string,
  level: BroadcastLevel,
  ttlMinutes: number,
): Promise<BroadcastOutcome> {
  const result = await tondeApi<AgencyBroadcast>(path(orgId, branchId), {
    method: "POST",
    body: { message: text, level, ttl_minutes: ttlMinutes },
    token: sessionToken(),
  });
  if (result.ok) {
    relay(branchId, result.data);
    return { mode: "live", message: result.data };
  }
  if (unreachable(result)) {
    const message = demoMessage(branchId, text, level, ttlMinutes);
    relay(branchId, message);
    return { mode: "demo", message };
  }
  return { mode: "error", code: result.code, message: result.message };
}

export async function fetchBroadcast(orgId: string, branchId: string): Promise<BroadcastOutcome> {
  const result = await tondeApi<{ data: AgencyBroadcast | null }>(path(orgId, branchId), {
    token: sessionToken(),
  });
  if (result.ok) return { mode: "live", message: result.data?.data ?? null };
  if (unreachable(result)) return { mode: "demo", message: readLocalBroadcast(branchId) };
  return { mode: "error", code: result.code, message: result.message };
}

export async function clearBroadcast(orgId: string, branchId: string): Promise<BroadcastOutcome> {
  const result = await tondeApi<unknown>(path(orgId, branchId), {
    method: "DELETE",
    token: sessionToken(),
  });
  if (result.ok || unreachable(result)) {
    relay(branchId, null);
    return { mode: result.ok ? "live" : "demo", message: null };
  }
  return { mode: "error", code: result.code, message: result.message };
}
