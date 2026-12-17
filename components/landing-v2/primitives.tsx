"use client";

import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { MotionConfig, motion, type Variants } from "framer-motion";

export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/** Si le système demande moins d'animations, framer-motion garde les fondus et coupe les déplacements. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/* ────────────────────────────────────────────────────────────────────────
   Identité
   ──────────────────────────────────────────────────────────────────────── */

/** Glyphe TONDE : le chemin d'un ticket, de l'entrée jusqu'au guichet. */
export function TondeGlyph({ className, strokeWidth = 6.5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <g
        transform="translate(-3 -1)"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M42 27 H66 a8 8 0 0 1 0 16 H60 a6 6 0 0 0 -6 6 V60 a6 6 0 0 1 -6 6 H38 a7 7 0 0 0 0 14 H57 a7 7 0 0 0 7 -7 V59 a6 6 0 0 1 6 -6 H78.5" />
        <path d="M36.5 32.5 V44 a8 8 0 0 1 -8 8 H27.5" />
        <circle cx="36.5" cy="27" r="5.5" />
        <circle cx="22" cy="52" r="5.5" />
        <circle cx="84" cy="53" r="5.5" />
      </g>
    </svg>
  );
}

export function AppChip({
  size = "base",
  pulse = false,
  className,
}: {
  size?: "xs" | "md" | "base" | "lg";
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx("t2-chip", size !== "base" && `t2-chip--${size}`, pulse && "t2-chip--pulse", className)}
      aria-hidden="true"
    >
      <TondeGlyph strokeWidth={size === "xs" ? 9 : 7} />
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Révélations
   ──────────────────────────────────────────────────────────────────────── */

const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const;

export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

const titleVariants: Variants = { visible: { transition: { staggerChildren: 0.1 } } };
const lineVariants: Variants = {
  hidden: { y: "108%" },
  visible: { y: "0%", transition: { duration: 1, ease: EASE } },
};

/** Titre de section : chaque ligne remonte depuis un masque. */
export function SectionTitle({
  lines,
  className,
  id,
}: {
  lines: ReactNode[];
  className?: string;
  id?: string;
}) {
  return (
    <motion.h2
      id={id}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={titleVariants}
    >
      {lines.map((line, index) => (
        <span key={index} className="t2-mask">
          <motion.span variants={lineVariants}>{line}</motion.span>
        </span>
      ))}
    </motion.h2>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <Reveal y={12}>
      <span className="t2-kicker">{children}</span>
    </Reveal>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Titre du hero : lettre par lettre, dégradé continu sur la ligne d'accent
   ──────────────────────────────────────────────────────────────────────── */

type TitleLine = { text: string; accent?: boolean; mark?: string };

function AccentLine({ accent, children }: { accent?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const line = ref.current;
    if (!accent || !line) return;
    // Chaque lettre porte le même dégradé, décalé de sa position : la ligne
    // garde un dégradé continu pendant que les lettres bougent séparément.
    const measure = () => {
      const chars = Array.from(line.querySelectorAll<HTMLElement>(".t2-char"));
      if (!chars.length) return;
      const left = Math.min(...chars.map((c) => c.offsetLeft));
      const right = Math.max(...chars.map((c) => c.offsetLeft + c.offsetWidth));
      line.style.setProperty("--gw", `${right - left}px`);
      chars.forEach((c) => c.style.setProperty("--gx", `${left - c.offsetLeft}px`));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(line);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => observer.disconnect();
  }, [accent]);

  return (
    <span ref={ref} className={cx("t2-line", accent && "t2-line--accent")} aria-hidden="true">
      {children}
    </span>
  );
}

export function HeroTitle({
  lines,
  className,
  id,
  delay = 0.2,
}: {
  lines: TitleLine[];
  className?: string;
  id?: string;
  delay?: number;
}) {
  let index = 0;
  return (
    <h1 id={id} className={className} aria-label={lines.map((line) => line.text).join(" ")}>
      {lines.map((line, lineIndex) => {
        const words = line.text.split(" ");
        // `mark` peut couvrir une suite de mots : elle doit être la fin de la ligne.
        const markCount = line.mark ? line.mark.split(" ").length : 0;
        const markStart = line.mark && line.text.endsWith(line.mark) ? words.length - markCount : -1;
        const nodes = words.map((word, wordIndex) => {
          const chars = Array.from(word).map((char) => {
            const i = index++;
            return (
              <motion.span
                key={i}
                className="t2-char"
                initial={{ y: "112%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.95, ease: EASE, delay: delay + i * 0.022 }}
              >
                {char}
              </motion.span>
            );
          });
          return (
            <Fragment key={wordIndex}>
              <span className="t2-word">{chars}</span>
              {wordIndex < words.length - 1 ? " " : null}
            </Fragment>
          );
        });
        return (
          <AccentLine key={lineIndex} accent={line.accent}>
            {markStart < 0 ? (
              nodes
            ) : (
              <>
                {nodes.slice(0, markStart)}
                <mark>{nodes.slice(markStart)}</mark>
              </>
            )}
          </AccentLine>
        );
      })}
    </h1>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Traces de circuit
   ──────────────────────────────────────────────────────────────────────── */

export function useElementSize<T extends HTMLElement>(): [RefObject<T | null>, { width: number; height: number }] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setSize((previous) =>
        Math.abs(previous.width - rect.width) < 0.5 && Math.abs(previous.height - rect.height) < 0.5
          ? previous
          : { width: rect.width, height: rect.height }
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/**
 * Coude arrondi : horizontal depuis (sx, sy), vertical en mx, horizontal jusqu'à (ex, ey).
 */
export function elbowH(sx: number, sy: number, mx: number, ex: number, ey: number, radius = 14) {
  if (Math.abs(ey - sy) < 1) return `M${sx},${sy} H${ex}`;
  const dx1 = Math.sign(mx - sx) || 1;
  const dx2 = Math.sign(ex - mx) || dx1;
  const dy = Math.sign(ey - sy);
  const r = Math.max(0, Math.min(radius, Math.abs(ey - sy) / 2, Math.abs(mx - sx), Math.abs(ex - mx)));
  return [
    `M${sx},${sy}`,
    `H${mx - dx1 * r}`,
    `Q${mx},${sy} ${mx},${sy + dy * r}`,
    `V${ey - dy * r}`,
    `Q${mx},${ey} ${mx + dx2 * r},${ey}`,
    `H${ex}`,
  ].join(" ");
}

/** Coude arrondi : vertical depuis (sx, sy), horizontal en my, vertical jusqu'à (ex, ey). */
export function elbowV(sx: number, sy: number, my: number, ex: number, ey: number, radius = 18) {
  if (Math.abs(ex - sx) < 1) return `M${sx},${sy} V${ey}`;
  const dy1 = Math.sign(my - sy) || 1;
  const dy2 = Math.sign(ey - my) || dy1;
  const dx = Math.sign(ex - sx);
  const r = Math.max(0, Math.min(radius, Math.abs(ex - sx) / 2, Math.abs(my - sy), Math.abs(ey - my)));
  return [
    `M${sx},${sy}`,
    `V${my - dy1 * r}`,
    `Q${sx},${my} ${sx + dx * r},${my}`,
    `H${ex - dx * r}`,
    `Q${ex},${my} ${ex},${my + dy2 * r}`,
    `V${ey}`,
  ].join(" ");
}

/** Position d'un nœud dans `root`, hors transformations : les entrées animées ne faussent pas la mesure. */
export function layoutBox(node: HTMLElement | null | undefined, root: HTMLElement) {
  if (!node) return null;
  let x = 0;
  let y = 0;
  let current: HTMLElement | null = node;
  while (current && current !== root) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  if (current !== root) return null;
  return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}

/** Une trace : ligne de base + étincelle qui la parcourt du début à la fin. */
export function Trace({
  d,
  duration = 3.6,
  delay = 0,
  soft = false,
  spark = true,
  filterId,
}: {
  d: string;
  duration?: number;
  delay?: number;
  soft?: boolean;
  spark?: boolean;
  filterId?: string;
}) {
  const style = { "--dur": `${duration}s`, "--delay": `${delay}s` } as CSSProperties;
  return (
    <g>
      <path d={d} className={cx("t2-trace", soft && "t2-trace--soft")} />
      {spark && (
        <path d={d} pathLength={1} className="t2-spark" style={style} filter={filterId ? `url(#${filterId})` : undefined} />
      )}
    </g>
  );
}

export function GlowFilter({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

export function useGlowId() {
  return `t2-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function Spine({ height = 120, className }: { height?: number; className?: string }) {
  return (
    <div
      className={cx("t2-spine", className)}
      style={{ "--h": `${height}px` } as CSSProperties}
      aria-hidden="true"
    />
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Effets globaux : projecteur des cartes
   ──────────────────────────────────────────────────────────────────────── */

export function SpotlightDelegate() {
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>(".t2-spot");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}

/** Vrai quand l'élément est visible ; sert à suspendre les boucles hors écran. */
export function useVisible<T extends HTMLElement>(ref: RefObject<T | null>, margin = "0px") {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: margin });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, margin]);
  return visible;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}
