"use client";

/**
 * Fonctionnalités (doc § 4) : les 7 modules, dans le design de l'ancienne
 * section Signature (lignes qui alternent texte et visuel, reliées par des traces).
 *
 * Animation « signature » de chaque module : une fois le visuel à l'écran, un
 * cadre cyan fait le point sur la zone de la capture qui illustre le premier
 * point, puis le second ; la capture zoome légèrement vers cette zone et le
 * point correspondant s'allume. Suspendue hors écran, coupée en mouvement réduit.
 */

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { features, type Feature, type FeatureZone } from "@/components/landing-v2/features-data";
import {
  EASE,
  GlowFilter,
  Kicker,
  Reveal,
  SectionTitle,
  Trace,
  elbowV,
  layoutBox,
  useGlowId,
  usePrefersReducedMotion,
  useVisible,
} from "@/components/landing-v2/primitives";
import { Phone } from "@/components/landing-v2/phone";

/** Durée du point sur chaque zone, en millisecondes. */
const FOCUS_MS = 3800;
/** Délai avant le premier point, le temps que le visuel finisse d'entrer. */
const FIRST_FOCUS_MS = 1200;
/** Zoom de la capture vers la zone mise en avant. */
const ZOOM = 1.06;

/** Zone active (0 ou 1), ou null tant que l'animation n'a pas commencé. */
export function useFocus(ref: RefObject<HTMLElement | null>) {
  const visible = useVisible(ref, "0px 0px -15% 0px");
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<0 | 1 | null>(null);

  useEffect(() => {
    if (reduced) {
      setActive(null);
      return;
    }
    if (!visible) return;
    const timer = window.setTimeout(
      () => setActive((value) => (value === 0 ? 1 : 0)),
      active === null ? FIRST_FOCUS_MS : FOCUS_MS
    );
    return () => window.clearTimeout(timer);
  }, [active, visible, reduced]);

  return active;
}

/* ────────────────────────────────────────────────────────────────────────
   Écran : capture (ou écran gris en attendant), zoom et cadre de mise au point
   ──────────────────────────────────────────────────────────────────────── */

