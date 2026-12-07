"use client";

import { ArrowDownRight, BellRing, CalendarCheck, MessageSquareText, Timer } from "lucide-react";

import { Reveal } from "@/lib/motion";
import { featureGroups, type FeatureGroup } from "@/lib/landing-content";

// ─────────────────────────────────────────────────────────────────
// VISUELS — mini-interfaces en HTML, données de démonstration
// ─────────────────────────────────────────────────────────────────

const panel = "rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5";
const label = "text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/40";

function AccueillirVisual() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className={panel}>
        <p className={label}>Votre ticket</p>
        <p className="app-num mt-2 font-mono text-[2.4rem] font-semibold leading-none tracking-[-0.03em] text-brand-sprout">
          B-049
        </p>
        <p className="mt-2 text-[12px] text-white/55">Ouverture de compte · Agence Rohero</p>
        <div className="mt-5 flex items-baseline justify-between">
          <span className="text-[12px] text-white/60">Personnes avant vous</span>
          <span className="app-num text-[1.3rem] font-semibold text-white">04</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[72%] rounded-full bg-brand-sprout" />
        </div>
        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-white/45">
          <Timer className="h-3 w-3" aria-hidden="true" /> Environ 12 min
        </p>
      </div>

      <div className={panel}>
        <div className="flex items-center justify-between">
          <p className={label}>Rendez-vous</p>
          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-emerald-300">
            Confirmé
          </span>
        </div>
        <p className="mt-3 text-[1.35rem] font-semibold leading-tight text-white">Mardi · 14 h 30</p>
        <p className="mt-1 text-[12px] text-white/55">Conseiller crédit · Guichet 05</p>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
          <span className="rounded-lg border border-white/10 py-2 text-white/40">14:00</span>
          <span className="rounded-lg bg-brand-forest py-2 text-white">14:30</span>
          <span className="rounded-lg border border-white/10 py-2 text-white/40">15:00</span>
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-white/45">
          <CalendarCheck className="h-3 w-3" aria-hidden="true" /> Rappel la veille et 1 h avant
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] p-4 sm:col-span-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-white/50">TONDE · WhatsApp · maintenant</p>
          <p className="mt-1 text-[13px] leading-5 text-white/85">
            Votre tour approche : le ticket B-049 sera appelé dans 2 passages, au guichet 03.
          </p>
        </div>
      </div>
    </div>
  );
}

