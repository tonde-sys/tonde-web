"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, ChevronDown, Loader2, X } from "lucide-react";

import { EASE } from "@/lib/motion";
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

// ─────────────────────────────────────────────────────────────────
// CONTEXTE — n'importe quel bouton du site peut ouvrir le formulaire
// ─────────────────────────────────────────────────────────────────

type OpenOptions = {
  /** Slug du secteur à présélectionner (ex. « banques »). */
  sector?: string;
  /** Bouton d'origine, transmis avec la demande. */
  source?: string;
};

const DemoRequestContext = createContext<{ open: (options?: OpenOptions) => void } | null>(null);

export function useDemoRequest() {
  const context = useContext(DemoRequestContext);
  if (!context) throw new Error("useDemoRequest doit être utilisé dans <DemoRequestProvider>.");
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

  return (
    <DemoRequestContext.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {options && <DemoRequestModal key="demo-request" options={options} onClose={close} />}
      </AnimatePresence>
    </DemoRequestContext.Provider>
  );
}

/** Bouton prêt à l'emploi, utilisable depuis un composant serveur. */
export function DemoButton({
  sector,
  source,
  onClick,
  children,
  ...props
}: OpenOptions & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open } = useDemoRequest();
  return (
    <button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        open({ sector, source });
      }}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────
// CHAMPS
// ─────────────────────────────────────────────────────────────────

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

const fieldBase =
  "w-full min-h-[46px] rounded-xl border bg-white/[0.05] px-4 text-[14px] text-white placeholder:text-white/30 outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.08] focus:ring-4";