export function Screen({ feature, active }: { feature: Feature; active: 0 | 1 | null }) {
  const zone: FeatureZone | null = active === null ? null : feature.zones[active];
  const cx = zone ? (zone.x + zone.w / 2) / 100 : 0.5;
  const cy = zone ? (zone.y + zone.h / 2) / 100 : 0.5;
  const scale = zone ? ZOOM : 1;

  return (
    <>
      <motion.div
        className="t2-feat-media"
        initial={false}
        animate={{ scale, originX: cx, originY: cy }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        {feature.image ? (
          <Image
            src={feature.image}
            alt=""
            fill
            sizes="(max-width: 860px) 90vw, 560px"
            className="t2-feat-img"
          />
        ) : (
          <div className="t2-feat-placeholder">
            {/* Emplacements des deux zones, pour situer la mise au point. */}
            {feature.zones.map((z, index) => (
              <span
                key={index}
                className="t2-feat-slot"
                style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}
              />
            ))}
            <span className="t2-feat-placeholder-label">
              <b>{feature.name}</b>
              <small>Capture à venir</small>
            </span>
          </div>
        )}
      </motion.div>

      {/* Cadre de mise au point : suit la zone, à la taille qu'elle a une fois zoomée. */}
      <motion.span
        className="t2-feat-focus"
        initial={false}
        animate={
          zone
            ? {
                opacity: 1,
                left: `${cx * 100 - (zone.w * ZOOM) / 2}%`,
                top: `${cy * 100 - (zone.h * ZOOM) / 2}%`,
                width: `${zone.w * ZOOM}%`,
                height: `${zone.h * ZOOM}%`,
              }
            : { opacity: 0 }
        }
        transition={{ duration: 0.9, ease: EASE }}
        aria-hidden="true"
      >
        {active !== null && <i>{`0${active + 1}`}</i>}
      </motion.span>
    </>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Cadres
   ──────────────────────────────────────────────────────────────────────── */

export function Frame({ feature, children }: { feature: Feature; children: ReactNode }) {
  const label = feature.image
    ? `${feature.name} : capture de l'interface`
    : `${feature.name} : emplacement de la capture d'écran, à venir`;

  if (feature.frame === "phone") {
    return (
      <Phone label={label} glow={false}>
        <div className="t2-feat-screen t2-feat-screen--phone">{children}</div>
      </Phone>
    );
  }

  if (feature.frame === "kiosk") {
    return (
      <div className="t2-feat-kiosk" role="img" aria-label={label}>
        <div className="t2-feat-kiosk-body">
          <div className="t2-feat-screen t2-feat-screen--kiosk">{children}</div>
          {/* Fente d'impression : le ticket papier sort de la borne */}
          <span className="t2-feat-kiosk-slot" aria-hidden="true">
            <i />
          </span>
        </div>
        <span className="t2-feat-kiosk-stand" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="t2-feat-browser" role="img" aria-label={label}>
      <div className="t2-feat-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>TONDE · {feature.name}</span>
      </div>
      <div className="t2-feat-screen t2-feat-screen--wide">{children}</div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Une ligne : texte du module et visuel
   ──────────────────────────────────────────────────────────────────────── */

function FeatureRow({
  feature,
  index,
  deviceRef,
}: {
  feature: Feature;
  index: number;
  deviceRef: (node: HTMLDivElement | null) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const active = useFocus(rowRef);

  return (
    <div
      ref={rowRef}
      className={index % 2 === 1 ? "t2-feat-row t2-feat-row--flip" : "t2-feat-row"}
      data-frame={feature.frame}
    >
      <Reveal className="t2-feat-copy">
        <h3 className="t2-feat-title">{feature.name}</h3>
        <p className="t2-feat-sub">{feature.subtitle}</p>
        <ol className="t2-feat-points">
          {feature.points.map((point, i) => (
            <li key={i} data-active={active === i ? "true" : undefined}>
              <span className="t2-feat-num" aria-hidden="true">{`0${i + 1}`}</span>
              {point}
            </li>
          ))}
        </ol>
        <a href={`/fonctionnalites/${feature.slug}`} className="t2-feat-more">
          En savoir plus
          <span className="sr-only"> sur {feature.name}</span>
          <ArrowRight aria-hidden="true" />
        </a>
      </Reveal>

      <motion.div
        ref={deviceRef}
        className="t2-feat-device"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <Frame feature={feature}>
          <Screen feature={feature} active={active} />
        </Frame>
      </motion.div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Traces entre les visuels (comme dans l'ancienne Signature)
   ──────────────────────────────────────────────────────────────────────── */

const FRAME_SELECTOR = ".t2-feat-browser, .t2-phone, .t2-feat-kiosk";

function Connectors({
  container,
  devices,
}: {
  container: RefObject<HTMLDivElement | null>;
  devices: RefObject<Array<HTMLDivElement | null>>;
}) {
  const glow = useGlowId();
  const [paths, setPaths] = useState<string[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });

  // Effet passif : la ref du conteneur parent n'est attachée qu'après les effets de layout des enfants.
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const compute = () => {
      const nodes = devices.current ?? [];
      const next: string[] = [];
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = layoutBox(nodes[i]?.querySelector<HTMLElement>(FRAME_SELECTOR), root);
        const b = layoutBox(nodes[i + 1]?.querySelector<HTMLElement>(FRAME_SELECTOR), root);
        if (!a || !b) continue;
        const sx = a.x + a.w / 2;
        const sy = a.y + a.h + 18;
        const ex = b.x + b.w / 2;
        const ey = b.y - 18;
        next.push(elbowV(sx, sy, (sy + ey) / 2, ex, ey, 26));
      }
      setPaths(next);
      setBox({ w: root.offsetWidth, h: root.offsetHeight });
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(root);
    return () => observer.disconnect();
  }, [container, devices]);

  if (!box.w) return null;
  return (
    <svg className="t2-feat-links" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
      <GlowFilter id={glow} />
      {paths.map((d, index) => (
        <Trace key={index} d={d} duration={3.4} delay={index * 0.6} filterId={glow} />
      ))}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Section
   ──────────────────────────────────────────────────────────────────────── */

export function Features() {
  const rowsRef = useRef<HTMLDivElement>(null);
  const deviceRefs = useRef<Array<HTMLDivElement | null>>([]);

  return (
    <section
      id="fonctionnalites"
      className="t2-section t2-hue-blue t2-feat"
      data-orb="-0.45,0,0.9,0.46,0.55"
      aria-labelledby="t2-feat-title"
    >
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>Fonctionnalités</Kicker>
          <SectionTitle
            id="t2-feat-title"
            className="t2-h2"
            lines={["Tout l'écosystème pour orchestrer", <span key="b" className="t2-dim">vos flux de bout en bout.</span>]}
          />
          <Reveal delay={0.15}>
            <p className="t2-lead t2-feat-lead">
              Du premier clic sur mobile ou sur borne jusqu&apos;à l&apos;analyse décisionnelle, chaque module fonctionne en
              parfaite synchronisation.
            </p>
          </Reveal>
        </header>

        <div ref={rowsRef} className="t2-feat-rows">
          <Connectors container={rowsRef} devices={deviceRefs} />
          {features.map((feature, index) => (
            <FeatureRow
              key={feature.slug}
              feature={feature}
              index={index}
              deviceRef={(node) => {
                deviceRefs.current[index] = node;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
