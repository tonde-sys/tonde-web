/**
 * Demande de démo : options, validation et règles partagées entre le
 * formulaire (client) et la route /api/demo-request (serveur).
 */
import { z } from "zod";

import { sectors } from "@/lib/landing-content";

// ─────────────────────────────────────────────────────────────────
// OPTIONS
// ─────────────────────────────────────────────────────────────────

export const countries = [
  { code: "BI", dial: "+257", label: "Burundi", digits: 8, placeholder: "79 12 34 56" },
  { code: "CD", dial: "+243", label: "RD Congo", digits: 9, placeholder: "81 234 5678" },
  { code: "RW", dial: "+250", label: "Rwanda", digits: 9, placeholder: "78 812 3456" },
  { code: "KE", dial: "+254", label: "Kenya", digits: 9, placeholder: "712 345 678" },
] as const;

export type CountryCode = (typeof countries)[number]["code"];

export const sectorOptions = [
  ...sectors.map((sector) => ({ value: sector.slug, label: sector.label })),
  { value: "autre", label: "Autre secteur" },
];

export const networkSizes = [
  { value: "1", label: "1 agence (pilote local)" },
  { value: "2-5", label: "2 à 5 agences" },
  { value: "6-20", label: "6 à 20 agences" },
  { value: "20+", label: "20+ agences (réseau national)" },
] as const;

export const volumes = [
  { value: "<200", label: "< 200" },
  { value: "200-500", label: "200 – 500" },
  { value: "500-1500", label: "500 – 1 500" },
  { value: "1500+", label: "1 500+" },
] as const;

export const timelines = [
  { value: "immediat", label: "Immédiat (< 30 jours)" },
  { value: "3-mois", label: "Sous 3 mois" },
  { value: "exploration", label: "Veille / exploration" },
] as const;

const values = <T extends readonly { value: string }[]>(list: T) =>
  list.map((item) => item.value) as unknown as [T[number]["value"], ...T[number]["value"][]];

// ─────────────────────────────────────────────────────────────────
// E-MAIL PROFESSIONNEL
// ─────────────────────────────────────────────────────────────────

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.fr",
  "ymail.com",
  "hotmail.com",
  "hotmail.fr",
  "outlook.com",
  "outlook.fr",
  "live.com",
  "live.fr",
  "msn.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "gmx.com",
  "mail.com",
  "yandex.com",
]);

export function isFreeEmail(email: string) {
  const domain = email.trim().toLowerCase().split("@")[1];
  return Boolean(domain && FREE_EMAIL_DOMAINS.has(domain));
}

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

// ─────────────────────────────────────────────────────────────────
// SCHÉMA
// ─────────────────────────────────────────────────────────────────

const fullNameField = z
  .string()
  .trim()
  .min(3, "Indiquez votre nom et prénom.")
  .max(120, "120 caractères maximum.");

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Indiquez votre adresse e-mail.")
  .email("Cette adresse e-mail n’est pas valide.")
  .max(160, "160 caractères maximum.");

/** Bouton d'origine (ex. « secteur-banques », « hero »), pour le suivi commercial. */
const sourceField = z.string().trim().max(60).optional();

export const demoRequestSchema = z.object({
  fullName: fullNameField,
  email: emailField,
  country: z.enum(countries.map((c) => c.code) as unknown as [CountryCode, ...CountryCode[]]),
  phone: z.string().trim().max(32),
  organization: z
    .string()
    .trim()
    .min(2, "Indiquez le nom de votre organisation.")
    .max(160, "160 caractères maximum."),
  sector: z
    .string()
    .refine((v) => sectorOptions.some((option) => option.value === v), "Choisissez un secteur."),
  networkSize: z.enum(values(networkSizes), {
    errorMap: () => ({ message: "Choisissez la taille de votre réseau." }),
  }),
  volume: z.enum(values(volumes)).optional(),
  timeline: z.enum(values(timelines)).optional(),
  source: sourceField,
});

export type DemoRequest = z.infer<typeof demoRequestSchema>;
export type DemoField = keyof DemoRequest;
type Errors = Partial<Record<DemoField, string>>;

/**
 * Le téléphone dépend du pays choisi. Il est vérifié à part : un `superRefine`
 * zod ne s'exécute que si tous les autres champs sont valides, ce qui masquerait
 * l'erreur à l'étape 1 tant que l'étape 2 est vide.
 */
export function phoneError(countryCode: unknown, phone: unknown): string | undefined {
  const country = countries.find((c) => c.code === countryCode);
  const digits = onlyDigits(typeof phone === "string" ? phone : "");
  if (!digits) return "Indiquez un numéro de téléphone.";
  if (country && digits.length !== country.digits) {
    return `Un numéro ${country.label} compte ${country.digits} chiffres après ${country.dial}.`;
  }
  return undefined;
}

export function validateDemoRequest(
  input: unknown
): { success: true; data: DemoRequest } | { success: false; errors: Errors } {
  const result = demoRequestSchema.safeParse(input);
  const errors: Errors = result.success ? {} : fieldErrors<DemoField>(result.error);
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const phone = phoneError(raw.country, raw.phone);
  if (phone && !errors.phone) errors.phone = phone;

  if (result.success && !phone) return { success: true, data: result.data };
  return { success: false, errors };
}

/** Champs validés à chaque étape du formulaire. */
export const stepFields: DemoField[][] = [
  ["fullName", "email", "phone"],
  ["organization", "sector", "networkSize"],
  ["volume", "timeline"],
];

function fieldErrors<F extends string>(error: z.ZodError) {
  const errors: Partial<Record<F, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as F | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

// ─────────────────────────────────────────────────────────────────
// CONTACT (« Nous contacter », landing v2)
// Même route que la démo : le corps porte `kind: "contact"`.
// ─────────────────────────────────────────────────────────────────

export const contactSubjects = [
  { value: "commercial", label: "Commercial" },
  { value: "support", label: "Support" },
] as const;

export type ContactSubject = (typeof contactSubjects)[number]["value"];

export const contactRequestSchema = z.object({
  kind: z.literal("contact"),
  fullName: fullNameField,
  email: emailField,
  organization: z
    .string()
    .trim()
    .max(160, "160 caractères maximum.")
    .optional()
    .transform((value) => value || undefined),
  subject: z.enum(values(contactSubjects), {
    errorMap: () => ({ message: "Choisissez le sujet de votre demande." }),
  }),
  message: z
    .string()
    .trim()
    .min(10, "Décrivez votre demande en quelques mots.")
    .max(2000, "2 000 caractères maximum."),
  source: sourceField,
});

export type ContactRequest = z.infer<typeof contactRequestSchema>;
export type ContactField = Exclude<keyof ContactRequest, "kind">;

export function validateContactRequest(
  input: unknown
): { success: true; data: ContactRequest } | { success: false; errors: Partial<Record<ContactField, string>> } {
  const result = contactRequestSchema.safeParse(input);
  if (result.success) return { success: true, data: result.data };
  return { success: false, errors: fieldErrors<ContactField>(result.error) };
}
