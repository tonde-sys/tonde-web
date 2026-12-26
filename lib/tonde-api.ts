import { getTondeEnv } from "@/lib/tonde-client";

/**
 * Appel HTTP vers le backend TONDE, avec le statut et le code métier.
 *
 * `tondeFetch` renvoie le corps JSON brut ; les écrans d'authentification et
 * de diffusion ont besoin de distinguer un refus (400/409, code métier) d'un
 * serveur injoignable — d'où ce petit utilitaire dédié.
 */
export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; code: string; message: string };

export async function tondeApi<T>(
  path: string,
  init: { method?: string; body?: unknown; token?: string | null; extraHeaders?: Record<string, string> } = {},
): Promise<ApiResult<T>> {
  const { apiUrl } = getTondeEnv();
  const headers = new Headers({ "Content-Type": "application/json" });
  if (init.token) headers.set("Authorization", `Bearer ${init.token}`);
  if (init.extraHeaders) {
    for (const [key, value] of Object.entries(init.extraHeaders)) {
      if (value) headers.set(key, value);
    }
  }
  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/v1${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      code: "NETWORK_UNAVAILABLE",
      message: "Le serveur TONDE est injoignable.",
    };
  }
  let json: unknown = null;
  try {
    json = await response.json();
  } catch {
    // Corps vide (204) ou non JSON.
  }
  if (response.ok) return { ok: true, status: response.status, data: json as T };

  const detail = (json as { detail?: unknown } | null)?.detail;
  if (detail && typeof detail === "object" && !Array.isArray(detail)) {
    const d = detail as { code?: string; message?: string };
    return {
      ok: false,
      status: response.status,
      code: d.code ?? `HTTP_${response.status}`,
      message: d.message ?? "",
    };
  }
  // Erreurs de validation FastAPI : liste d'objets `{msg}`.
  const message = Array.isArray(detail)
    ? detail.map((e) => (e as { msg?: string }).msg ?? "").filter(Boolean).join(" ")
    : typeof detail === "string"
      ? detail
      : "";
  return {
    ok: false,
    status: response.status,
    code: response.status === 429 ? "RATE_LIMITED" : `HTTP_${response.status}`,
    message,
  };
}

/** Jeton d'accès de la session web, s'il y en a une (démo : aucun). */
export function sessionToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("tonde:access_token");
  } catch {
    return null;
  }
}
