import { NextResponse } from "next/server";

import {
  countries,
  isFreeEmail,
  onlyDigits,
  validateContactRequest,
  validateDemoRequest,
} from "@/lib/demo-request";

const MAX_BODY_BYTES = 10_000;

/**
 * Reçoit une demande de démo, ou un message de contact (`kind: "contact"`,
 * landing v2), la valide puis la transmet au webhook DEMO_REQUEST_WEBHOOK_URL
 * (Make, Zapier, n8n, Slack, Google Apps Script, CRM…). Le champ `kind` du
 * payload transmis (« demo » ou « contact ») permet de les aiguiller.
 *
 * Sans webhook configuré, la demande est validée mais n'est transmise nulle part :
 * la réponse le signale (`delivered: false`) et un avertissement est journalisé,
 * sans aucune donnée personnelle.
 */
export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Requête trop volumineuse." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Requête invalide." }, { status: 400 });
  }

  // Champ piège : invisible pour un humain, rempli par les robots.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ ok: true, delivered: false });
  }

  const isContact = Boolean(body && typeof body === "object" && (body as { kind?: unknown }).kind === "contact");

  if (isContact) {
    const parsed = validateContactRequest(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 422 });
    }
    return deliver({
      ...parsed.data,
      freeEmail: isFreeEmail(parsed.data.email),
      receivedAt: new Date().toISOString(),
    });
  }

  const parsed = validateDemoRequest(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 422 });
  }

  const data = parsed.data;
  const country = countries.find((c) => c.code === data.country)!;
  return deliver({
    kind: "demo",
    ...data,
    phone: `${country.dial}${onlyDigits(data.phone)}`,
    freeEmail: isFreeEmail(data.email),
    receivedAt: new Date().toISOString(),
  });
}

async function deliver(payload: Record<string, unknown>) {
  const webhook = process.env.DEMO_REQUEST_WEBHOOK_URL;
  if (!webhook) {
    console.warn("[demo-request] DEMO_REQUEST_WEBHOOK_URL non configurée : demande validée mais non transmise.");
    return NextResponse.json({ ok: true, delivered: false }, { status: 202 });
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Webhook ${response.status}`);
  } catch (error) {
    console.error("[demo-request] Échec de transmission au webhook :", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { ok: false, error: "La demande n’a pas pu être transmise. Réessayez ou écrivez à contact@tonde.app." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, delivered: true });
}
