/**
 * Service API — RBAC (lot B, tâche RBAC web).
 *
 * Alignement avec les endpoints backend (`app/routers/rbac.py`) :
 *   GET    /api/v1/organizations/{org}/modules
 *   PATCH  /api/v1/organizations/{org}/modules            (body: {module_id, enabled})
 *   GET    /api/v1/organizations/{org}/users
 *   POST   /api/v1/organizations/{org}/users
 *   GET    /api/v1/organizations/{org}/users/{user_id}
 *   PATCH  /api/v1/organizations/{org}/users/{user_id}
 *   DELETE /api/v1/organizations/{org}/users/{user_id}
 *   GET    /api/v1/organizations/{org}/users/me/permissions
 *   GET    /api/v1/organizations/{org}/users/{user_id}/permissions
 *   PUT    /api/v1/organizations/{org}/users/{user_id}/permissions
 */
import { tondeApi, sessionToken, type ApiResult } from "@/lib/tonde-api";

interface Envelope<T> {
  success: boolean;
  data: T;
  message: string;
}

export type UserRole =
  | "CLIENT"
  | "AGENT"
  | "SUPERVISEUR"
  | "ADMIN_AGENCE"
  | "ADMIN_ORG"
  | "SUPER_ADMIN";

export interface OrgModuleState {
  module_id: string;
  enabled: boolean;
}

export interface RbacUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  org_id: string;
  created_at?: string;
}

export interface RbacUserCreate {
  name: string;
  email: string;
  role: UserRole;
}

export interface RbacUserUpdate {
  name?: string;
  email?: string;
  role?: UserRole;
}

export interface ModulePermission {
  module_id: string;
  can_view: boolean;
  can_create: boolean;
  can_write: boolean;
  can_admin: boolean;
}

export interface PermissionsUpdate {
  permissions: Array<{
    module_id: string;
    can_view?: boolean;
    can_create?: boolean;
    can_write?: boolean;
    can_admin?: boolean;
  }>;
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

// ── Modules institution ─────────────────────────────────────────────────────

export async function listOrgModules(
  orgId: string,
): Promise<{ ok: true; modules: OrgModuleState[] } | { ok: false; message: string }> {
  const result = await tondeApi<OrgModuleState[]>(
    `/organizations/${orgId}/modules`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<OrgModuleState[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, modules: unwrapped.data };
}

export async function setOrgModule(
  orgId: string,
  moduleId: string,
  enabled: boolean,
): Promise<{ ok: true; module: OrgModuleState } | { ok: false; message: string }> {
  const result = await tondeApi<OrgModuleState>(
    `/organizations/${orgId}/modules`,
    { method: "PATCH", body: { module_id: moduleId, enabled }, token: sessionToken() },
  );
  const unwrapped = unwrap<OrgModuleState>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, module: unwrapped.data };
}

// ── Users ──────────────────────────────────────────────────────────────────

export async function listUsers(
  orgId: string,
): Promise<{ ok: true; users: RbacUser[] } | { ok: false; message: string }> {
  const result = await tondeApi<RbacUser[]>(
    `/organizations/${orgId}/users`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<RbacUser[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, users: unwrapped.data };
}

export async function createUser(
  orgId: string,
  payload: RbacUserCreate,
): Promise<{ ok: true; user: RbacUser } | { ok: false; message: string }> {
  const result = await tondeApi<RbacUser>(
    `/organizations/${orgId}/users`,
    { method: "POST", body: payload, token: sessionToken() },
  );
  const unwrapped = unwrap<RbacUser>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, user: unwrapped.data };
}

export async function updateUser(
  orgId: string,
  userId: string,
  payload: RbacUserUpdate,
): Promise<{ ok: true; user: RbacUser } | { ok: false; message: string }> {
  const result = await tondeApi<RbacUser>(
    `/organizations/${orgId}/users/${userId}`,
    { method: "PATCH", body: payload, token: sessionToken() },
  );
  const unwrapped = unwrap<RbacUser>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, user: unwrapped.data };
}

export async function deleteUser(
  orgId: string,
  userId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const result = await tondeApi<{ success: boolean; message: string }>(
    `/organizations/${orgId}/users/${userId}`,
    { method: "DELETE", token: sessionToken() },
  );
  if (!result.ok) return { ok: false, message: result.message ?? "Erreur réseau" };
  const env = result.data as Envelope<null>;
  if (env && env.success) return { ok: true };
  return { ok: false, message: env?.message ?? "Échec suppression" };
}

// ── Permissions ─────────────────────────────────────────────────────────────

export async function getUserPermissions(
  orgId: string,
  userId: string,
): Promise<{ ok: true; permissions: ModulePermission[] } | { ok: false; message: string }> {
  const result = await tondeApi<ModulePermission[]>(
    `/organizations/${orgId}/users/${userId}/permissions`,
    { method: "GET", token: sessionToken() },
  );
  const unwrapped = unwrap<ModulePermission[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, permissions: unwrapped.data };
}

export async function setUserPermissions(
  orgId: string,
  userId: string,
  payload: PermissionsUpdate,
): Promise<{ ok: true; permissions: ModulePermission[] } | { ok: false; message: string }> {
  const result = await tondeApi<ModulePermission[]>(
    `/organizations/${orgId}/users/${userId}/permissions`,
    { method: "PUT", body: payload, token: sessionToken() },
  );
  const unwrapped = unwrap<ModulePermission[]>(result);
  if (!unwrapped.ok) return unwrapped;
  return { ok: true, permissions: unwrapped.data };
}
