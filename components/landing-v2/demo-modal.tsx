"use client";

/**
 * Modale « ticket » de la landing v2, en deux modes :
 * - `demo` : demande de démo. Mêmes champs, mêmes règles (lib/demo-request) et même
 *   route (/api/demo-request) que la modale de la landing actuelle, qui reste inchangée ;
 * - `contact` : « Nous contacter », message commercial ou support, envoyé à la même
 *   route avec `kind: "contact"`.
 *
 * Une colonne : talon perforé (N° B-042 · DÉMO), champs en lignes, un seul écran.
 * À l'envoi, un tampon « RÉSERVÉ » (ou « TRANSMIS ») claque sur le ticket.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, ChevronDown, Loader2, X } from "lucide-react";
import {
  contactSubjects,
  countries,
  isFreeEmail,
  networkSizes,
  sectorOptions,
  timelines,
  validateContactRequest,
  validateDemoRequest,
  volumes,
  type ContactField,
  type ContactSubject,
  type CountryCode,
  type DemoField,
} from "@/lib/demo-request";
import { EASE } from "@/components/landing-v2/primitives";

/* ────────────────────────────────────────────────────────────────────────
   Contexte : n'importe quel bouton de la page peut ouvrir la modale
   ──────────────────────────────────────────────────────────────────────── */

type Mode = "demo" | "contact";

type OpenOptions = {
  /** « demo » (par défaut) ou « contact » (Nous contacter). */
  mode?: Mode;
  /** Mode démo : slug du secteur à présélectionner (ex. « banques »). */
  sector?: string;
  /** Mode contact : sujet à présélectionner. */
  subject?: ContactSubject;
  /** Bouton d'origine, transmis avec la demande. */
  source?: string;
};

const DemoContext = createContext<{ open: (options?: OpenOptions) => void } | null>(null);

export function useDemoRequest() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemoRequest doit être utilisé dans <DemoRequestProvider> (landing v2).");
  return context;
}

export function DemoRequestProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<OpenOptions | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((next: OpenOptions = {}) => {
    triggerRef.current = document.activeElement as HTMLElement | null;
    setOptions(next);
  }, []);

  const close = useCallback(() => {
    setOptions(null);
    // Rendre le focus au bouton d'origine, une fois la modale démontée
    window.setTimeout(() => triggerRef.current?.focus?.(), 0);
  }, []);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <DemoContext.Provider value={value}>
      {children}
      <AnimatePresence>{options && <TicketModal key="demo" options={options} onClose={close} />}</AnimatePresence>
    </DemoContext.Provider>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Textes par mode
   ──────────────────────────────────────────────────────────────────────── */

const COPY = {
  demo: {
    series: "B-042",
    tag: "DÉMO",
    stamp: "RÉSERVÉ",
    title: "Planifier une démo",
    desc: "30\u00a0minutes avec notre équipe, sur vos propres cas d'usage.",
    sentTitle: "Demande bien reçue\u00a0!",
    sentDesc: "Merci, votre demande est enregistrée.",
    submit: "Planifier ma démo",
  },
  contact: {
    series: "C-017",
    tag: "CONTACT",
    stamp: "TRANSMIS",
    title: "Nous contacter",
    desc: "Une question commerciale ou un besoin de support\u00a0? Écrivez-nous.",
    sentTitle: "Message bien reçu\u00a0!",
    sentDesc: "Merci, votre message est enregistré.",
    submit: "Envoyer le message",
  },
} as const;

const NETWORK_ERROR = "Connexion impossible. Vérifiez votre réseau puis réessayez.";

/** Lignes du récapitulatif affiché sous le tampon. */
type Sent = { lead: ReactNode; rows: [string, string | undefined][] };

/* ────────────────────────────────────────────────────────────────────────
   Modale
   ──────────────────────────────────────────────────────────────────────── */

