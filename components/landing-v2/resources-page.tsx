"use client";

/**
 * Page `/ressources` (T12e) : en-tête et sommaire, À propos, Notre histoire, FAQ, appel final.
 * Animation « signature » : dans Notre histoire, le fil se remplit au défilement et
 * chaque étape s'allume quand il l'atteint. Fil plein et étapes allumées en mouvement réduit.
 */

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { about, companyFacts, history, type HistoryStep } from "@/components/landing-v2/resources-data";
import { EASE, HeroTitle, Kicker, Reveal, SectionTitle, usePrefersReducedMotion } from "@/components/landing-v2/primitives";
import { Closing, Faq } from "@/components/landing-v2/sections";

const pad = (value: number) => String(value).padStart(2, "0");

const CONTENTS = [
  { id: "a-propos", label: "À propos" },
  { id: "notre-histoire", label: "Notre histoire" },
  { id: "faq", label: "FAQ" },
];

function Head() {
  return (
    <section className="t2-res-head" data-orb="0.42,0.02,1.2,0.6,0.6" data-orb-mobile="0,-0.22,1.1,0.55,0.6">
      <div className="t2-container">
        <motion.p
          className="t2-hero-fact"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
        >
          Ressources
        </motion.p>
        <HeroTitle
          id="t2-res-title"
          className="t2-hero-title"
          lines={[{ text: "Qui est TONDE," }, { text: "et pourquoi on l'a construit.", mark: "pourquoi on l'a construit." }]}
        />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.8 }}
        >
          <p className="t2-lead t2-res-lead">
            L&apos;entreprise, son histoire et les réponses aux questions qu&apos;on nous pose le plus souvent.
          </p>
          <nav aria-label="Sommaire">
            <ol className="t2-res-toc">
              {CONTENTS.map((item, index) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>
                    <span aria-hidden="true">{pad(index + 1)}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </motion.div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="a-propos" className="t2-section t2-res-block" data-orb="0.55,0.05,0.95,0.34,0.5" aria-labelledby="t2-res-about-title">
      <div className="t2-container t2-res-about">
        <div>
          <Kicker>À propos</Kicker>
          <SectionTitle
            id="t2-res-about-title"
            className="t2-h2"
            lines={[about.title, <span key="b" className="t2-dim">{about.titleEnd}</span>]}
          />
          {about.paragraphs.map((text, index) => (
            <Reveal key={index} delay={0.1 + index * 0.06}>
              <p className="t2-lead t2-res-para">{text}</p>
            </Reveal>
          ))}
        </div>

        {/* Fiche en mono, façon talon de ticket : informations facultatives (resources-data.ts). */}
        {companyFacts.length > 0 && (
          <Reveal delay={0.15} className="t2-res-facts">
            <dl>
              {companyFacts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </div>

      <div className="t2-container">
        <ul className="t2-res-pillars">
          {about.pillars.map((pillar, index) => (
            <li key={pillar.title}>
              <Reveal delay={index * 0.08} className="t2-res-pillar">
                <span aria-hidden="true">{pad(index + 1)}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Step({
  step,
  index,
  count,
  progress,
  reduced,
}: {
  step: HistoryStep;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  // L'étape s'allume quand le fil atteint son point.
  const at = count > 1 ? index / (count - 1) : 0;
  const lit = useTransform(progress, [Math.max(0, at - 0.12), at], [0, 1]);
  const opacity = useTransform(lit, [0, 1], [0.38, 1]);
  const color = useTransform(lit, [0, 1], ["rgba(149, 160, 190, 0.5)", "rgba(0, 212, 255, 1)"]);
  return (
    <motion.li className="t2-res-step" style={reduced ? undefined : { opacity }}>
      <motion.span
        className="t2-res-dot"
        style={reduced ? undefined : { borderColor: color, backgroundColor: color }}
        aria-hidden="true"
      />
      <small>{step.when}</small>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
    </motion.li>
  );
}

function History() {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.55"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section
      id="notre-histoire"
      className="t2-section t2-res-block"
      data-orb="-0.5,0,1,0.5,0.5"
      aria-labelledby="t2-res-history-title"
    >
      <div className="t2-container t2-sp-narrow">
        <header className="t2-head">
          <Kicker>Notre histoire</Kicker>
          <SectionTitle
            id="t2-res-history-title"
            className="t2-h2"
            lines={[history.title, <span key="b" className="t2-dim">{history.titleEnd}</span>]}
          />
        </header>
        <ol ref={ref} className="t2-res-timeline">
          <span className="t2-res-rail" aria-hidden="true">
            <motion.i style={reduced ? undefined : { scaleY: fill }} />
          </span>
          {history.steps.map((step, index) => (
            <Step
              key={step.title}
              step={step}
              index={index}
              count={history.steps.length}
              progress={scrollYProgress}
              reduced={reduced}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ResourcesPage() {
  return (
    <>
      <Head />
      <About />
      <History />
      {/* La FAQ de la page d'accueil, déplacée ici (doc § 5.3). */}
      <Faq />
      <Closing />
    </>
  );
}
