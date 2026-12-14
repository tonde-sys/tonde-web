"use client";

/**
 * Demande de démo, version landing v2 (thème sombre).
 * Mêmes champs, mêmes règles (lib/demo-request) et même route (/api/demo-request)
 * que la modale de la landing actuelle, qui reste inchangée.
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
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronDown,
  Loader2,
  SlidersHorizontal,
  Timer,
  X,
} from "lucide-react";
import {
  countries,
  isFreeEmail,
  networkSizes,
  sectorOptions,
  stepFields,
  timelines,
  validateDemoRequest,
  volumes,
  type CountryCode,
  type DemoField,
} from "@/lib/demo-request";
import { AppChip, EASE } from "@/components/landing-v2/primitives";

/* ────────────────────────────────────────────────────────────────────────
   Contexte : n'importe quel bouton de la page peut ouvrir le formulaire
   ──────────────────────────────────────────────────────────────────────── */

type OpenOptions = {
  /** Slug du secteur à présélectionner (ex. « banques »). */
  sector?: string;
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
      <AnimatePresence>{options && <DemoModal key="demo" options={options} onClose={close} />}</AnimatePresence>
    </DemoContext.Provider>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Champs
   ──────────────────────────────────────────────────────────────────────── */

type FormValues = {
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

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="t2-dm-label">
        {label}
        {optional && <span>Facultatif</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="t2-dm-error">
          {error}
        </p>
      ) : (
        hint
      )}
    </div>
  );
}

