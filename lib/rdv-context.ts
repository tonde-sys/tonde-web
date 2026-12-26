/**
 * Résolution du contexte backend réel pour les écrans Lot B (slots, règles, RDV).
 *
 * Le store du dashboard (`useTondeStore`) contient une organisation de démo
 * (`org-bcb-01`) et des agences (`id: "1"`). Quand un jeton de session existe
 * (`tonde:access_token`), on interroge `GET /auth/me` pour obtenir le vrai
 * `org_id` et les rattachements, puis on résout une agence réelle et ses
 * services. Sans jeton (ou serveur injoignable) : `connected = false` et les
 * pages restent en mode démo explicite, sans faux succès réseau.
 */
import { tondeApi, sessionToken } from "@/lib/tonde-api";

export interface BranchServiceOption {
  id: string;
  name: string;
}

export interface RdvContext {
  connected: boolean;
  orgId: string;
  branchId: string;
  branchName: string;
  orgName?: string;
  branches: { id: string; name: string }[];
  services: BranchServiceOption[];
  role?: string;
}

interface MePayload {
  id: string;
  org_id: string | null;
  role: string;
  memberships?: Array<{ org_id: string; branch_id: string | null; role: string }>;
}

function unwrapData<T>(raw: unknown): T | null {
  if (raw && typeof raw === "object" && "success" in raw) {
    const env = raw as { success: boolean; data?: T };
    return env.success && env.data !== undefined ? env.data : null;
  }
  return (raw as T) ?? null;
}

function toList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const v = value as { items?: unknown; results?: unknown };
    if (Array.isArray(v.items)) return v.items as T[];
    if (Array.isArray(v.results)) return v.results as T[];
  }
  return [];
}

export async function fetchBranchServices(branchId: string, token?: string | null): Promise<BranchServiceOption[]> {
  const result = await tondeApi<unknown>(`/branches/${branchId}/services`, {
    method: "GET",
    token: token ?? sessionToken(),
  });
  if (!result.ok) return [];
  const data = unwrapData<unknown>(result.data) ?? result.data;
  return toList<Record<string, unknown>>(data)
    .filter((s) => s && typeof s.id === "string" && typeof s.name === "string")
    .map((s) => ({ id: s.id as string, name: s.name as string }));
}

export async function resolveRdvContext(
  storeOrgId: string,
  storeBranchId: string,
  storeBranchName: string,
): Promise<RdvContext> {
  const token = sessionToken();
  const fallback: RdvContext = {
    connected: false,
    orgId: storeOrgId,
    branchId: storeBranchId,
    branchName: storeBranchName,
    branches: [],
    services: [],
  };
  if (!token) return fallback;

  const meRes = await tondeApi<unknown>("/auth/me", { method: "GET", token });
  if (!meRes.ok) return fallback;
  const me = unwrapData<MePayload>(meRes.data) ?? (meRes.data as unknown as MePayload);
  if (!me || typeof me.org_id === "undefined") return fallback;

  const memberships = Array.isArray(me.memberships) ? me.memberships : [];
  const overrideOrg =
    typeof window !== "undefined" ? window.localStorage.getItem("tonde:org_id") : null;
  const overrideBranch =
    typeof window !== "undefined" ? window.localStorage.getItem("tonde:branch_id") : null;

  const orgId =
    overrideOrg ||
    (me.org_id && me.org_id.length > 6 ? me.org_id : null) ||
    memberships[0]?.org_id ||
    storeOrgId;

  // Liste des agences (endpoint admin ; repli sur les memberships pour AGENT/SUPERVISOR).
  const branchesRes = await tondeApi<unknown>(`/organizations/${orgId}/branches?page_size=100`, {
    method: "GET",
    token,
  });
  const rawBranches = branchesRes.ok
    ? toList<{ id: string; name: string }>(unwrapData<unknown>(branchesRes.data) ?? branchesRes.data)
    : [];
  const branchesMap = new Map<string, string>();
  for (const b of rawBranches) {
    if (b && b.id) branchesMap.set(b.id, b.name || "Agence");
  }
  for (const m of memberships) {
    if (m.org_id === orgId && m.branch_id && !branchesMap.has(m.branch_id)) {
      branchesMap.set(m.branch_id, m.branch_id);
    }
  }
  const branches = Array.from(branchesMap.entries()).map(([id, name]) => ({ id, name }));

  let branchId =
    (overrideBranch && (branches.length === 0 || branches.some((b) => b.id === overrideBranch))
      ? overrideBranch
      : null) ||
    (branches.some((b) => b.id === storeBranchId) ? storeBranchId : null) ||
    memberships.find((m) => m.org_id === orgId && m.branch_id)?.branch_id ||
    branches[0]?.id ||
    storeBranchId;

  const branchName = branches.find((b) => b.id === branchId)?.name || storeBranchName;
  const services = await fetchBranchServices(branchId, token);

  return {
    connected: true,
    orgId,
    branchId,
    branchName,
    branches,
    services,
    role: me.role,
  };
}
