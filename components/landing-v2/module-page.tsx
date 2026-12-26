"use client";

/**
 * Page de détail d'un module (`/fonctionnalites/[slug]`, T12d) : en-tête, tutoriel en deux étapes
 * sur la capture, capacités, secteurs qui l'utilisent, autres modules, démo.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarCheck, MousePointer2 } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { features, type Feature } from "@/components/landing-v2/features-data";
import { AdminFrame, Frame, Screen } from "@/components/landing-v2/features";
import {
  EASE,
  HeroTitle,
  Kicker,
  Reveal,
  SectionTitle,
  usePrefersReducedMotion,
  useVisible,
} from "@/components/landing-v2/primitives";
import { solutionsUsing } from "@/components/landing-v2/solutions-data";

const pad = (value: number) => String(value).padStart(2, "0");

/* ────────────────────────────────────────────────────────────────────────
   Tutoriel en deux étapes : le doigt (ou le curseur) va toucher l'élément,
   l'écran fait le point dessus et une bulle explique l'étape.
   ──────────────────────────────────────────────────────────────────────── */

/** Durée d'une étape, en millisecondes. */
const STEP_MS = 6500;
/** Moment du toucher dans l'étape, en secondes : le doigt a fini son trajet. */
const TAP_AT = 1.1;

type Step = 0 | 1;

/** Étape courante ; avance seule quand le tutoriel est à l'écran, jamais en mouvement réduit. */
function useTour(ref: RefObject<HTMLElement | null>) {
  const visible = useVisible(ref, "0px 0px -10% 0px");
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState<Step>(0);
  // Change à chaque clic sur une étape : relance l'étape et sa barre de progression.
  const [run, setRun] = useState(0);
  const playing = visible && !reduced;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setStep((value) => (value === 0 ? 1 : 0)), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [step, run, playing]);

  const go = (next: Step) => {
    setStep(next);
    setRun((value) => value + 1);
  };
  return { step, run, go, playing, reduced };
}

/** Vrai à partir de `delay` ms après chaque changement de `key` (tout de suite en mouvement réduit). */
function useAfter(key: string, delay: number, reduced: boolean) {
  const [done, setDone] = useState(reduced);
  useEffect(() => {
    if (reduced) {
      setDone(true);
      return;
    }
    setDone(false);
    const timer = window.setTimeout(() => setDone(true), delay);
    return () => window.clearTimeout(timer);
  }, [key, delay, reduced]);
  return done;
}

/** Workforce, étape 2 : la file dépasse son seuil, puis un agent est réaffecté. */
function Rebalance({ feature, runKey, reduced }: { feature: Feature; runKey: string; reduced: boolean }) {
  const shown = useAfter(runKey, TAP_AT * 1000 + 200, reduced);
  const solved = useAfter(runKey, TAP_AT * 1000 + 1900, reduced);
  const zone = feature.zones[1];
  if (!shown) return null;
  return (
    <span
      className="t2-tour-chip"
      data-tone={solved ? "good" : "bad"}
      style={{ left: `${zone.x + zone.w - 1.5}%`, top: `${zone.y + 2.5}%` }}
    >
      <i />
      {solved ? "Agent F → Guichet 02" : "Caisse · seuil dépassé"}
    </span>
  );
}

