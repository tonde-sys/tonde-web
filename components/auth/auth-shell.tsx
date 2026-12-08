import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Cadre commun des écrans « mot de passe oublié » et « nouveau mot de passe ».
 *
 * Volontairement sobre : une seule colonne, lisible sur téléphone — c'est là
 * que le lien de réinitialisation est le plus souvent ouvert.
 */
export function AuthShell({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-canvas">
      <div className="flex items-center justify-between px-6 pt-6 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5" aria-label="TONDE — retour à l’accueil">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/logo/Glossy%20Blue%20Circuit%20Network%20Icon.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-[10px] object-cover"
            aria-hidden="true"
          />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[17px] font-semibold text-brand-deep">TONDE</span>
            <span className="mt-0.5 whitespace-nowrap text-[8px] font-bold uppercase tracking-[0.26em] text-brand-leaf">
              Queue intelligence
            </span>
          </span>
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-[400px]">
          <span className="kicker">
            <span className="kicker-number">Compte</span>
            {kicker}
          </span>
          <h1 className="display-md mt-4 text-brand-deep">{title}</h1>
          {subtitle && <p className="mt-3 text-[14px] leading-7 text-brand-soil/60">{subtitle}</p>}
          {children}
        </div>
      </div>
      <div className="px-6 pb-6 text-[11px] text-brand-soil/40 sm:px-10">
        © {new Date().getFullYear()} TONDE. Tous droits réservés.
      </div>
    </div>
  );
}

export function AuthAlert({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const color = tone === "error" ? "#f43f5e" : "#10b981";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="mt-6 flex items-start gap-2 rounded-xl border px-3.5 py-3"
      style={{ borderColor: `${color}4d`, background: `${color}14` }}
    >
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />
      <span className="text-[13px] leading-6" style={{ color }}>
        {children}
      </span>
    </div>
  );
}