function TicketModal({ options, onClose }: { options: OpenOptions; onClose: () => void }) {
  const mode: Mode = options.mode ?? "demo";
  const copy = COPY[mode];
  const uid = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);

  // Échap, blocage du scroll, piège à focus
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), a[href]'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [busy, onClose]);

  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div className="t2-dm" data-mode={mode}>
      <motion.div
        className="t2-dm-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={() => !busy && onClose()}
        aria-hidden="true"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="t2-dm-panel"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {/* Talon : numéro du ticket, puis la ligne de perforation */}
        <div className="t2-dm-stub">
          <p className="t2-dm-ticket">
            <span>N°</span>
            <b>{copy.series}</b>
            <span aria-hidden="true">·</span>
            <span>{copy.tag}</span>
          </p>
          <button type="button" className="t2-dm-close" onClick={onClose} disabled={busy} aria-label="Fermer le formulaire">
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="t2-dm-head">
          <h2 id={titleId} className="t2-dm-title">
            {sent ? copy.sentTitle : copy.title}
          </h2>
          <p id={descId} className="t2-dm-desc">
            {sent ? copy.sentDesc : copy.desc}
          </p>
        </div>

        {sent ? (
          <SentView series={copy.series} stamp={copy.stamp} sent={sent} onClose={onClose} />
        ) : mode === "contact" ? (
          <ContactForm uid={uid} options={options} submitLabel={copy.submit} onBusy={setBusy} onSent={setSent} />
        ) : (
          <DemoForm uid={uid} options={options} submitLabel={copy.submit} onBusy={setBusy} onSent={setSent} />
        )}
      </motion.div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Briques communes
   ──────────────────────────────────────────────────────────────────────── */

type FormProps = {
  uid: string;
  options: OpenOptions;
  submitLabel: string;
  onBusy: (busy: boolean) => void;
  onSent: (sent: Sent) => void;
};

type SendResult<F extends string> =
  | { ok: true }
  | { ok: false; errors: Partial<Record<F, string>> }
  | { ok: false; message: string };

async function send<F extends string>(body: Record<string, unknown>): Promise<SendResult<F>> {
  try {
    const response = await fetch("/api/demo-request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      errors?: Partial<Record<F, string>>;
    };
    if (response.status === 422 && data.errors) return { ok: false, errors: data.errors };
    if (!response.ok || !data.ok) return { ok: false, message: data.error || NETWORK_ERROR };
    return { ok: true };
  } catch {
    return { ok: false, message: NETWORK_ERROR };
  }
}

/** Place le focus sur le premier champ en erreur, une fois les erreurs affichées. */
function useFocusInvalid(formRef: RefObject<HTMLFormElement | null>) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!tick) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [tick, formRef]);
  return useCallback(() => setTick((value) => value + 1), []);
}

/** Une ligne du ticket : étiquette en mono à gauche, champ à droite. */
function Row({
  label,
  htmlFor,
  labelId,
  optional,
  error,
  errorId,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  labelId?: string;
  optional?: boolean;
  error?: string;
  errorId: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const text = (
    <>
      {label}
      {optional && <small>Facultatif</small>}
    </>
  );
  return (
    <div className="t2-dm-row" data-invalid={error ? "true" : undefined}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="t2-dm-label">
          {text}
        </label>
      ) : (
        <p id={labelId} className="t2-dm-label">
          {text}
        </p>
      )}
      <div className="t2-dm-control">
        {children}
        {error ? (
          <p id={errorId} className="t2-dm-error">
            {error}
          </p>
        ) : (
          hint
        )}
      </div>
    </div>
  );
}

function Select({
  id,
  value,
  onChange,
  error,
  errorId,
  placeholder,
  options,
  label,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  errorId?: string;
  placeholder?: string;
  options: readonly { value: string; label: string }[];
  label?: string;
}) {
  return (
    <div className="t2-dm-select">
      <select
        id={id}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="t2-dm-input"
        data-empty={value ? undefined : "true"}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" />
    </div>
  );
}