function ServirVisual() {
  const queue = [
    { ticket: "A-012", service: "Retrait", tag: "Priorité", tagClass: "bg-rose-400/15 text-rose-300", wait: "2 min" },
    { ticket: "RDV", service: "Conseil crédit", tag: "14:30", tagClass: "bg-[#6C47FF]/20 text-[#B3A4FF]", wait: "—" },
    { ticket: "B-048", service: "Dépôt", tag: null, tagClass: "", wait: "6 min" },
    { ticket: "B-049", service: "Ouverture de compte", tag: null, tagClass: "", wait: "9 min" },
  ];

  return (
    <div className="space-y-4">
      <div className={panel}>
        <div className="flex items-center justify-between">
          <p className={label}>Guichet 03 · Aline M.</p>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" /> En service
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] text-white/45">En cours</p>
            <p className="app-num font-mono text-[2.4rem] font-semibold leading-none tracking-[-0.03em] text-white">B-047</p>
            <p className="mt-1.5 text-[12px] text-white/55">Dépôt d’espèces</p>
          </div>
          <p className="app-num font-mono text-[1.2rem] text-white/60">03:12</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-forest px-4 py-2 text-[11.5px] font-bold text-white">
            Appeler le suivant
            <kbd className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px]">Espace</kbd>
          </span>
          <span className="rounded-full border border-white/15 px-4 py-2 text-[11.5px] font-semibold text-white/75">Transférer</span>
          <span className="rounded-full border border-white/15 px-4 py-2 text-[11.5px] font-semibold text-white/75">Absent</span>
        </div>
      </div>

      <div className={`${panel} !p-0`}>
        <p className={`${label} px-5 pt-4`}>File du jour</p>
        <ul className="mt-2 divide-y divide-white/[0.06]">
          {queue.map((row) => (
            <li key={row.ticket + row.service} className="flex items-center gap-3 px-5 py-2.5 text-[12.5px]">
              <span className="app-num w-12 shrink-0 font-mono font-semibold text-white">{row.ticket}</span>
              <span className="min-w-0 flex-1 truncate text-white/60">{row.service}</span>
              {row.tag && (
                <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] ${row.tagClass}`}>
                  {row.tag}
                </span>
              )}
              <span className="app-num w-12 shrink-0 text-right text-white/40">{row.wait}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PiloterVisual() {
  const bars = [22, 48, 74, 92, 66, 40, 58, 84, 70, 36];
  const kpis = [
    { label: "Attente moyenne", value: "8 min", trend: "−12 %", good: true },
    { label: "Servis aujourd’hui", value: "312", trend: "+5 %", good: true },
    { label: "Abandons", value: "6 %", trend: "−3 pts", good: true },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`${panel} !p-4`}>
            <p className="text-[10.5px] leading-4 text-white/45">{kpi.label}</p>
            <p className="app-num mt-2 text-[1.35rem] font-semibold leading-none text-white">{kpi.value}</p>
            <p className="mt-1.5 text-[10.5px] font-semibold text-emerald-300">{kpi.trend}</p>
          </div>
        ))}
      </div>

      <div className={panel}>
        <div className="flex items-center justify-between">
          <p className={label}>Affluence par heure</p>
          <p className="text-[10.5px] text-white/40">5 agences</p>
        </div>
        <div className="mt-4 flex h-28 items-end gap-2" aria-hidden="true">
          {bars.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md ${h > 80 ? "bg-brand-forest" : "bg-white/15"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-white/35">
          <span>8 h</span>
          <span>12 h</span>
          <span>17 h</span>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3">
        <BellRing className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
        <p className="text-[12.5px] text-white/80">
          <span className="font-semibold text-white">Agence Kinindo</span> · 18 personnes en attente, seuil dépassé
        </p>
      </div>
    </div>
  );
}

const visuals: Record<FeatureGroup["id"], () => React.ReactNode> = {
  accueillir: AccueillirVisual,
  servir: ServirVisual,
  piloter: PiloterVisual,
};

// ─────────────────────────────────────────────────────────────────
// SECTION
// ─────────────────────────────────────────────────────────────────

export function FeaturesSection() {
  return (
    <section id="fonctionnalites" className="section-space bg-brand-canvas">
      <div className="section-shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="kicker">
              <span className="kicker-number">03</span>
              Fonctionnalités
            </span>
            <h2 className="display-lg mt-6 text-brand-deep">
              Tout ce qu’il faut
              <span className="font-normal italic text-brand-leaf"> pour tenir la file.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-8 text-brand-soil/75">
              Tickets, rendez-vous, appels, priorités, alertes et rapports : chaque étape du parcours a ses
              outils, et tous parlent au même moteur.
            </p>
          </div>
        </div>

        <div className="mt-16 space-y-20 lg:mt-20 lg:space-y-28">
          {featureGroups.map((group, index) => {
            const Visual = visuals[group.id];
            const reversed = index % 2 === 1;
            return (
              <div key={group.id} id={group.id} className="grid scroll-mt-28 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
                <Reveal className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <div className="flex items-center gap-3">
                    <span className="kicker-number text-brand-leaf">{group.step}</span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-leaf">{group.title}</span>
                  </div>
                  <h3 className="display-md mt-4 text-brand-deep">{group.heading}</h3>
                  <p className="mt-4 max-w-xl text-[15px] leading-8 text-brand-soil/70">{group.body}</p>

                  <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                    {group.features.map((feature) => {
                      const Icon = feature.icon;
                      return (
                        <li key={feature.label} className="rounded-2xl border border-brand-forest/10 bg-white p-4">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-forest/12 bg-brand-forest/[0.06] text-brand-forest">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <p className="mt-3 text-[14px] font-semibold text-brand-deep">{feature.label}</p>
                          <p className="mt-1 text-[13px] leading-6 text-brand-soil/65">{feature.body}</p>
                        </li>
                      );
                    })}
                  </ul>
                </Reveal>

                <Reveal delay={0.08} className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                  <div className="relative overflow-hidden rounded-[28px] bg-brand-deep p-5 sm:p-7">
                    <Visual />
                    <p className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">
                      <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                      Aperçu conceptuel · données de démonstration
                    </p>
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
