"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BellRing, CalendarClock, User } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { Roll } from "@/components/landing-v2/hero";
import {
  AppChip,
  EASE,
  GlowFilter,
  Kicker,
  Reveal,
  SectionTitle,
  elbowH,
  layoutBox,
  useElementSize,
  useGlowId,
  usePrefersReducedMotion,
  useVisible,
} from "@/components/landing-v2/primitives";
import { otherSector, solutions, type Solution } from "@/components/landing-v2/solutions-data";

/** Un pas de la scène : un ticket sort de la puce et part vers un service. */
const TICK_MS = 1750;
/** Pas par secteur avant de passer au suivant (environ 7 s, 8,75 s pour le parcours patient). */
const cycleOf = (solution: Solution) => (solution.signature === "journey" ? 5 : 4);
/** Personnes dans la file : l'animation CSS `t2-queue` a 5 places. */
const QUEUE = 5;
/** Personnes en attente à chaque service au départ. */
const WAITING = [3, 2, 4, 1];

/* ────────────────────────────────────────────────────────────────────────
   Ce que la scène montre à chaque pas, selon l'animation du secteur
   ──────────────────────────────────────────────────────────────────────── */

type Beat = {
  /** Numéro du ticket qui sort de la puce. */
  ticket: string;
  /** Service vers lequel il part. */
  route: number;
  /** Ticket prioritaire : trace et talon orange. */
  urgent: boolean;
  /** Talon droit du ticket : libellé, puis valeur en mono. */
  label: string;
  value: string;
  /** La valeur est une alerte (orange). */
  hot?: boolean;
  /** La valeur s'imprime caractère par caractère (horodatage). */
  print?: boolean;
  /** Banques : état du réseau. */
  net?: "on" | "off" | "sync";
  /** Éducation : le créneau réservé rejoint la file, puis l'alerte mobile. */
  slot?: "join" | "alert";
};

const PLATES = ["AB 123 C", "CD 482 A", "AMB 112", "KT 915 D"];
const ETAS = ["10:40", "10:37", "10:34", "10:31"];
const STAMP_START = 9 * 3600 + 12 * 60 + 4;

