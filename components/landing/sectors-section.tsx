"use client";

import { ArrowRight, Layers } from "lucide-react";

import { Reveal } from "@/lib/motion";
import { sectorAnchor, sectors } from "@/lib/landing-content";
import { DemoButton } from "@/components/landing/demo-request";

function SectorIcon({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-forest/12 bg-brand-forest/[0.06] text-brand-forest">
      <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

export function SectorsSection() {
  return (
    <section id="secteurs" className="section-space border-t border-brand-forest/12 bg-brand-cream">
      <div className="section-shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="kicker">
              <span className="kicker-number">05</span>
              Secteurs
            </span>
            <h2 className="display-lg mt-6 text-brand-deep">
              Conçu pour chaque institution
              <span className="font-normal italic text-brand-leaf"> qui accueille du public.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-8 text-brand-soil/75">
              Le même moteur, réglé pour chaque métier : services, priorités, rendez-vous et indicateurs
              s’adaptent à votre façon d’accueillir.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {sectors.map((sector, index) => (
            <Reveal key={sector.slug} delay={(index % 2) * 0.06} className="h-full">
              <article
                id={sectorAnchor(sector.slug)}
                className="flex h-full scroll-mt-28 flex-col rounded-[26px] border border-brand-forest/12 bg-brand-canvas p-6 transition-colors duration-300 hover:border-brand-forest/30 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <SectorIcon icon={sector.icon} />
                  <span className="kicker-number text-brand-leaf">0{index + 1}</span>
                </div>

                <h3 className="mt-6 text-[1.4rem] font-semibold leading-snug text-brand-deep">{sector.label}</h3>
                <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.1em] text-brand-leaf">
                  {sector.headline}
                </p>
                <p className="mt-4 max-w-lg text-sm leading-7 text-brand-soil/70">{sector.body}</p>

                <div className="mt-6 border-t border-brand-forest/12 pt-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-soil/45">Cas d’usage</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {sector.uses.map((use) => (
                      <li
                        key={use}
                        className="rounded-full border border-brand-forest/12 bg-white px-3 py-1 text-[12px] text-brand-soil/75"
                      >
                        {use}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-8">
                  <DemoButton
                    sector={sector.slug}
                    source={`secteur-${sector.slug}`}
                    aria-label={`Organiser une démo pour le secteur ${sector.label}`}
                    className="btn btn-primary w-full sm:w-auto"
                  >
                    Organiser une démo
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </DemoButton>
                </div>
              </article>
            </Reveal>
          ))}

          <Reveal className="md:col-span-2">
            <article className="flex flex-col gap-6 rounded-[26px] border border-brand-forest/12 bg-brand-canvas p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-5">
                <SectorIcon icon={Layers} />
                <div>
                  <h3 className="text-[1.4rem] font-semibold leading-snug text-brand-deep">
                    Votre secteur n’est pas listé ?
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-7 text-brand-soil/70">
                    Dès qu’il y a une file, TONDE s’adapte. Décrivez-nous votre accueil, on vous montre comment
                    il se pilote.
                  </p>
                </div>
              </div>
              <DemoButton sector="autre" source="secteur-autre" className="btn btn-primary w-full shrink-0 sm:w-auto">
                Parlons de votre cas
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </DemoButton>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