/** Choix unique en pastilles (volume, sujet). */
function Choices({
  name,
  labelledBy,
  options,
  value,
  onChange,
  error,
  errorId,
}: {
  name: string;
  labelledBy: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  errorId: string;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="t2-dm-choices">
      {options.map((option) => {
        const checked = value === option.value;
        return (
          <label key={option.value} className="t2-dm-choice" data-checked={checked ? "true" : undefined}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
            />
            <span>{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}

/** Champ piège anti-robots, invisible et hors tabulation. */
function Trap({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="t2-dm-trap" aria-hidden="true">
      <label>
        Site web
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

function Foot({ busy, error, submitLabel }: { busy: boolean; error: string; submitLabel: string }) {
  return (
    <div className="t2-dm-foot">
      {error && (
        <p role="alert" className="t2-dm-alert">
          <AlertTriangle aria-hidden="true" />
          {error}
        </p>
      )}
      <div className="t2-dm-actions">
        <span className="t2-dm-meta">Réponse sous 24&nbsp;h ouvrées</span>
        <button type="submit" className="t2-btn t2-btn--solid t2-dm-submit" disabled={busy} aria-busy={busy}>
          {busy ? (
            <>
              <Loader2 className="t2-dm-spin" aria-hidden="true" />
              Envoi en cours…
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Mode démo
   ──────────────────────────────────────────────────────────────────────── */

type DemoValues = {
  fullName: string;
  email: string;
  country: CountryCode;
  phone: string;
  organization: string;
  sector: string;
  networkSize: string;
  volume: string;
  timeline: string;
  website: string;
};

function DemoForm({ uid, options, submitLabel, onBusy, onSent }: FormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const focusInvalid = useFocusInvalid(formRef);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState<Partial<Record<DemoField, string>>>({});
  const [values, setValues] = useState<DemoValues>(() => ({
    fullName: "",
    email: "",
    country: "BI",
    phone: "",
    organization: "",
    sector: sectorOptions.some((o) => o.value === options.sector) ? options.sector! : "",
    networkSize: "",
    volume: "",
    timeline: "",
    website: "",
  }));

  const id = (name: string) => `${uid}-${name}`;
  const errorId = (name: DemoField) => `${uid}-${name}-error`;
  const country = countries.find((c) => c.code === values.country)!;

  const set = <K extends keyof DemoValues>(key: K, value: DemoValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
    if (serverError) setServerError("");
  };

  const payload = () => ({
    fullName: values.fullName,
    email: values.email,
    country: values.country,
    phone: values.phone,
    organization: values.organization,
    sector: values.sector,
    networkSize: values.networkSize,
    volume: values.volume || undefined,
    timeline: values.timeline || undefined,
    source: options.source,
  });

  const submit = async () => {
    const checked = validateDemoRequest(payload());
    if (!checked.success) {
      setErrors(checked.errors);
      focusInvalid();
      return;
    }

    setBusy(true);
    onBusy(true);
    setServerError("");
    const result = await send<DemoField>({ ...payload(), website: values.website });
    setBusy(false);
    onBusy(false);

    if (result.ok) {
      onSent({
        lead: (
          <>
            Un ingénieur avant-vente TONDE vous recontacte <b>sous 24&nbsp;heures ouvrées.</b>
          </>
        ),
        rows: [
          ["Contact", values.fullName],
          ["Organisation", values.organization],
          ["Secteur", sectorOptions.find((o) => o.value === values.sector)?.label],
          ["E-mail", values.email],
        ],
      });
    } else if ("errors" in result) {
      setErrors(result.errors);
      focusInvalid();
    } else {
      setServerError(result.message);
    }
  };

  const invalid = (field: DemoField) => (errors[field] ? true : undefined);
  const describedBy = (field: DemoField) => (errors[field] ? errorId(field) : undefined);

  const emailHint =
    values.email.includes("@") && isFreeEmail(values.email) ? (
      <p className="t2-dm-hint t2-dm-hint--warn">
        <AlertTriangle aria-hidden="true" />
        Privilégiez votre adresse institutionnelle (ex. prenom.nom@brb.bi)&nbsp;: votre demande sera traitée plus vite.
      </p>
    ) : undefined;

  return (
    <form
      ref={formRef}
      noValidate
      className="t2-dm-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="t2-dm-body">
      <fieldset className="t2-dm-fieldset" disabled={busy}>
        <legend className="sr-only">Vos coordonnées et votre institution</legend>

        <Row label="Nom et prénom" htmlFor={id("fullName")} error={errors.fullName} errorId={errorId("fullName")}>
          <input
            id={id("fullName")}
            className="t2-dm-input"
            autoFocus
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            placeholder="Thierry Ndayishimiye"
            aria-invalid={invalid("fullName")}
            aria-describedby={describedBy("fullName")}
          />
        </Row>

        <Row label="E-mail pro" htmlFor={id("email")} error={errors.email} errorId={errorId("email")} hint={emailHint}>
          <input
            id={id("email")}
            className="t2-dm-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="prenom.nom@institution.bi"
            aria-invalid={invalid("email")}
            aria-describedby={describedBy("email")}
          />
        </Row>

        <Row label="Téléphone" htmlFor={id("phone")} error={errors.phone} errorId={errorId("phone")}>
          <div className="t2-dm-phone">
            <Select
              label="Indicatif pays"
              value={values.country}
              onChange={(v) => set("country", v as CountryCode)}
              options={countries.map((c) => ({ value: c.code, label: `${c.code} ${c.dial}` }))}
            />
            <input
              id={id("phone")}
              className="t2-dm-input t2-dm-num-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={values.phone}
              onChange={(e) => set("phone", e.target.value.replace(/[^\d\s]/g, ""))}
              placeholder={country.placeholder}
              aria-invalid={invalid("phone")}
              aria-describedby={describedBy("phone")}
            />
          </div>
        </Row>

        <Row label="Organisation" htmlFor={id("organization")} error={errors.organization} errorId={errorId("organization")}>
          <input
            id={id("organization")}
            className="t2-dm-input"
            autoComplete="organization"
            value={values.organization}
            onChange={(e) => set("organization", e.target.value)}
            placeholder="Banque Commerciale du Burundi"
            aria-invalid={invalid("organization")}
            aria-describedby={describedBy("organization")}
          />
        </Row>

        <Row label="Secteur" htmlFor={id("sector")} error={errors.sector} errorId={errorId("sector")}>
          <Select
            id={id("sector")}
            value={values.sector}
            onChange={(v) => set("sector", v)}
            error={errors.sector}
            errorId={errorId("sector")}
            placeholder="Choisir un secteur"
            options={sectorOptions}
          />
        </Row>

        <Row label="Réseau" htmlFor={id("networkSize")} error={errors.networkSize} errorId={errorId("networkSize")}>
          <Select
            id={id("networkSize")}
            value={values.networkSize}
            onChange={(v) => set("networkSize", v)}
            error={errors.networkSize}
            errorId={errorId("networkSize")}
            placeholder="Nombre d'agences ou de sites"
            options={networkSizes}
          />
        </Row>

        <Row label="Usagers / jour" labelId={id("volume-label")} optional error={errors.volume} errorId={errorId("volume")}>
          <Choices
            name={id("volume")}
            labelledBy={id("volume-label")}
            options={volumes}
            value={values.volume}
            onChange={(v) => set("volume", v)}
            error={errors.volume}
            errorId={errorId("volume")}
          />
        </Row>

        <Row label="Échéance" htmlFor={id("timeline")} optional error={errors.timeline} errorId={errorId("timeline")}>
          <Select
            id={id("timeline")}
            value={values.timeline}
            onChange={(v) => set("timeline", v)}
            error={errors.timeline}
            errorId={errorId("timeline")}
            placeholder={"Quand souhaitez-vous démarrer\u00a0?"}
            options={timelines}
          />
        </Row>

        <Trap value={values.website} onChange={(v) => set("website", v)} />
      </fieldset>
      </div>

      <Foot busy={busy} error={serverError} submitLabel={submitLabel} />
    </form>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Mode contact (« Nous contacter »)
   ──────────────────────────────────────────────────────────────────────── */

type ContactValues = {
  fullName: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  website: string;
};

function ContactForm({ uid, options, submitLabel, onBusy, onSent }: FormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const focusInvalid = useFocusInvalid(formRef);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [values, setValues] = useState<ContactValues>(() => ({
    fullName: "",
    email: "",
    organization: "",
    subject: options.subject ?? "",
    message: "",
    website: "",
  }));

  const id = (name: string) => `${uid}-c-${name}`;
  const errorId = (name: ContactField) => `${uid}-c-${name}-error`;

  const set = <K extends keyof ContactValues>(key: K, value: ContactValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
    if (serverError) setServerError("");
  };

  const payload = () => ({
    kind: "contact" as const,
    fullName: values.fullName,
    email: values.email,
    organization: values.organization,
    subject: values.subject,
    message: values.message,
    source: options.source,
  });

  const submit = async () => {
    const checked = validateContactRequest(payload());
    if (!checked.success) {
      setErrors(checked.errors);
      focusInvalid();
      return;
    }

    setBusy(true);
    onBusy(true);
    setServerError("");
    const result = await send<ContactField>({ ...payload(), website: values.website });
    setBusy(false);
    onBusy(false);

    if (result.ok) {
      const subject = contactSubjects.find((s) => s.value === values.subject);
      onSent({
        lead: (
          <>
            Notre équipe {values.subject === "support" ? "support" : "commerciale"} vous répond{" "}
            <b>sous 24&nbsp;heures ouvrées.</b>
          </>
        ),
        rows: [
          ["Contact", values.fullName],
          ["Organisation", values.organization],
          ["Sujet", subject?.label],
          ["E-mail", values.email],
        ],
      });
    } else if ("errors" in result) {
      setErrors(result.errors);
      focusInvalid();
    } else {
      setServerError(result.message);
    }
  };

  const invalid = (field: ContactField) => (errors[field] ? true : undefined);
  const describedBy = (field: ContactField) => (errors[field] ? errorId(field) : undefined);

  return (
    <form
      ref={formRef}
      noValidate
      className="t2-dm-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="t2-dm-body">
      <fieldset className="t2-dm-fieldset" disabled={busy}>
        <legend className="sr-only">Votre message</legend>

        <Row label="Sujet" labelId={id("subject-label")} error={errors.subject} errorId={errorId("subject")}>
          <Choices
            name={id("subject")}
            labelledBy={id("subject-label")}
            options={contactSubjects}
            value={values.subject}
            onChange={(v) => set("subject", v)}
            error={errors.subject}
            errorId={errorId("subject")}
          />
        </Row>

        <Row label="Nom et prénom" htmlFor={id("fullName")} error={errors.fullName} errorId={errorId("fullName")}>
          <input
            id={id("fullName")}
            className="t2-dm-input"
            autoFocus
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            placeholder="Thierry Ndayishimiye"
            aria-invalid={invalid("fullName")}
            aria-describedby={describedBy("fullName")}
          />
        </Row>

        <Row label="E-mail" htmlFor={id("email")} error={errors.email} errorId={errorId("email")}>
          <input
            id={id("email")}
            className="t2-dm-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="prenom.nom@institution.bi"
            aria-invalid={invalid("email")}
            aria-describedby={describedBy("email")}
          />
        </Row>

        <Row
          label="Organisation"
          htmlFor={id("organization")}
          optional
          error={errors.organization}
          errorId={errorId("organization")}
        >
          <input
            id={id("organization")}
            className="t2-dm-input"
            autoComplete="organization"
            value={values.organization}
            onChange={(e) => set("organization", e.target.value)}
            placeholder="Banque Commerciale du Burundi"
            aria-invalid={invalid("organization")}
            aria-describedby={describedBy("organization")}
          />
        </Row>

        <Row label="Message" htmlFor={id("message")} error={errors.message} errorId={errorId("message")}>
          <textarea
            id={id("message")}
            className="t2-dm-input t2-dm-textarea"
            rows={4}
            maxLength={2000}
            value={values.message}
            onChange={(e) => set("message", e.target.value)}
            placeholder={
              values.subject === "support"
                ? "Décrivez le problème rencontré et l'agence concernée."
                : "Votre projet, vos sites, vos questions."
            }
            aria-invalid={invalid("message")}
            aria-describedby={describedBy("message")}
          />
        </Row>

        <Trap value={values.website} onChange={(v) => set("website", v)} />
      </fieldset>
      </div>

      <Foot busy={busy} error={serverError} submitLabel={submitLabel} />
    </form>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Envoi réussi : le tampon claque sur le ticket
   ──────────────────────────────────────────────────────────────────────── */

function SentView({
  series,
  stamp,
  sent,
  onClose,
}: {
  series: string;
  stamp: string;
  sent: Sent;
  onClose: () => void;
}) {
  const date = useMemo(() => new Date().toLocaleDateString("fr-FR"), []);
  return (
    <div className="t2-dm-sent" role="status" aria-live="polite">
      {/* Le ticket encaisse le coup quand le tampon tombe */}
      <motion.div
        className="t2-dm-sent-card"
        animate={{ y: [0, 0, 5, 0] }}
        transition={{ duration: 0.6, times: [0, 0.5, 0.62, 1], ease: "easeOut" }}
      >
        <div className="t2-dm-stamp-wrap" aria-hidden="true">
          <motion.span
            className="t2-dm-stamp"
            initial={{ opacity: 0, scale: 2.4, rotate: -16 }}
            animate={{ opacity: [0, 1, 1], scale: [2.4, 0.92, 1], rotate: [-16, -8, -8] }}
            transition={{ duration: 0.42, times: [0, 0.72, 1], ease: ["easeIn", "easeOut"] }}
          >
            <b>{stamp}</b>
            <small>
              {series} · {date}
            </small>
          </motion.span>
        </div>

        <p className="t2-dm-sent-lead">{sent.lead}</p>

        <dl>
          {sent.rows
            .filter(([, value]) => value)
            .map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      </motion.div>

      <button type="button" autoFocus onClick={onClose} className="t2-btn t2-btn--ghost t2-dm-done">
        Fermer
      </button>
    </div>
  );
}