function Select({
  id,
  value,
  onChange,
  error,
  placeholder,
  options,
  label,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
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
        aria-describedby={error && id ? `${id}-error` : undefined}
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

/* ────────────────────────────────────────────────────────────────────────
   Modale
   ──────────────────────────────────────────────────────────────────────── */

const STEPS = [
  { title: "Vous", heading: "Vos coordonnées" },
  { title: "Institution", heading: "Votre institution" },
  { title: "Besoins", heading: "Volume et échéance" },
];

type Status = "idle" | "submitting" | "success" | "error";

function DemoModal({ options, onClose }: { options: OpenOptions; onClose: () => void }) {
  const uid = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState<Partial<Record<DemoField, string>>>({});
  const [values, setValues] = useState<FormValues>(() => ({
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
  const country = countries.find((c) => c.code === values.country)!;
  const isLast = step === STEPS.length - 1;
  const busy = status === "submitting";

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
    if (status === "error") setStatus("idle");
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

  /** Valide les champs d'une étape ; renvoie true si elle est complète. */
  const validateStep = (index: number) => {
    const result = validateDemoRequest(payload());
    const all: Partial<Record<DemoField, string>> = result.success ? {} : result.errors;
    const scoped = Object.fromEntries(
      stepFields[index].filter((field) => all[field]).map((field) => [field, all[field]])
    ) as Partial<Record<DemoField, string>>;
    setErrors(scoped);
    return Object.keys(scoped).length === 0;
  };

  const submit = async () => {
    // Revalide tout : une étape précédente a pu être modifiée
    for (let index = 0; index < STEPS.length; index += 1) {
      if (!validateStep(index)) {
        setStep(index);
        return;
      }
    }

    setStatus("submitting");
    setServerError("");
    try {
      const response = await fetch("/api/demo-request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload(), website: values.website }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Partial<Record<DemoField, string>>;
      };

      if (response.status === 422 && data.errors) {
        setErrors(data.errors);
        const firstStep = stepFields.findIndex((fields) => fields.some((field) => data.errors?.[field]));
        setStep(firstStep === -1 ? 0 : firstStep);
        setStatus("idle");
        return;
      }
      if (!response.ok || !data.ok) throw new Error(data.error);
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setServerError(
        error instanceof Error && error.message
          ? error.message
          : "Connexion impossible. Vérifiez votre réseau puis réessayez."
      );
    }
  };

  const next = () => {
    if (isLast) {
      void submit();
      return;
    }
    if (validateStep(step)) setStep(step + 1);
  };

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
        'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), a[href]'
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

  const emailHint =
    values.email.includes("@") && isFreeEmail(values.email) && !errors.email ? (
      <p className="t2-dm-hint t2-dm-hint--warn">
        <AlertTriangle aria-hidden="true" />
        Privilégiez votre adresse institutionnelle (ex. prenom.nom@brb.bi) : votre demande sera traitée plus vite.
      </p>
    ) : (
      <p className="t2-dm-hint">Votre adresse institutionnelle, par exemple @brb.bi ou @hopital.cd</p>
    );

  const invalid = (field: DemoField) => (errors[field] ? true : undefined);
  const describedBy = (field: DemoField) => (errors[field] ? `${id(field)}-error` : undefined);

  return (
    <div className="t2-dm">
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
        aria-labelledby={id("title")}
        aria-describedby={id("desc")}
        className="t2-dm-panel"
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <Aside />

        <div className="t2-dm-main">
          <div className="t2-dm-head">
            <div>
              <span className="t2-dm-kicker">Démo personnalisée</span>
              <h2 id={id("title")} className="t2-dm-title">
                {status === "success" ? "Demande bien reçue !" : "Réserver une démo TONDE"}
              </h2>
              <p id={id("desc")} className="t2-dm-desc">
                {status === "success"
                  ? "Merci, votre demande est enregistrée."
                  : "30 minutes avec notre équipe, sur vos propres cas d'usage."}
              </p>
            </div>
            <button type="button" className="t2-dm-close" onClick={onClose} disabled={busy} aria-label="Fermer le formulaire">
              <X aria-hidden="true" />
            </button>
          </div>

          {status === "success" ? (
            <Success values={values} onClose={onClose} />
          ) : (
            <form
              noValidate
              className="t2-dm-form"
              onSubmit={(event) => {
                event.preventDefault();
                next();
              }}
            >
              <ol className="t2-dm-steps" aria-label="Étapes du formulaire">
                {STEPS.map((item, index) => {
                  const done = index < step;
                  const current = index === step;
                  return (
                    <li
                      key={item.title}
                      aria-current={current ? "step" : undefined}
                      data-state={done ? "done" : current ? "current" : "todo"}
                    >
                      <span className="t2-dm-bar">
                        <motion.i
                          initial={false}
                          animate={{ scaleX: done || current ? 1 : 0 }}
                          transition={{ duration: 0.45, ease: EASE }}
                        />
                      </span>
                      <span className="t2-dm-step">
                        {done ? <Check aria-hidden="true" /> : <span className="t2-dm-num">0{index + 1}</span>}
                        {item.title}
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="t2-dm-fields">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.fieldset
                    key={step}
                    className="t2-dm-fieldset"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    disabled={busy}
                  >
                    <legend className="t2-dm-legend">{STEPS[step].heading}</legend>

                    <div className="t2-dm-grid">
                      {step === 0 && (
                        <>
                          <Field id={id("fullName")} label="Nom et prénom" error={errors.fullName}>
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
                          </Field>

                          <Field id={id("email")} label="E-mail professionnel" error={errors.email} hint={emailHint}>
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
                          </Field>

                          <Field id={id("phone")} label="Téléphone / WhatsApp" error={errors.phone}>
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
                          </Field>
                        </>
                      )}

                      {step === 1 && (
                        <>
                          <Field id={id("organization")} label="Nom de l'organisation" error={errors.organization}>
                            <input
                              id={id("organization")}
                              className="t2-dm-input"
                              autoFocus
                              autoComplete="organization"
                              value={values.organization}
                              onChange={(e) => set("organization", e.target.value)}
                              placeholder="Banque Commerciale du Burundi"
                              aria-invalid={invalid("organization")}
                              aria-describedby={describedBy("organization")}
                            />
                          </Field>

                          <Field id={id("sector")} label="Secteur d'activité" error={errors.sector}>
                            <Select
                              id={id("sector")}
                              value={values.sector}
                              onChange={(v) => set("sector", v)}
                              error={errors.sector}
                              placeholder="Choisir un secteur"
                              options={sectorOptions}
                            />
                          </Field>

                          <Field id={id("networkSize")} label="Taille du réseau" error={errors.networkSize}>
                            <Select
                              id={id("networkSize")}
                              value={values.networkSize}
                              onChange={(v) => set("networkSize", v)}
                              error={errors.networkSize}
                              placeholder="Nombre d'agences ou de sites"
                              options={networkSizes}
                            />
                          </Field>
                        </>
                      )}

                      {step === 2 && (
                        <>
                          <p className="t2-dm-note">
                            Facultatif, mais ces deux réponses nous permettent de préparer une démo à votre échelle.
                          </p>

                          <div role="radiogroup" aria-labelledby={id("volume-label")}>
                            <p id={id("volume-label")} className="t2-dm-label">
                              Volume estimé d&apos;usagers par jour
                            </p>
                            <div className="t2-dm-radios">
                              {volumes.map((option, index) => {
                                const checked = values.volume === option.value;
                                return (
                                  <label key={option.value} className="t2-dm-radio" data-checked={checked ? "true" : undefined}>
                                    <input
                                      type="radio"
                                      name={id("volume")}
                                      value={option.value}
                                      checked={checked}
                                      autoFocus={index === 0}
                                      onChange={() => set("volume", option.value)}
                                    />
                                    <span>{option.label}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          <Field id={id("timeline")} label="Échéance du projet" optional>
                            <Select
                              id={id("timeline")}
                              value={values.timeline}
                              onChange={(v) => set("timeline", v)}
                              placeholder="Quand souhaitez-vous démarrer ?"
                              options={timelines}
                            />
                          </Field>
                        </>
                      )}
                    </div>

                    {/* Champ piège anti-robots, invisible et hors tabulation */}
                    <div className="t2-dm-trap" aria-hidden="true">
                      <label>
                        Site web
                        <input
                          tabIndex={-1}
                          autoComplete="off"
                          value={values.website}
                          onChange={(e) => set("website", e.target.value)}
                        />
                      </label>
                    </div>
                  </motion.fieldset>
                </AnimatePresence>
              </div>

              <div className="t2-dm-foot">
                {status === "error" && (
                  <p role="alert" className="t2-dm-alert">
                    <AlertTriangle aria-hidden="true" />
                    {serverError}
                  </p>
                )}
                <div className="t2-dm-actions">
                  {step > 0 ? (
                    <button type="button" className="t2-dm-back" onClick={() => setStep(step - 1)} disabled={busy}>
                      <ArrowLeft aria-hidden="true" />
                      Retour
                    </button>
                  ) : (
                    <span className="t2-dm-count">Étape 1 sur 3</span>
                  )}

                  <button type="submit" className="t2-btn t2-btn--primary t2-dm-submit" disabled={busy} aria-busy={busy}>
                    {busy ? (
                      <>
                        <Loader2 className="t2-dm-spin" aria-hidden="true" />
                        Envoi en cours…
                      </>
                    ) : isLast ? (
                      <>
                        Planifier ma démo
                        <ArrowRight aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Continuer
                        <ArrowRight aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Panneau de gauche : la promesse de la démo (masqué sur petit écran)
   ──────────────────────────────────────────────────────────────────────── */

const PROMISES = [
  { icon: Timer, title: "30 minutes", body: "Démo guidée, sans engagement." },
  { icon: SlidersHorizontal, title: "Sur mesure", body: "Scénarios adaptés à votre institution." },
  { icon: CheckCheck, title: "Réponse sous 24 h", body: "Par e-mail ou WhatsApp." },
];

/** Petite sphère en fil de fer, écho du fond de la page. */
function Globe() {
  return (
    <svg className="t2-dm-globe" viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="t2-dm-globe-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.5" stopColor="#3b4fde" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <g stroke="url(#t2-dm-globe-grad)" strokeWidth="1">
        <circle cx="100" cy="100" r="92" />
        {[20, 44, 66, 84].map((rx) => (
          <ellipse key={`m${rx}`} cx="100" cy="100" rx={rx} ry="92" />
        ))}
        {[-60, -30, 0, 30, 60].map((y) => (
          <ellipse key={`p${y}`} cx="100" cy={100 + y} rx={Math.sqrt(92 * 92 - y * y)} ry={Math.sqrt(92 * 92 - y * y) * 0.18} />
        ))}
      </g>
    </svg>
  );
}

function Aside() {
  return (
    <aside className="t2-dm-aside">
      <span className="t2-dm-brand">
        <AppChip size="xs" />
        TONDE
      </span>

      <p className="t2-dm-aside-title">
        Voyez TONDE sur <span>vos</span> cas réels.
      </p>
      <p className="t2-dm-aside-text">
        Vos services, vos priorités et vos volumes, joués devant vous sur les quatre interfaces.
      </p>

      <ul className="t2-dm-promises">
        {PROMISES.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title}>
              <span className="t2-dm-promise-ic">
                <Icon aria-hidden="true" />
              </span>
              <span>
                <b>{item.title}</b>
                <small>{item.body}</small>
              </span>
            </li>
          );
        })}
      </ul>

      <Globe />
    </aside>
  );
}

function Success({ values, onClose }: { values: FormValues; onClose: () => void }) {
  const sector = sectorOptions.find((o) => o.value === values.sector)?.label;
  return (
    <div className="t2-dm-success" role="status" aria-live="polite">
      <div className="t2-dm-success-card">
        <motion.span
          className="t2-dm-check"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <Check aria-hidden="true" />
        </motion.span>
        <p>
          Un ingénieur avant-vente TONDE vous recontacte <b>sous 24 heures ouvrées.</b>
        </p>
        <dl>
          {[
            ["Contact", values.fullName],
            ["Organisation", values.organization],
            ["Secteur", sector],
            ["E-mail", values.email],
          ]
            .filter(([, value]) => value)
            .map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      </div>
      <button type="button" autoFocus onClick={onClose} className="t2-btn t2-btn--ghost t2-dm-done">
        Fermer
      </button>
    </div>
  );
}
