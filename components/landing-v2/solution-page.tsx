"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { features } from "@/components/landing-v2/features-data";
import { EASE, HeroTitle, Kicker, Reveal, SectionTitle } from "@/components/landing-v2/primitives";
import { LiveTicketScreen, Phone } from "@/components/landing-v2/phone";
import { otherSector, solutions, type Solution, type SolutionDetail } from "@/components/landing-v2/solutions-data";

/** Le défi s'allume mot à mot au défilement, comme le constat de la page d'accueil. */
function Word({ word, index, count, progress }: { word: string; index: number; count: number; progress: MotionValue<number> }) {
  const start = index / count;
  const end = Math.min(1, start + 1.6 / count);
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  return (
    <>
      <motion.span className="t2-w" style={{ opacity }}>
        {word}
      </motion.span>{" "}
    </>
  );
}

function Challenge({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="t2-sp-challenge" aria-label={text}>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <Word key={index} word={word} index={index} count={words.length} progress={scrollYProgress} />
        ))}
      </span>
    </p>
  );
}

export function SolutionPage({ solution, detail }: { solution: Solution; detail: SolutionDetail }) {
  const { open: openDemo } = useDemoRequest();
  const featureOf = (slug: string) => features.find((feature) => feature.slug === slug);
  const usedModules = Array.from(new Set(detail.modules))
    .map(featureOf)
    .filter((feature) => feature !== undefined);
  const before = solution.hook.slice(0, solution.hook.length - detail.mark.length).trim();
  const lines = before ? [{ text: before }, { text: detail.mark, mark: detail.mark }] : [{ text: detail.mark, mark: detail.mark }];
  const others = solutions.filter((item) => item.slug !== solution.slug);

  return (
    <>
      <section className="t2-sp-head" data-orb="0.42,0.02,1.2,0.6,0.6" data-orb-mobile="0,-0.22,1.1,0.55,0.6">
        <div className="t2-container t2-sp-head-grid">
          <div className="t2-sp-head-copy">
            <motion.p
              className="t2-hero-fact"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            >
              Solution · {solution.name}
            </motion.p>
            <HeroTitle id="t2-sp-title" className="t2-hero-title" lines={lines} />
            <motion.ul
              className="t2-sp-places"
              aria-label="Lieux concernés"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.8 }}
            >
              {detail.places.map((place) => (
                <li key={place}>{place}</li>
              ))}
            </motion.ul>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.95 }}
            >
              <button
                type="button"
                className="t2-btn t2-btn--primary"
                onClick={() => openDemo({ source: `v2-solution-${solution.slug}`, sector: solution.demoSector })}
              >
                <CalendarCheck aria-hidden="true" />
                Planifier une démo
                <ArrowRight aria-hidden="true" />
              </button>
            </motion.div>
          </div>
          <div className="t2-sp-device">
            <Phone label={`Ticket ${detail.phone.ticket} dans l'application TONDE, ${detail.phone.org}`}>
              <LiveTicketScreen {...detail.phone} />
            </Phone>
          </div>
        </div>
      </section>

      <section className="t2-section t2-sp-block" data-orb="-0.5,0,1,0.5,0.5" aria-labelledby="t2-sp-challenge-title">
        <div className="t2-container t2-sp-narrow">
          <Kicker>Défi opérationnel</Kicker>
          <h2 id="t2-sp-challenge-title" className="sr-only">
            Défi opérationnel
          </h2>
          <Challenge text={solution.challenge} />
        </div>
      </section>

      <section className="t2-section t2-sp-block" data-orb="0.55,0.05,0.95,0.34,0.5" aria-labelledby="t2-sp-gain-title">
        <div className="t2-container t2-sp-narrow">
          <header className="t2-head">
            <Kicker>Apport TONDE</Kicker>
            <SectionTitle id="t2-sp-gain-title" className="t2-h2" lines={["Ce que TONDE", <span key="b" className="t2-dim">change pour vous.</span>]} />
          </header>
          <ol className="t2-sp-rows">
            {solution.contributions.map((line, index) => {
              const feature = featureOf(detail.modules[index]);
              return (
                <li key={line}>
                  <Reveal delay={index * 0.06} y={14} className="t2-sp-row">
                    <span className="t2-sp-num" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p>{line}</p>
                    {feature && (
                      <Link href={`/fonctionnalites/${feature.slug}`} className="t2-sp-mod">
                        {feature.name}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    )}
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="t2-section t2-sp-block" data-orb="0.4,0,1.1,0.5,0.55" aria-labelledby="t2-sp-mods-title">
        <div className="t2-container">
          <header className="t2-head">
            <Kicker>Modules utilisés</Kicker>
            <SectionTitle id="t2-sp-mods-title" className="t2-h2" lines={["Les modules", <span key="b" className="t2-dim">derrière cette solution.</span>]} />
          </header>
          <ul className="t2-sp-mods">
            {usedModules.map((feature, index) => (
              <li key={feature.slug}>
                <Reveal delay={index * 0.08} className="h-full">
                  <Link href={`/fonctionnalites/${feature.slug}`} className="t2-sp-card">
                    <b>{feature.name}</b>
                    <span>{feature.subtitle}</span>
                    <small>
                      Voir le module
                      <ArrowRight aria-hidden="true" />
                    </small>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bloc transversal (doc § 3.7), le même que sur la page d'accueil */}
      <section className="t2-sol t2-sp-other-wrap" data-orb="0.55,0.05,0.95,0.34,0.5" aria-label={otherSector.title}>
        <div className="t2-container">
          <Reveal className="t2-sol-other">
            <span className="t2-sol-stub-series t2-sol-other-stub" aria-hidden="true">
              ?
            </span>
            <div className="t2-sol-other-body">
              <h3>
                {otherSector.title} <span className="t2-dim">{otherSector.titleEnd}</span>
              </h3>
              <p>{otherSector.description}</p>
            </div>
            <button
              type="button"
              className="t2-btn t2-btn--ghost"
              onClick={() => openDemo({ source: "v2-solution-autre", sector: "autre" })}
            >
              {otherSector.cta}
            </button>
          </Reveal>
        </div>
      </section>

      <nav className="t2-section t2-sp-others" aria-label="Autres secteurs">
        <div className="t2-container">
          <span className="t2-sp-others-label">Autres secteurs</span>
          <ul>
            {others.map((item) => (
              <li key={item.slug}>
                <Link href={`/solutions/${item.slug}`}>
                  <span aria-hidden="true">{item.series}</span>
                  {item.short}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