function TourLayer({
  feature,
  step,
  run,
  reduced,
}: {
  feature: Feature;
  step: Step;
  run: number;
  reduced: boolean;
}) {
  const zone = feature.zones[step];
  const tap = zone.tap ?? { x: zone.x + zone.w / 2, y: zone.y + zone.h / 2 };
  const runKey = `${step}-${run}`;
  const touch = feature.frame !== "browser";
  // La bulle se pose sous la zone s'il reste de la place, sinon au-dessus ;
  // décalée de sa propre largeur au prorata du centre de la zone pour rester dans l'écran.
  const center = zone.x + zone.w / 2;
  const below = zone.y + zone.h <= 62;
  const bubble = {
    left: `${center}%`,
    top: `${below ? zone.y + zone.h + 2 : zone.y - 2}%`,
    "--bx": `-${center}%`,
    "--by": below ? "0%" : "-100%",
  } as CSSProperties;
  const extra = step === 1 ? feature.extra : undefined;

  return (
    <>
      <motion.span
        className="t2-tour-pointer"
        data-kind={touch ? "touch" : "cursor"}
        initial={{ left: "72%", top: "96%" }}
        animate={{ left: `${tap.x}%`, top: `${tap.y}%` }}
        transition={reduced ? { duration: 0 } : { duration: 0.9, ease: EASE, delay: 0.2 }}
        aria-hidden="true"
      >
        <motion.span
          key={runKey}
          className="t2-tour-press"
          animate={reduced ? undefined : { scale: [1, 0.78, 1] }}
          transition={{ duration: 0.35, delay: TAP_AT }}
        >
          {touch ? <i /> : <MousePointer2 />}
        </motion.span>
      </motion.span>

      {!reduced && (
        <motion.span
          key={`ripple-${runKey}`}
          className="t2-tour-ripple"
          style={{ left: `${tap.x}%`, top: `${tap.y}%` }}
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 2.4], opacity: [0.85, 0] }}
          transition={{ duration: 0.8, delay: TAP_AT + 0.05, ease: "easeOut" }}
          aria-hidden="true"
        />
      )}

      {extra?.kind === "bell" && !reduced && (
        <span className="t2-tour-bell" style={{ left: `${extra.x}%`, top: `${extra.y}%` }} aria-hidden="true">
          <motion.i
            key={`bell-${runKey}`}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: [0.6, 2.2], opacity: [0.9, 0] }}
            transition={{ duration: 1, delay: TAP_AT + 0.4, repeat: 2, repeatDelay: 0.2 }}
          />
        </span>
      )}
      {extra?.kind === "rebalance" && <Rebalance key={runKey} feature={feature} runKey={runKey} reduced={reduced} />}

      <span className="t2-tour-bubble-anchor" style={bubble} aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.span
            key={`bubble-${runKey}`}
            className="t2-tour-bubble"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.45, ease: EASE, delay: reduced ? 0 : TAP_AT + 0.25 }}
          >
            <small>Étape {step + 1} / 2</small>
            {feature.points[step]}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  );
}

/** La capture du module, jouée comme un tutoriel en deux étapes. */
function Tour({ feature }: { feature: Feature }) {
  const ref = useRef<HTMLDivElement>(null);
  const { step, run, go, playing, reduced } = useTour(ref);
  const printing = useAfter(`${step}-${run}`, TAP_AT * 1000 + 150, reduced) && step === 1 && feature.extra?.kind === "print";

  return (
    <div ref={ref} className="t2-mp-tour" data-frame={feature.frame}>
      <motion.div
        className="t2-mp-device"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
      >
        <Frame feature={feature} printing={printing}>
          <Screen feature={feature} active={step} sizes="(max-width: 860px) 92vw, 900px" eager>
            <TourLayer feature={feature} step={step} run={run} reduced={reduced} />
          </Screen>
        </Frame>
      </motion.div>

      {/* Sur petit écran, le texte de l'étape passe sous le cadre au lieu de la bulle. */}
      <p className="t2-tour-caption" aria-hidden="true">
        <span className="t2-tour-step-num">{pad(step + 1)}</span> {feature.points[step]}
      </p>

      <div className="t2-tour-steps" role="group" aria-label={`Tutoriel ${feature.name}, en deux étapes`}>
        {feature.points.map((point, index) => (
          <button
            key={index}
            type="button"
            className="t2-tour-step"
            aria-pressed={step === index}
            onClick={() => go(index as Step)}
          >
            <span className="t2-tour-step-num" aria-hidden="true">
              {pad(index + 1)}
            </span>
            Étape {index + 1}
            <span className="sr-only"> : {point}</span>
            <span className="t2-tour-step-bar" aria-hidden="true">
              {step === index && (
                <b
                  key={`${run}-${playing}`}
                  data-playing={playing ? "true" : undefined}
                  style={{ animationDuration: `${STEP_MS}ms` }}
                />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Analytics : le tableau de bord codé s'anime seul ; les deux points restent à côté. */
function AdminCapture({ feature }: { feature: Feature }) {
  return (
    <div className="t2-mp-capture" data-frame={feature.frame}>
      <motion.div
        className="t2-mp-device"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
      >
        <AdminFrame />
      </motion.div>
      <ol className="t2-feat-points t2-mp-points">
        {feature.points.map((point, index) => (
          <li key={index}>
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
          {feature.frame === "admin" ? <AdminCapture feature={feature} /> : <Tour feature={feature} />}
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
