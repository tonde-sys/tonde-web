"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, MessageSquareText, Monitor, MoveDown, Smartphone, Tv, User } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { requestDrop } from "@/components/landing-v2/mesh-background";
import {
  AppChip,
  EASE,
  GlowFilter,
  HeroTitle,
  Trace,
  elbowH,
  useElementSize,
  useGlowId,
  usePrefersReducedMotion,
  useVisible,
} from "@/components/landing-v2/primitives";
import {
  Banner,
  CalledScreen,
  HomeScreen,
  LiveTicketScreen,
  Phone,
  ScreenSwap,
  type Notice,
} from "@/components/landing-v2/phone";

const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/* ────────────────────────────────────────────────────────────────────────
   Scène : le ticket A-042 avance, et l'agence avance avec lui
   ──────────────────────────────────────────────────────────────────────── */

type PhaseId = "w3" | "w2" | "w1" | "next" | "called" | "live";

/**
 * Une boucle d'environ 17 s. `room` : numéro affiché sur l'écran de salle
 * et guichet qui l'appelle. Quand A-041 est appelé, A-042 devient le prochain.
 */
const PHASES: { id: PhaseId; ms: number; ahead: number; room: [string, number] }[] = [
  { id: "w3", ms: 2600, ahead: 3, room: ["A-038", 2] },
  { id: "w2", ms: 2200, ahead: 2, room: ["A-039", 1] },
  { id: "w1", ms: 2200, ahead: 1, room: ["A-040", 4] },
  { id: "next", ms: 3200, ahead: 0, room: ["A-041", 2] },
  { id: "called", ms: 3400, ahead: 0, room: ["A-042", 3] },
  { id: "live", ms: 3800, ahead: 0, room: ["A-042", 3] },
];

const NEXT_NOTICE: Notice = {
  id: "next",
  title: "Vous êtes le prochain",
  text: "Banque Horizon · Préparez-vous, le guichet 3 vous attend.",
};