const fieldState = (error?: string) =>
  error
    ? "border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/15"
    : "border-white/12 hover:border-white/25 focus:border-brand-forest focus:ring-brand-forest/25";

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
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[12.5px] font-semibold text-white/80">
        {label}
        {optional && <span className="text-[11px] font-normal text-white/35">Facultatif</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[12px] text-rose-300">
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
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  autoFocus?: boolean;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${fieldBase} ${fieldState(error)} appearance-none pr-10 ${value ? "" : "text-white/35"}`}
      >
        <option value="" disabled className="bg-[#111833] text-white/50">
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-[#111833] text-white">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// MODALE
// ─────────────────────────────────────────────────────────────────

const steps = [
  { title: "Vous", heading: "Vos coordonnées" },
  { title: "Institution", heading: "Votre institution" },
  { title: "Besoins", heading: "Volume et échéance" },
];

type Status = "idle" | "submitting" | "success" | "error";

function DemoRequestModal({ options, onClose }: { options: OpenOptions; onClose: () => void }) {
  const uid = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState<Partial<Record<DemoField, string>>>({});
  const [values, setValues] = useState<FormValues>({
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
  });

  const id = (name: string) => `${uid}-${name}`;
  const country = countries.find((c) => c.code === values.country)!;
  const isLast = step === steps.length - 1;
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
    for (let index = 0; index < steps.length; index += 1) {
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
      <p className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-5 text-amber-300">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Privilégiez votre adresse institutionnelle (ex. prenom.nom@brb.bi) : votre demande sera traitée plus vite.
      </p>
    ) : (
      <p className="mt-1.5 text-[12px] text-white/35">Votre adresse institutionnelle, par exemple @brb.bi ou @hopital.cd</p>
    );

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-[#05070D]/70 backdrop-blur-sm"
        onClick={() => !busy && onClose()}
        aria-hidden="true"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id("title")}
        aria-describedby={id("desc")}
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative flex max-h-[100svh] w-full flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-[#0D1220] text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] sm:max-h-[calc(100svh-3rem)] sm:max-w-[580px] sm:rounded-[28px]"
      >
        {/* En-tête */}
        <div className="flex items-start justify-between gap-6 px-6 pb-5 pt-6 sm:px-8 sm:pt-7">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-sprout">Démo personnalisée</span>
            <h2 id={id("title")} className="mt-2 text-[1.5rem] font-bold leading-tight tracking-[-0.03em] text-white">
              {status === "success" ? "Demande bien reçue !" : "Réserver une démo TONDE"}
            </h2>
            <p id={id("desc")} className="mt-1.5 text-[13.5px] leading-6 text-white/55">
              {status === "success"
                ? "Merci, votre demande est enregistrée."
                : "30 minutes avec notre équipe, sur vos propres cas d’usage."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Fermer le formulaire"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {status === "success" ? (
          <SuccessScreen values={values} onClose={onClose} />
        ) : (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              next();
            }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Étapes */}
            <ol className="grid grid-cols-3 gap-2 px-6 sm:px-8" aria-label="Étapes du formulaire">
              {steps.map((item, index) => {
                const done = index < step;
                const current = index === step;
                return (
                  <li key={item.title} aria-current={current ? "step" : undefined}>
                    <div className="h-1 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full bg-brand-forest"
                        initial={false}
                        animate={{ width: done || current ? "100%" : "0%" }}
                        transition={{ duration: 0.45, ease: EASE }}
                      />
                    </div>
                    <p className={`mt-2 flex items-center gap-1.5 text-[11px] font-semibold ${current ? "text-white" : done ? "text-brand-sprout" : "text-white/35"}`}>
                      {done ? <Check className="h-3 w-3" aria-hidden="true" /> : <span className="app-num">0{index + 1}</span>}
                      {item.title}
                    </p>
                  </li>
                );
              })}
            </ol>

            {/* Champs */}
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-6 sm:px-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.fieldset
                  key={step}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="space-y-5"
                  disabled={busy}
                >
                  <legend className="mb-5 text-[15px] font-semibold text-white">{steps[step].heading}</legend>

                  {step === 0 && (
                    <>
                      <Field id={id("fullName")} label="Nom et prénom" error={errors.fullName}>
                        <input
                          id={id("fullName")}
                          autoFocus
                          autoComplete="name"
                          value={values.fullName}
                          onChange={(e) => set("fullName", e.target.value)}
                          placeholder="Thierry Ndayishimiye"
                          aria-invalid={Boolean(errors.fullName)}
                          aria-describedby={errors.fullName ? `${id("fullName")}-error` : undefined}
                          className={`${fieldBase} ${fieldState(errors.fullName)}`}
                        />
                      </Field>

                      <Field id={id("email")} label="E-mail professionnel" error={errors.email} hint={emailHint}>
                        <input
                          id={id("email")}
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(e) => set("email", e.target.value)}
                          placeholder="prenom.nom@institution.bi"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? `${id("email")}-error` : undefined}
                          className={`${fieldBase} ${fieldState(errors.email)}`}
                        />
                      </Field>

                      <Field id={id("phone")} label="Téléphone / WhatsApp" error={errors.phone}>
                        <div className="flex gap-2">
                          <div className="relative w-[7.5rem] shrink-0">
                            <select
                              aria-label="Indicatif pays"
                              value={values.country}
                              onChange={(e) => set("country", e.target.value as CountryCode)}
                              className={`${fieldBase} ${fieldState()} appearance-none pr-8`}
                            >
                              {countries.map((c) => (
                                <option key={c.code} value={c.code} className="bg-[#111833] text-white">
                                  {c.code} {c.dial}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
                          </div>
                          <input
                            id={id("phone")}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            value={values.phone}
                            onChange={(e) => set("phone", e.target.value.replace(/[^\d\s]/g, ""))}
                            placeholder={country.placeholder}
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={errors.phone ? `${id("phone")}-error` : undefined}
                            className={`${fieldBase} ${fieldState(errors.phone)} app-num min-w-0 flex-1`}
                          />
                        </div>
                      </Field>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <Field id={id("organization")} label="Nom de l’organisation" error={errors.organization}>
                        <input
                          id={id("organization")}
                          autoFocus
                          autoComplete="organization"
                          value={values.organization}
                          onChange={(e) => set("organization", e.target.value)}
                          placeholder="Banque Commerciale du Burundi"
                          aria-invalid={Boolean(errors.organization)}
                          aria-describedby={errors.organization ? `${id("organization")}-error` : undefined}
                          className={`${fieldBase} ${fieldState(errors.organization)}`}
                        />
                      </Field>

                      <Field id={id("sector")} label="Secteur d’activité" error={errors.sector}>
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
                          placeholder="Nombre d’agences ou de sites"
                          options={networkSizes}
                        />
                      </Field>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <p className="-mt-2 text-[12.5px] leading-6 text-white/45">
                        Facultatif, mais ces deux réponses nous permettent de préparer une démo à votre échelle.
                      </p>

                      <div role="radiogroup" aria-labelledby={id("volume-label")}>
                        <p id={id("volume-label")} className="text-[12.5px] font-semibold text-white/80">
                          Volume estimé d’usagers par jour
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {volumes.map((option, index) => {
                            const checked = values.volume === option.value;
                            return (
                              <label
                                key={option.value}
                                className={`relative flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border text-[13.5px] font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-forest/30 ${
                                  checked
                                    ? "border-brand-forest bg-brand-forest/20 text-white"
                                    : "border-white/12 bg-white/[0.04] text-white/65 hover:border-white/25 hover:text-white"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={id("volume")}
                                  value={option.value}
                                  checked={checked}
                                  autoFocus={index === 0}
                                  onChange={() => set("volume", option.value)}
                                  className="sr-only"
                                />
                                <span className="app-num">{option.label}</span>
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

                  {/* Champ piège anti-robots, invisible et hors tabulation */}
                  <div className="hidden" aria-hidden="true">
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

            {/* Pied */}
            <div className="border-t border-white/[0.08] px-6 py-4 sm:px-8">
              {status === "error" && (
                <p role="alert" className="mb-3 flex items-start gap-2 text-[12.5px] leading-5 text-rose-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {serverError}
                </p>
              )}
              <div className="flex items-center justify-between gap-3">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    disabled={busy}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold text-white/70 transition-colors hover:text-white disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Retour
                  </button>
                ) : (
                  <span className="text-[11px] text-white/35">Étape 1 sur 3</span>
                )}

                <button type="submit" disabled={busy} aria-busy={busy} className="btn btn-primary !min-h-[46px] !text-[12px] disabled:opacity-70">
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Envoi en cours…
                    </>
                  ) : isLast ? (
                    <>
                      Planifier ma démo personnalisée
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Continuer
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}

