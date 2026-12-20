"use client";

/**
 * Fonctionnalités (doc § 4) : les modules, dans le design de l'ancienne
 * section Signature (lignes qui alternent texte et visuel, reliées par des traces).
 *
 * Animation « signature » de chaque module : une fois le visuel à l'écran, un
 * cadre cyan fait le point sur la zone de la capture qui illustre le premier
 * point, puis le second ; la capture zoome légèrement vers cette zone et le
 * point correspondant s'allume. Suspendue hors écran, coupée en mouvement réduit.
 * Analytics montre le tableau de bord direction recréé en code, qui s'anime seul.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { AdminScreen } from "@/components/landing-v2/admin-screen";
import { features, type Feature } from "@/components/landing-v2/features-data";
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

/** Zone active (0 ou 1), ou null tant que l'animation n'a pas commencé (ou si `enabled` est faux). */
export function useFocus(ref: RefObject<HTMLElement | null>, enabled = true) {
  const visible = useVisible(ref, "0px 0px -15% 0px");
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<0 | 1 | null>(null);
  const running = enabled && !reduced;

  useEffect(() => {
    if (!running || !visible) return;
    const timer = window.setTimeout(
      () => setActive((value) => (value === 0 ? 1 : 0)),
      active === null ? FIRST_FOCUS_MS : FOCUS_MS
    );
    return () => window.clearTimeout(timer);
  }, [active, visible, running]);

  return running ? active : null;
}

/* ────────────────────────────────────────────────────────────────────────
   Écran : capture (ou écran gris en attendant), zoom et cadre de mise au point.
   Tout est posé dans le même calque que l'image : les zones sont en % de l'image.
   ──────────────────────────────────────────────────────────────────────── */

export function Screen({
  feature,
  active,
  sizes = "(max-width: 860px) 90vw, 620px",
  eager = false,
  children,
}: {
  feature: Feature;
  active: 0 | 1 | null;
  sizes?: string;
  /** Image visible dès l'arrivée sur la page : chargée tout de suite. */
  eager?: boolean;
  /** Calques en plus (tutoriel de la page du module), dans le repère de l'image. */
  children?: ReactNode;
}) {
  const zone = active === null ? null : feature.zones[active];
  const cx = zone ? (zone.x + zone.w / 2) / 100 : 0.5;
  const cy = zone ? (zone.y + zone.h / 2) / 100 : 0.5;
  const image = feature.image;
  // Dans le téléphone, le zoom ferait passer le haut de la capture sous l'îlot.
  const zoom = zone && feature.frame !== "phone" ? ZOOM : 1;

  return (
    <motion.div
      className="t2-feat-media"
      data-image={image ? "true" : undefined}
      style={image ? { aspectRatio: `${image.width} / ${image.height}` } : undefined}
      initial={false}
      animate={{ scale: zoom, originX: cx, originY: cy }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      {image ? (
        <Image src={image.src} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="t2-feat-img" />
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

      {/* Cadre de mise au point : le reste de l'écran s'assombrit. */}
      <motion.span
        className="t2-feat-focus"
        initial={false}
        animate={
          zone
            ? { opacity: 1, left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.w}%`, height: `${zone.h}%` }
            : { opacity: 0 }
        }
        transition={{ duration: 0.9, ease: EASE }}
        aria-hidden="true"
      >
        {active !== null && <i>{`0${active + 1}`}</i>}
      </motion.span>

      {children}
    </motion.div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Cadres
   ──────────────────────────────────────────────────────────────────────── */

/** Proportions de l'écran : celles de la capture, sinon celles du cadre par défaut. */
const ratioStyle = (feature: Feature): CSSProperties | undefined =>
  feature.image ? { aspectRatio: `${feature.image.width} / ${feature.image.height}` } : undefined;

export function Frame({
  feature,
  printing = false,
  children,
}: {
  feature: Feature;
  /** Borne : le ticket papier sort de l'imprimante (étape 2 du tutoriel). */
  printing?: boolean;
  children: ReactNode;
}) {
  const label = feature.image
    ? `${feature.name} : capture de l'interface`
    : `${feature.name} : emplacement de la capture d'écran, à venir`;
  const withImage = feature.image ? "true" : undefined;

  if (feature.frame === "phone") {
    return (
      <Phone label={label} glow={false}>
        <div className="t2-feat-screen t2-feat-screen--phone" data-image={withImage}>
          {children}
        </div>
      </Phone>
    );
  }

  if (feature.frame === "kiosk") {
    return (
      <div className="t2-feat-kiosk" role="img" aria-label={label}>
        {/* Tablette durcie en paysage, sur un pied avec imprimante de tickets */}
        <div className="t2-feat-kiosk-body">
          <div className="t2-feat-screen t2-feat-screen--kiosk" data-image={withImage} style={ratioStyle(feature)}>
            {children}
          </div>
        </div>
        <span className="t2-feat-kiosk-neck" aria-hidden="true" />
        <span className="t2-feat-kiosk-printer" data-printing={printing ? "true" : undefined} aria-hidden="true">
          <span className="t2-feat-kiosk-slot" />
          <span className="t2-feat-kiosk-ticket">
            <b>A-043</b>
            <small>Agence Centrale</small>
          </span>
        </span>
        <span className="t2-feat-kiosk-foot" aria-hidden="true" />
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
      <div className="t2-feat-screen t2-feat-screen--wide" data-image={withImage} style={ratioStyle(feature)}>
        {children}
      </div>
    </div>
  );
}

/** Analytics : le tableau de bord direction de la landing, qui porte sa propre barre de fenêtre. */
export function AdminFrame() {
  const reduced = usePrefersReducedMotion();
  return (
    <div className="t2-feat-admin">
      <AdminScreen reduced={reduced} />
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
  const isAdmin = feature.frame === "admin";
  const active = useFocus(rowRef, !isAdmin);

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
        {isAdmin ? (
          <AdminFrame />
        ) : (
          <Frame feature={feature}>
            <Screen feature={feature} active={active} />
          </Frame>
        )}
      </motion.div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Traces entre les visuels (comme dans l'ancienne Signature)
   ──────────────────────────────────────────────────────────────────────── */

const FRAME_SELECTOR = ".t2-feat-browser, .t2-phone, .t2-feat-kiosk, .t2-feat-admin";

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

/** Queue Engine n'apparaît pas ici : l'Écosystème l'explique déjà. */
const landingFeatures = features.filter((feature) => !feature.hiddenOnLanding);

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
          {landingFeatures.map((feature, index) => (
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