/** Valeur qui défile verticalement quand elle change. Sans fondu : la case n'est jamais vide. */
function Roll({ value }: { value: string }) {
  return (
    <span className="t2-fc-roll">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          initial={{ y: "-105%" }}
          animate={{ y: "0%" }}
          exit={{ y: "105%" }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function FloatCard({
  className,
  hot = false,
  delay,
  children,
}: {
  className: string;
  hot?: boolean;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={cx("t2-fc", className)}
      data-hot={hot ? "true" : undefined}
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      aria-hidden="true"
    >
      <div className="t2-fc-inner">{children}</div>
    </motion.div>
  );
}

function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const phase = PHASES[index];

  useEffect(() => {
    if (!visible || reduced) return;
    const timer = window.setTimeout(() => setIndex((value) => (value + 1) % PHASES.length), phase.ms);
    return () => window.clearTimeout(timer);
  }, [index, phase.ms, visible, reduced]);

  // L'appel au guichet fait tomber une goutte derrière le téléphone.
  useEffect(() => {
    if (phase.id !== "called" || !visible || reduced) return;
    const phone = ref.current?.querySelector<HTMLElement>(".t2-phone");
    if (!phone) return;
    const box = phone.getBoundingClientRect();
    requestDrop(box.left + box.width / 2, box.top + box.height * 0.45);
  }, [phase.id, visible, reduced]);

  const screen = phase.id === "called" ? "called" : phase.id === "live" ? "live" : "home";
  const called = phase.id === "called";
  const sms = phase.id === "next" || called;
  const [roomNumber, roomDesk] = phase.room;
  const desk = called ? "Appelle A-042" : phase.id === "live" ? "Sert A-042" : "Sert A-037";

  return (
    <div ref={ref} className="t2-hero-device">
      <Phone label="Application TONDE : le ticket A-042 avance dans la file jusqu'à l'appel au guichet 3">
        <ScreenSwap id={screen}>
          {screen === "home" && <HomeScreen state={phase.id === "next" ? "next" : "waiting"} ahead={phase.ahead} />}
          {screen === "called" && <CalledScreen />}
          {screen === "live" && <LiveTicketScreen scanning />}
        </ScreenSwap>
        <Banner notice={phase.id === "next" ? NEXT_NOTICE : null} />
      </Phone>

      <FloatCard className="t2-fc--room" hot={called} delay={1.1}>
        <span className="t2-fc-ic">
          <Tv />
        </span>
        <span className="t2-fc-body">
          <small>Écran de salle</small>
          <b>
            <Roll value={roomNumber} /> <span className="t2-fc-arrow">→</span> <Roll value={`Guichet ${roomDesk}`} />
          </b>
        </span>
      </FloatCard>

      <FloatCard className="t2-fc--desk" hot={called} delay={1.35}>
        <span className="t2-fc-ic">
          <Monitor />
        </span>
        <span className="t2-fc-body">
          <small>Poste guichet 3</small>
          <b>
            <Roll value={desk} />
          </b>
        </span>
        <span className="t2-fc-key" data-pressed={called ? "true" : undefined}>
          Suivant
        </span>
      </FloatCard>

      <AnimatePresence>
        {sms && (
          <motion.div
            key="sms"
            className="t2-fc t2-fc--sms"
            initial={{ opacity: 0, x: -16, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE }}
            aria-hidden="true"
          >
            <div className="t2-fc-inner">
              <span className="t2-fc-ic t2-fc-ic--sms">
                <MessageSquareText />
              </span>
              <span className="t2-fc-body">
                <small>SMS · +257 79 •• •• 56</small>
                <b>
                  <Roll value={called ? "A-042 : allez au guichet 3." : "A-042 : vous êtes le prochain."} />
                </b>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Bandeau : la file entre dans TONDE, les tickets partent vers les écrans
   ──────────────────────────────────────────────────────────────────────── */

const PORTS = [
  { icon: Smartphone, label: "Mobile" },
  { icon: Monitor, label: "Guichet" },
  { icon: Tv, label: "Écran de salle" },
];

/** Personnes dans la file (une entre dans la puce à chaque pas). */
const QUEUE = 5;
/** Secondes entre deux pas de la file : doit rester synchronisé avec les animations CSS (10 s, 6 s, 2 s). */
const STEP = 2;

function HeroFlow() {
  const [ref, { width }] = useElementSize<HTMLDivElement>();
  const glow = useGlowId();
  const compact = width > 0 && width < 640;
  const h = compact ? 150 : 180;
  const cy = h / 2;
  const w = Math.max(width, 320);
  const mid = w / 2;
  const chip = compact ? 38 : 48;
  const run = mid - chip - (compact ? 16 : 24);
  const port = compact ? 14 : 18;
  const portX = compact ? w - 30 : Math.min(w - 170, mid + 360);
  const spread = compact ? 40 : 56;
  const ports = PORTS.map((item, i) => ({ ...item, y: cy + (i - 1) * spread }));
  const start = mid + chip + 4;
  const bend = start + (portX - port - start) * 0.42;
  const posts: number[] = [];
  if (!compact) for (let x = run - 34; x > 16; x -= 96) posts.push(x);

  return (
    <div
      ref={ref}
      className="t2-flow"
      style={{ "--run": `${run}px`, height: h } as CSSProperties}
      aria-hidden="true"
    >
      {width > 0 && (
        <>
          <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
            <GlowFilter id={glow} />
            {/* Couloir de la file : deux sangles tendues entre des poteaux */}
            <path d={`M0,${cy - 22} H${run}`} className="t2-flow-belt" />
            <path d={`M0,${cy + 22} H${run}`} className="t2-flow-belt" />
            {posts.map((x) => (
              <g key={x}>
                <circle cx={x} cy={cy - 22} r={3.5} className="t2-flow-post" />
                <circle cx={x} cy={cy + 22} r={3.5} className="t2-flow-post" />
              </g>
            ))}
            {/* Sorties : à chaque entrée, un ticket part vers un écran, à tour de rôle */}
            {ports.map((item, i) => {
              const d = elbowH(start, cy, bend, portX - port - 4, item.y, 16);
              return (
                <g key={item.label}>
                  <path d={d} className="t2-trace" />
                  <path
                    d={d}
                    pathLength={1}
                    className="t2-flow-spark"
                    style={{ "--delay": `${i * STEP}s` } as CSSProperties}
                    filter={`url(#${glow})`}
                  />
                </g>
              );
            })}
            {/* Vers la section suivante */}
            <Trace d={`M${mid},${cy + chip + 12} V${h}`} duration={2.6} delay={0.8} filterId={glow} />
          </svg>

          {Array.from({ length: QUEUE }, (_, i) => (
            <span
              key={i}
              className="t2-flow-person"
              style={{ top: cy, "--slot": i / QUEUE, animationDelay: `${-i * STEP}s` } as CSSProperties}
            >
              <User />
            </span>
          ))}

          <div className="t2-flow-chip" style={{ left: mid, top: cy }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: EASE, delay: 0.6 }}
            >
              <span className="t2-flow-orbit" />
              <AppChip size={compact ? "md" : "base"} className="t2-flow-beat" />
            </motion.div>
          </div>

          {ports.map((item, i) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="t2-flow-port"
                style={{ left: portX - port, top: item.y, "--delay": `${i * STEP + 1.1}s` } as CSSProperties}
              >
                <span className="t2-flow-port-ic">
                  <Icon />
                </span>
                {!compact && <span className="t2-flow-port-label">{item.label}</span>}
              </span>
            );
          })}

          {!compact && (
            <span className="t2-flow-caption" style={{ top: cy + 36 }}>
              La file d&apos;attente
            </span>
          )}
        </>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Hero
   ──────────────────────────────────────────────────────────────────────── */

export function Hero() {
  const { open: openDemo } = useDemoRequest();
  return (
    <section
      id="top"
      className="t2-hero"
      data-orb="0.42,0.02,1.2,0.6,0.6"
      data-orb-mobile="0,-0.22,1.1,0.55,0.6"
      aria-labelledby="t2-hero-title"
    >
      <div className="t2-container t2-hero-grid">
        <div className="t2-hero-copy">
          <motion.p
            className="t2-hero-fact"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
          >
            Temps réel · Hors ligne d&apos;abord · SMS &amp; WhatsApp
          </motion.p>
          <HeroTitle
            id="t2-hero-title"
            className="t2-hero-title"
            lines={[{ text: "Attendre son tour," }, { text: "sans faire la queue.", mark: "queue." }]}
          />
          <motion.p
            className="t2-hero-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.85 }}
          >
            TONDE remplace la file debout par un ticket en direct sur le téléphone. Vos clients suivent leur place,
            vos guichets appellent, votre direction voit tout en temps réel.
          </motion.p>
          <motion.div
            className="t2-hero-ctas"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 1 }}
          >
            <button type="button" className="t2-store" onClick={() => openDemo({ source: "v2-hero" })}>
              <span className="t2-store-icon">
                <CalendarCheck aria-hidden="true" />
              </span>
              <span className="t2-store-text">
                <small>Pour votre institution</small>
                <b>Demander une démo</b>
              </span>
            </button>
            <a href="#parcours" className="t2-store">
              <span className="t2-store-icon t2-store-icon--ghost">
                <MoveDown aria-hidden="true" />
              </span>
              <span className="t2-store-text">
                <small>En quatre étapes</small>
                <b>Voir le parcours</b>
              </span>
            </a>
          </motion.div>
        </div>

        <motion.div
          className="t2-hero-stage"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
        >
          <HeroStage />
        </motion.div>
      </div>

      <HeroFlow />
    </section>
  );
}
