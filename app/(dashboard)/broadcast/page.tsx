"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Info,
  Loader2,
  Megaphone,
  Send,
  Smartphone,
  Trash2,
  Tv,
} from "lucide-react";

import {
  BROADCAST_MAX_LENGTH,
  BROADCAST_TTL_OPTIONS,
  clearBroadcast,
  fetchBroadcast,
  isActive,
  sendBroadcast,
  type AgencyBroadcast,
  type BroadcastLevel,
} from "@/lib/broadcast";
import { useTondeStore } from "@/store/tonde-store";

const LEVELS: { value: BroadcastLevel; label: string; hint: string; color: string; Icon: typeof Info }[] = [
  { value: "info", label: "Information", hint: "Horaires, rappel de documents…", color: "#0ea5e9", Icon: Info },
  { value: "warning", label: "Attention", hint: "Guichet fermé, ralentissement…", color: "#d97706", Icon: AlertTriangle },
  { value: "urgent", label: "Urgent", hint: "Coupure, évacuation, fermeture.", color: "#e11d48", Icon: Megaphone },
];

const TEMPLATES = [
  "Le guichet 2 ferme à 15 h. Les tickets en attente seront servis aux autres guichets.",
  "Coupure réseau en cours : le service reprend dans quelques minutes, gardez votre ticket.",
  "Munissez-vous d’une pièce d’identité avant de vous présenter au guichet.",
];

const ERRORS: Record<string, string> = {
  RATE_LIMITED: "Trop de messages en peu de temps. Patientez une minute.",
  HTTP_403: "Votre rôle ne permet pas de diffuser dans cette agence (superviseur au minimum).",
  HTTP_404: "Agence introuvable pour votre organisation.",
  HTTP_422: "Message refusé : 1 à 280 caractères, durée de 5 à 720 minutes.",
};

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

/**
 * Message de l'agence à sa salle d'attente.
 *
 * Ce que le personnel annonçait à voix haute, et que le client parti attendre
 * dehors n'entendait pas : le message arrive sur l'application de chaque
 * client en file dans l'agence (bandeau sur son ticket) et sur l'écran TV.
 * Un seul message à la fois par agence ; il expire de lui-même.
 */