function SuccessScreen({ values, onClose }: { values: FormValues; onClose: () => void }) {
  const sector = sectorOptions.find((o) => o.value === values.sector)?.label;
  return (
    <div className="px-6 pb-7 sm:px-8" role="status" aria-live="polite">
      <div className="flex flex-col items-center rounded-2xl border border-white/[0.08] bg-white/[0.035] px-6 py-8 text-center">
        <motion.span
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-forest"
        >
          <Check className="h-8 w-8 text-white" strokeWidth={2.5} aria-hidden="true" />
        </motion.span>
        <p className="mt-5 max-w-sm text-[15px] leading-7 text-white/85">
          Un ingénieur avant-vente TONDE vous recontacte <span className="font-semibold text-white">sous 24 heures ouvrées.</span>
        </p>

        <dl className="mt-6 grid w-full gap-2 text-left text-[12.5px]">
          {[
            ["Contact", values.fullName],
            ["Organisation", values.organization],
            ["Secteur", sector],
            ["E-mail", values.email],
          ]
            .filter(([, value]) => value)
            .map(([term, value]) => (
              <div key={term} className="flex justify-between gap-4 rounded-xl bg-white/[0.04] px-4 py-2.5">
                <dt className="text-white/45">{term}</dt>
                <dd className="truncate font-medium text-white">{value}</dd>
              </div>
            ))}
        </dl>
      </div>

      <button type="button" autoFocus onClick={onClose} className="btn btn-ghost-light mt-5 w-full">
        Fermer
      </button>
    </div>
  );
}
