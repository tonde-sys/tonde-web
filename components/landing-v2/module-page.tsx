"use client";

/**
 * Page de détail d'un module (`/fonctionnalites/[slug]`, T12d) : en-tête, capture avec la mise
 * au point animée de la landing, capacités, secteurs qui l'utilisent, autres modules, démo.
 */

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { features, type Feature } from "@/components/landing-v2/features-data";
import { Frame, Screen, useFocus } from "@/components/landing-v2/features";
import { EASE, HeroTitle, Kicker, Reveal, SectionTitle } from "@/components/landing-v2/primitives";
import { solutionsUsing } from "@/components/landing-v2/solutions-data";

const pad = (value: number) => String(value).padStart(2, "0");

/** La capture et les deux points du doc § 4 : le point mis au point sur l'image s'allume. */
function Capture({ feature }: { feature: Feature }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useFocus(ref);
  return (
    <div ref={ref} className="t2-mp-capture" data-frame={feature.frame}>
      <motion.div
        className="t2-mp-device"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
      >
        <Frame feature={feature}>
          <Screen feature={feature} active={active} />
        </Frame>
      </motion.div>
      <ol className="t2-feat-points t2-mp-points">
        {feature.points.map((point, index) => (
          <li key={index} data-active={active === index ? "true" : undefined}>
            <span className="t2-feat-num" aria-hidden="true">{`0${index + 1}`}</span>
            {point}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ModulePage({ feature }: { feature: Feature }) {
  const { open: openDemo } = useDemoRequest();
  const position = features.findIndex((item) => item.slug === feature.slug) + 1;
  const sectors = solutionsUsing(feature.slug);
  const others = features.filter((item) => item.slug !== feature.slug);

  return (
    <>
      <section className="t2-mp-head" data-orb="0.42,0.02,1.2,0.6,0.6" data-orb-mobile="0,-0.22,1.1,0.55,0.6">
        <div className="t2-container">
          <div className="t2-mp-head-copy">
            <motion.p
              className="t2-hero-fact"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            >
              Module {pad(position)} / {pad(features.length)}
            </motion.p>
            <HeroTitle id="t2-mp-title" className="t2-hero-title" lines={[{ text: feature.name }]} />
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
            >
              <p className="t2-feat-sub">{feature.subtitle}</p>
              <p className="t2-lead t2-mp-intro">{feature.detail.intro}</p>
            </motion.div>
          </div>
          <Capture feature={feature} />
        </div>
      </section>

      <section className="t2-section t2-mp-block" data-orb="0.55,0.05,0.95,0.34,0.5" aria-labelledby="t2-mp-caps-title">
        <div className="t2-container t2-sp-narrow">
          <header className="t2-head">
            <Kicker>Capacités</Kicker>
            <SectionTitle id="t2-mp-caps-title" className="t2-h2" lines={["Ce que fait", <span key="b" className="t2-dim">{feature.name}.</span>]} />
          </header>
          <ol className="t2-sp-rows">
            {feature.detail.capabilities.map((capability, index) => (
              <li key={capability.title}>
                <Reveal delay={index * 0.06} y={14} className="t2-sp-row t2-mp-row">
                  <span className="t2-sp-num" aria-hidden="true">
                    {pad(index + 1)}
                  </span>
                  <div className="t2-mp-row-body">
                    <h3>{capability.title}</h3>
                    <p>{capability.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Déduit des liens apport → module des pages secteur ; masqué si aucun secteur n'y est relié. */}
      {sectors.length > 0 && (
        <section className="t2-section t2-mp-block" data-orb="0.4,0,1.1,0.5,0.55" aria-labelledby="t2-mp-sectors-title">
          <div className="t2-container">
            <header className="t2-head">
              <Kicker>Secteurs</Kicker>
              <SectionTitle
                id="t2-mp-sectors-title"
                className="t2-h2"
                lines={["Les secteurs", <span key="b" className="t2-dim">qui l&apos;utilisent.</span>]}
              />
            </header>
            <ul className="t2-sp-mods">
              {sectors.map(({ solution, contributions }, index) => (
                <li key={solution.slug}>
                  <Reveal delay={index * 0.08} className="h-full">
                    <Link href={`/solutions/${solution.slug}`} className="t2-sp-card t2-mp-sector">
                      <b>
                        <span className="t2-mp-series" aria-hidden="true">
                          {solution.series}
                        </span>
                        {solution.name}
                      </b>
                      {contributions.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                      <small>
                        Voir la solution
                        <ArrowRight aria-hidden="true" />
                      </small>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <nav className="t2-section t2-sp-others" aria-label="Autres modules">
        <div className="t2-container">
          <span className="t2-sp-others-label">Autres modules</span>
          <ul>
            {others.map((item) => (
              <li key={item.slug}>
                <Link href={`/fonctionnalites/${item.slug}`}>
                  <span aria-hidden="true">{pad(features.indexOf(item) + 1)}</span>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <section className="t2-section t2-cta t2-mp-cta" data-orb="0,-0.1,1.3,0.62,0.65" aria-labelledby="t2-mp-cta-title">
        <div className="t2-container">
          <SectionTitle
            id="t2-mp-cta-title"
            className="t2-h2"
            lines={[`Voyez ${feature.name}`, <span key="b" className="t2-dim">sur vos propres guichets.</span>]}
          />
          <Reveal delay={0.18} className="t2-cta-actions t2-mp-cta-actions">
            <button
              type="button"
              className="t2-btn t2-btn--primary"
              onClick={() => openDemo({ source: `v2-module-${feature.slug}` })}
            >
              <CalendarCheck aria-hidden="true" />
              Planifier une démo
              <ArrowRight aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>

    </>
  );
}