export default function BroadcastPage() {
  const { organization, branches, activeBranch, setActiveBranchId } = useTondeStore();
  const [text, setText] = useState("");
  const [level, setLevel] = useState<BroadcastLevel>("info");
  const [ttl, setTtl] = useState(60);
  const [current, setCurrent] = useState<AgencyBroadcast | null>(null);
  const [mode, setMode] = useState<"live" | "demo" | null>(null);
  const [busy, setBusy] = useState<"send" | "clear" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    const outcome = await fetchBroadcast(organization.id, activeBranch.id);
    if (outcome.mode === "error") {
      setError(ERRORS[outcome.code] ?? outcome.message ?? "Lecture du message impossible.");
      return;
    }
    setMode(outcome.mode);
    setCurrent(outcome.message);
  }, [organization.id, activeBranch.id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const value = text.trim();
    if (!value) {
      setError("Écrivez le message à diffuser.");
      return;
    }
    setBusy("send");
    const outcome = await sendBroadcast(organization.id, activeBranch.id, value, level, ttl);
    setBusy(null);
    if (outcome.mode === "error") {
      setError(ERRORS[outcome.code] ?? outcome.message ?? "La diffusion a échoué.");
      return;
    }
    setMode(outcome.mode);
    setCurrent(outcome.message);
    setText("");
    flash(
      outcome.mode === "live"
        ? "Message diffusé : les clients en file le voient maintenant."
        : "Démonstration : message affiché sur l’écran TV ouvert dans ce navigateur.",
    );
  };

  const remove = async () => {
    setError("");
    setBusy("clear");
    const outcome = await clearBroadcast(organization.id, activeBranch.id);
    setBusy(null);
    if (outcome.mode === "error") {
      setError(ERRORS[outcome.code] ?? outcome.message ?? "Le retrait a échoué.");
      return;
    }
    setCurrent(null);
    flash("Message retiré des téléphones et de l’écran TV.");
  };

  const selected = LEVELS.find((l) => l.value === level)!;
  const live = isActive(current) ? current : null;
  const preview = text.trim() || "Votre message apparaîtra ici, tel que les clients le verront.";

  return (
    <div className="p-5 sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="app-label">Salle d’attente</p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-brand-deep sm:text-3xl">Message de l’agence</h1>
          <p className="mt-1 text-xs text-brand-soil/60">
            Une annonce à tous les clients en file dans l’agence : sur leur téléphone, même loin du guichet, et sur
            l’écran TV.
          </p>
        </div>
        {notice && (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-full bg-brand-green/15 px-4 py-2 text-xs font-bold text-brand-green"
          >
            <Check size={14} />
            {notice}
          </div>
        )}
      </div>

      {mode === "demo" && (
        <p className="mt-4 rounded-xl border border-brand-forest/10 bg-brand-cream px-3.5 py-2.5 text-[11.5px] leading-6 text-brand-soil/60">
          Mode démonstration : le serveur TONDE n’est pas joignable depuis ce tableau de bord. Le message est relayé à
          l’écran{" "}
          <Link href="/tv" target="_blank" className="font-semibold text-brand-leaf underline">
            /tv
          </Link>{" "}
          ouvert dans ce navigateur. En production, il part par{" "}
          <code className="app-num">POST /organizations/{"{org}"}/branches/{"{agence}"}/broadcast</code>.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <form onSubmit={submit} className="app-surface space-y-5 p-6 lg:col-span-7">
          <div>
            <label htmlFor="branch" className="mb-1 block text-xs font-semibold text-brand-soil/75">
              Agence
            </label>
            <select
              id="branch"
              value={activeBranch.id}
              onChange={(e) => setActiveBranchId(e.target.value)}
              className="app-input"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {b.city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="message" className="text-xs font-semibold text-brand-soil/75">
                Message
              </label>
              <span
                className={`app-num text-[11px] ${
                  text.length > BROADCAST_MAX_LENGTH - 20 ? "font-bold text-[#e11d48]" : "text-brand-soil/50"
                }`}
              >
                {text.length}/{BROADCAST_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="message"
              rows={4}
              maxLength={BROADCAST_MAX_LENGTH}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ex. : Le guichet 2 ferme à 15 h."
              className="app-input resize-none"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {TEMPLATES.map((template) => (
                <button
                  key={template}
                  type="button"
                  onClick={() => setText(template)}
                  className="rounded-full border border-brand-forest/15 px-3 py-1 text-[11px] text-brand-soil/70 hover:border-brand-forest/40"
                >
                  {template.length > 42 ? `${template.slice(0, 42)}…` : template}
                </button>
              ))}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-brand-soil/75">Importance</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {LEVELS.map(({ value, label, hint, color, Icon }) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    level === value ? "ring-1" : "border-brand-forest/12 hover:border-brand-forest/35"
                  }`}
                  style={level === value ? { borderColor: color, boxShadow: `0 0 0 1px ${color}` } : undefined}
                >
                  <input
                    type="radio"
                    name="level"
                    value={value}
                    checked={level === value}
                    onChange={() => setLevel(value)}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color }}>
                    <Icon size={14} aria-hidden="true" /> {label}
                  </span>
                  <span className="mt-1 block text-[11px] text-brand-soil/55">{hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="ttl" className="mb-1 block text-xs font-semibold text-brand-soil/75">
              Affiché pendant
            </label>
            <select id="ttl" value={ttl} onChange={(e) => setTtl(Number(e.target.value))} className="app-input">
              {BROADCAST_TTL_OPTIONS.map((o) => (
                <option key={o.minutes} value={o.minutes}>
                  {o.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-brand-soil/50">
              Le message disparaît seul à l’échéance, y compris sur les téléphones hors ligne.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-[#f43f5e]/30 bg-[#f43f5e]/8 px-3.5 py-3 text-[13px] text-[#f43f5e]">
              {error}
            </p>
          )}

          <div className="flex justify-end border-t border-brand-forest/10 pt-4">
            <button type="submit" disabled={busy !== null} className="app-btn app-btn-primary" aria-busy={busy === "send"}>
              {busy === "send" ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {live ? "Remplacer le message" : "Diffuser"}
            </button>
          </div>
        </form>

        <div className="space-y-6 lg:col-span-5">
          <div className="app-surface p-6">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-brand-deep">
              <Smartphone size={17} className="text-brand-leaf" /> Aperçu sur le téléphone
            </h2>
            <div
              className="mt-4 flex gap-3 rounded-2xl p-4"
              style={{ background: `${selected.color}1f`, color: selected.color }}
            >
              <selected.Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-bold">
                  Message · {activeBranch.name} · {new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="mt-1 text-[13px] font-medium leading-6 text-brand-deep">{preview}</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-brand-soil/50">
              Affiché en tête du ticket et de l’accueil de l’application, lu par le lecteur d’écran.
            </p>
          </div>

          <div className="app-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-brand-deep">
                <Tv size={17} className="text-brand-leaf" /> En cours dans l’agence
              </h2>
              <Link href={`/tv?branch=${encodeURIComponent(activeBranch.id)}`} target="_blank" className="text-[11px] font-semibold text-brand-leaf hover:text-brand-forest">
                Ouvrir l’écran TV →
              </Link>
            </div>
            {live ? (
              <div className="mt-4 rounded-xl border border-brand-forest/12 p-4">
                <p className="text-[13px] font-medium leading-6 text-brand-deep">{live.message}</p>
                <p className="mt-2 text-[11px] text-brand-soil/55">
                  Envoyé à {timeOf(live.sent_at)} · visible jusqu’à {timeOf(live.expires_at)} ·{" "}
                  {LEVELS.find((l) => l.value === live.level)?.label}
                </p>
                <button
                  type="button"
                  onClick={remove}
                  disabled={busy !== null}
                  className="app-btn app-btn-outline mt-3"
                  aria-busy={busy === "clear"}
                >
                  {busy === "clear" ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  Retirer maintenant
                </button>
              </div>
            ) : (
              <p className="mt-4 text-[12.5px] text-brand-soil/55">Aucun message en cours pour cette agence.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