const pad = (value: number, size = 2) => String(value).padStart(size, "0");
const ticketOf = (solution: Solution, offset: number) => `${solution.series}-${pad(solution.ticket + offset, 3)}`;
const clock = (seconds: number) =>
  `${pad(Math.floor(seconds / 3600) % 24)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;

function beatOf(solution: Solution, tick: number): Beat {
  const step = tick % cycleOf(solution);
  const ticket = ticketOf(solution, tick);
  switch (solution.signature) {
    case "plate": {
      // Essence, Gasoil, puis une ambulance (Flottes) passe devant.
      const urgent = step === 2;
      return {
        ticket,
        route: urgent ? 2 : step % 2,
        urgent,
        label: urgent ? "Prioritaire" : "Plaque",
        value: PLATES[step],
        hot: urgent,
      };
    }
    case "offline": {
      const net = step === 0 ? "on" : step === 3 ? "sync" : "off";
      const value = net === "on" ? "En ligne" : net === "off" ? "Hors ligne" : "Synchronisé";
      return { ticket, route: tick % 3, urgent: false, label: "Réseau", value, hot: net === "off", net };
    }
    case "slot":
      return {
        ticket,
        route: tick % 3,
        urgent: false,
        label: "Créneau",
        value: step === 0 ? "Sans RDV" : "RDV 10:30",
        slot: step === 1 ? "join" : step === 3 ? "alert" : undefined,
      };
    case "journey": {
      // H-017 passe d'étape en étape ; au 2e pas, une urgence passe devant à la consultation.
      if (step === 1) return { ticket: "U-003", route: 1, urgent: true, label: "Urgence", value: solution.ports[1], hot: true };
      const route = step === 0 ? 0 : step - 1;
      return {
        ticket: ticketOf(solution, 0),
        route,
        urgent: false,
        label: `Étape ${route + 1}/${solution.ports.length}`,
        value: solution.ports[route],
      };
    }
    case "stamp":
      return { ticket, route: tick % 3, urgent: false, label: "Émis à", value: clock(STAMP_START + tick * 47), print: true };
    case "eta":
      return { ticket, route: tick % 4, urgent: false, label: "Revenez vers", value: ETAS[step] };
  }
}

/** Attente à chaque service : à chaque pas, un service sert une personne, puis le ticket arrive à son service. */
function waitingAt(solution: Solution, tick: number) {
  const counts = WAITING.slice(0, solution.ports.length);
  for (let k = 1; k <= tick; k += 1) {
    const served = k % counts.length;
    if (counts[served] > 0) counts[served] -= 1;
    counts[beatOf(solution, k).route] += 1;
  }
  return counts;
}

/* ────────────────────────────────────────────────────────────────────────
   Scène : la file entre dans la puce, le ticket sort et part vers un service
   ──────────────────────────────────────────────────────────────────────── */

function Ticket({ beat }: { beat: Beat }) {
  return (
    <div className="t2-sol-tk" data-hot={beat.urgent || beat.hot ? "true" : undefined}>
      <span className="t2-sol-tk-num">
        <small>Ticket</small>
        <b>{beat.ticket}</b>
      </span>
      <span className="t2-sol-tk-info">
        <small>
          <Roll value={beat.label} />
        </small>
        {beat.print ? (
          <b key={beat.value} className="t2-sol-print" style={{ "--chars": beat.value.length } as CSSProperties}>
            {beat.value}
          </b>
        ) : (
          <b>
            <Roll value={beat.value} />
          </b>
        )}
      </span>
    </div>
  );
}

function Scene({ solution, tick, running }: { solution: Solution; tick: number; running: boolean }) {
  const [ref, { width }] = useElementSize<HTMLDivElement>();
  const glow = useGlowId();
  const compact = width > 0 && width < 560;
  const w = Math.max(width, 300);
  const h = 250;
  const cy = compact ? 150 : 148;
  const chipR = compact ? 30 : 38;
  const n = solution.ports.length;
  const portW = compact ? 148 : 176;
  const portX = w - portW;
  const chipX = Math.round(compact ? Math.min(w * 0.36, portX - 70) : Math.min(w * 0.4, portX - 160));
  const run = chipX - chipR - 16;
  const spread = (compact ? 42 : 50) * (n === 4 ? 0.84 : 1);
  const portY = (i: number) => Math.round(cy + (i - (n - 1) / 2) * spread);
  const start = chipX + chipR + 6;
  const end = portX - 6;
  const bend = start + (end - start) * 0.45;
  const paths = solution.ports.map((_, i) => elbowH(start, cy, bend, end, portY(i), 14));
  const beat = beatOf(solution, tick);
  const waiting = waitingAt(solution, tick);
  const seconds = (ms: number) => `${(ms / 1000).toFixed(2)}s`;
  const ticketTop = 6;
  const ticketBottom = ticketTop + 58;

  return (
    <div
      ref={ref}
      className="t2-sol-scene"
      data-compact={compact ? "true" : undefined}
      data-running={running ? "true" : "false"}
      data-net={beat.net}
      style={{ height: h, "--run": `${run}px` } as CSSProperties}
      aria-hidden="true"
    >
      {/* Point d'entrée de la file : la trace venue du talon actif s'y raccorde. */}
      <span className="t2-sol-entry" style={{ top: cy }} />

      {width > 0 && (
        <>
          <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
            <GlowFilter id={glow} />
            {/* Couloir de la file */}
            <path d={`M0,${cy - 22} H${run}`} className="t2-flow-belt" />
            <path d={`M0,${cy + 22} H${run}`} className="t2-flow-belt" />
            {/* Le ticket sort de la puce par le haut */}
            <path d={`M${chipX},${cy - chipR - 4} V${ticketBottom + 4}`} className="t2-sol-feed" />
            {paths.map((d, i) => (
              <path key={`${solution.slug}-${i}`} d={d} className="t2-trace" />
            ))}
            {/* Le ticket du pas courant part vers son service ; orange s'il est prioritaire. */}
            <path
              key={`${solution.slug}-${tick}`}
              d={paths[beat.route]}
              pathLength={1}
              className="t2-sol-shot"
              data-urgent={beat.urgent ? "true" : undefined}
              filter={`url(#${glow})`}
            />
          </svg>

          {Array.from({ length: QUEUE }, (_, i) => (
            <span
              key={i}
              className="t2-flow-person"
              style={
                {
                  top: cy,
                  "--slot": i / QUEUE,
                  animationDuration: seconds(TICK_MS * QUEUE),
                  animationDelay: `-${seconds(TICK_MS * i)}`,
                } as CSSProperties
              }
            >
              <User />
            </span>
          ))}

          {/* Éducation : le créneau réservé rejoint la file à son heure. */}
          <AnimatePresence>
            {beat.slot === "join" && (
              <motion.span
                key={`slot-${tick}`}
                className="t2-sol-tag"
                style={{ top: cy }}
                initial={{ x: 0, opacity: 0 }}
                animate={{ x: Math.max(run - 96, 0), opacity: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 1.3, ease: EASE }}
              >
                <CalendarClock />
                RDV 10:30
              </motion.span>
            )}
          </AnimatePresence>

          <div className="t2-sol-chip" style={{ left: chipX, top: cy }}>
            <span className="t2-flow-orbit" />
            <AppChip size="md" className="t2-flow-beat" />
          </div>

          {/* Le ticket courant, imprimé par la puce */}
          <div className="t2-sol-tk-slot" data-compact={compact ? "true" : undefined} style={{ left: compact ? 0 : chipX, top: ticketTop }}>
            <AnimatePresence initial={false}>
              <motion.div
                key={`${solution.slug}-${beat.ticket}`}
                className="t2-sol-tk-wrap"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <Ticket beat={beat} />
              </motion.div>
            </AnimatePresence>
          </div>

          {!compact && (
            <span className="t2-sol-ports-cap" style={{ left: portX, top: portY(0) - 34 }}>
              Service <span>En attente</span>
            </span>
          )}
          {solution.ports.map((label, i) => (
            <span
              key={i}
              className="t2-sol-port"
              data-active={beat.route === i ? "true" : undefined}
              data-urgent={beat.route === i && beat.urgent ? "true" : undefined}
              style={{ left: portX, top: portY(i), width: portW }}
            >
              <i />
              <span className="t2-sol-port-name">
                <Roll value={label} />
              </span>
              <b>
                <Roll value={String(waiting[i])} />
              </b>
            </span>
          ))}

          {/* Éducation : alerte mobile */}
          <AnimatePresence>
            {beat.slot === "alert" && (
              <motion.span
                key="alert"
                className="t2-sol-toast"
                style={{ top: cy + 44 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <BellRing />
                Votre tour dans 5&nbsp;min
              </motion.span>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Trace du talon actif vers l'entrée de la file (desktop)
   ──────────────────────────────────────────────────────────────────────── */

type Link = { d: string; x: number; y: number };

function useLink(
  gridRef: RefObject<HTMLDivElement | null>,
  tabRefs: RefObject<Array<HTMLButtonElement | null>>,
  index: number
) {
  const [link, setLink] = useState<Link | null>(null);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const measure = () => {
      const tab = layoutBox(tabRefs.current[index], grid);
      const entry = layoutBox(grid.querySelector<HTMLElement>(".t2-sol-entry"), grid);
      // Talons au-dessus du panneau (mobile) : pas de trace.
      if (!tab || !entry || entry.x < tab.x + tab.w + 24) {
        setLink(null);
        return;
      }
      const sx = tab.x + tab.w;
      const sy = tab.y + tab.h / 2;
      // Jamais tout à fait droite : le chemin garde la même forme et peut s'animer d'un talon à l'autre.
      const ey = Math.abs(entry.y - sy) < 1 ? sy + 1 : entry.y;
      setLink({ d: elbowH(sx, sy, sx + (entry.x - sx) / 2, entry.x, ey, 18), x: sx, y: sy });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    const panel = grid.querySelector(".t2-sol-panel");
    if (panel) observer.observe(panel);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => observer.disconnect();
  }, [gridRef, tabRefs, index]);
  return link;
}

/* ────────────────────────────────────────────────────────────────────────
   Section
   ──────────────────────────────────────────────────────────────────────── */

type State = { index: number; tick: number; locked: boolean };

export function Solutions() {
  const { open: openDemo } = useDemoRequest();
  const reduced = usePrefersReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const glow = useGlowId();
  const visible = useVisible(stageRef);
  const [state, setState] = useState<State>({ index: 0, tick: 0, locked: false });
  const running = visible && !reduced;
  const solution = solutions[state.index];
  const auto = !state.locked && !reduced;
  const link = useLink(gridRef, tabRefs, state.index);

  // Un seul minuteur : il fait avancer la scène et, tant que personne n'a choisi, passe au secteur suivant.
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setState((current) => {
        const next = current.tick + 1;
        if (!current.locked && next >= cycleOf(solutions[current.index])) {
          return { ...current, index: (current.index + 1) % solutions.length, tick: 0 };
        }
        return { ...current, tick: next };
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  // Mobile : la rangée de talons suit le secteur actif, sans faire défiler la page.
  useEffect(() => {
    const list = listRef.current;
    const tab = tabRefs.current[state.index];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [state.index, reduced]);

  const select = (index: number, focus = false) => {
    setState({ index, tick: 0, locked: true });
    if (focus) tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = solutions.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: state.index === last ? 0 : state.index + 1,
      ArrowDown: state.index === last ? 0 : state.index + 1,
      ArrowLeft: state.index === 0 ? last : state.index - 1,
      ArrowUp: state.index === 0 ? last : state.index - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(moves[event.key], true);
  };

  const linkMove = { duration: reduced ? 0 : 0.6, ease: EASE };

  return (
    <section
      id="solutions"
      className="t2-section t2-sol"
      data-running={running ? "true" : "false"}
      data-orb="0.55,0.05,0.95,0.34,0.5"
      aria-labelledby="t2-sol-title"
    >
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>Solutions</Kicker>
          <SectionTitle
            id="t2-sol-title"
            className="t2-h2"
            lines={["Une gestion de flux", <span key="b" className="t2-dim">calibrée pour chaque métier.</span>]}
          />
          <Reveal delay={0.15}>
            <p className="t2-lead t2-sol-sub">
              Des parcours usagers adaptés aux contraintes réelles de vos agences, campus, établissements de santé et
              guichets publics.
            </p>
          </Reveal>
        </header>

        <Reveal>
          <div ref={gridRef} className="t2-sol-grid">
            <div
              ref={listRef}
              className="t2-sol-tabs"
              role="tablist"
              aria-label="Secteurs d'activité"
              onKeyDown={onKeyDown}
            >
              {solutions.map((item, index) => {
                const selected = index === state.index;
                return (
                  <button
                    key={item.slug}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`t2-sol-tab-${item.slug}`}
                    className="t2-sol-stub"
                    aria-selected={selected}
                    aria-controls="t2-sol-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(index)}
                  >
                    <span className="t2-sol-stub-series" aria-hidden="true">
                      {item.series}
                    </span>
                    <span className="t2-sol-stub-body">
                      <b>{item.name}</b>
                      <small>{item.precision}</small>
                    </span>
                    {selected && auto && (
                      <span
                        key={state.index}
                        className="t2-sol-stub-timer"
                        style={{ animationDuration: `${(cycleOf(item) * TICK_MS) / 1000}s` }}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              ref={stageRef}
              id="t2-sol-panel"
              className="t2-sol-panel"
              role="tabpanel"
              aria-labelledby={`t2-sol-tab-${solution.slug}`}
            >
              <motion.div
                key={`head-${solution.slug}`}
                className="t2-sol-panel-head"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <span className="t2-sol-panel-series">
                  Série {solution.series} · {solution.name}
                </span>
                <h3 className="t2-sol-hook">{solution.hook}</h3>
              </motion.div>

              <Scene solution={solution} tick={state.tick} running={running} />

              <motion.div
                key={`copy-${solution.slug}`}
                className="t2-sol-copy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <div>
                  <h4 className="t2-sol-label">Défi opérationnel</h4>
                  <p>{solution.challenge}</p>
                </div>
                <div>
                  <h4 className="t2-sol-label">Apport TONDE</h4>
                  <ul>
                    {solution.contributions.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>

              <div className="t2-sol-actions">
                <button
                  type="button"
                  className="t2-btn t2-btn--solid"
                  onClick={() => openDemo({ source: `v2-solutions-${solution.slug}`, sector: solution.demoSector })}
                >
                  Planifier une démo
                </button>
                <Link href={`/solutions/${solution.slug}`} className="t2-sol-more">
                  Découvrir la solution {solution.short}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Le talon actif alimente la file : la trace traverse l'espace entre les deux colonnes. */}
            {link && (
              <svg className="t2-sol-link" aria-hidden="true">
                <GlowFilter id={glow} />
                <motion.path className="t2-trace" initial={false} animate={{ d: link.d }} transition={linkMove} />
                <path
                  key={state.index}
                  d={link.d}
                  pathLength={1}
                  className="t2-spark"
                  style={{ "--dur": "2.4s", "--delay": reduced ? "0s" : "0.6s" } as CSSProperties}
                  filter={`url(#${glow})`}
                />
                <motion.circle
                  className="t2-node"
                  r={4}
                  initial={false}
                  animate={{ cx: link.x, cy: link.y }}
                  transition={linkMove}
                />
              </svg>
            )}
          </div>
        </Reveal>

        {/* Bloc transversal (doc § 3.7) */}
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
            onClick={() => openDemo({ source: "v2-solutions-autre", sector: "autre" })}
          >
            {otherSector.cta}
          </button>
        </Reveal>
      </div>
    </section>
  );
}
