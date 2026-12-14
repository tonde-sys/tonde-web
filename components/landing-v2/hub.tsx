"use client";

import { useRef, useState, type CSSProperties, type ElementType } from "react";
import { CloudOff, LayoutDashboard, MessageSquareText, Monitor, Smartphone, Tv } from "lucide-react";
import {
  AppChip,
  GlowFilter,
  Kicker,
  Reveal,
  SectionTitle,
  Trace,
  elbowH,
  layoutBox,
  useGlowId,
  useIsoLayoutEffect,
} from "@/components/landing-v2/primitives";

type Card = { title: string; body: string; icon: ElementType };

const LEFT: Card[] = [
  { title: "Ticket sur mobile", body: "Le client suit sa place en direct et peut s'éloigner sans la perdre.", icon: Smartphone },
  { title: "Poste guichet", body: "Appeler, rappeler, transférer : une touche à chaque fois.", icon: Monitor },
  { title: "Écran de salle", body: "Chaque appel s'affiche à la seconde où le guichet appelle.", icon: Tv },
];

const RIGHT: Card[] = [
  { title: "Dashboard direction", body: "Affluence, attente et abandons, agence par agence.", icon: LayoutDashboard },
  { title: "Hors ligne d'abord", body: "Le guichet continue de servir quand le réseau tombe.", icon: CloudOff },
  { title: "SMS & WhatsApp", body: "Prévenu quand son tour approche, même sans smartphone.", icon: MessageSquareText },
];

const DURATION = 4.2;
const timing = (side: number, index: number) => ({ dur: DURATION, delay: index * 0.7 + side * 0.35 });

function FeatureCard({
  card,
  style,
  cardRef,
  delay,
}: {
  card: Card;
  style: CSSProperties;
  cardRef: (node: HTMLElement | null) => void;
  delay: number;
}) {
  const Icon = card.icon;
  return (
    <Reveal delay={delay} y={18}>
      <article ref={cardRef} className="t2-fcard t2-spot" style={style}>
        <span className="t2-fcard-ic" aria-hidden="true">
          <Icon />
        </span>
        <div>
          <h3>{card.title}</h3>
          <p>{card.body}</p>
        </div>
      </article>
    </Reveal>
  );
}

export function Hub() {
  const gridRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const glow = useGlowId();
  const [lines, setLines] = useState<Array<{ d: string; dur: number; delay: number }>>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useIsoLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const compute = () => {
      const chip = layoutBox(chipRef.current, grid);
      if (!chip) return;
      const cy = chip.y + chip.h / 2;
      const next = cardRefs.current.map((card, index) => {
        const rect = layoutBox(card, grid);
        if (!rect) return null;
        const side = index < 3 ? 0 : 1;
        const row = index % 3;
        const sx = side === 0 ? chip.x - 18 : chip.x + chip.w + 18;
        const sy = cy + (row - 1) * chip.h * 0.28;
        const ex = side === 0 ? rect.x + rect.w : rect.x;
        const ey = rect.y + rect.h / 2;
        const { dur, delay } = timing(side, row);
        return { d: elbowH(sx, sy, (sx + ex) / 2, ex, ey, 16), dur, delay };
      });
      setLines(next.filter((line): line is { d: string; dur: number; delay: number } => line !== null));
      setBox({ w: grid.offsetWidth, h: grid.offsetHeight });
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  const renderColumn = (cards: Card[], side: number) => (
    <div className="t2-hub-col">
      {cards.map((card, row) => {
        const { dur, delay } = timing(side, row);
        return (
          <FeatureCard
            key={card.title}
            card={card}
            delay={0.1 + row * 0.08}
            style={{ "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties}
            cardRef={(node) => {
              cardRefs.current[side * 3 + row] = node;
            }}
          />
        );
      })}
    </div>
  );

  return (
    <section id="ecosysteme" className="t2-section t2-hue-cyan" data-orb="0,0.02,1.15,0.5,0.65" aria-labelledby="t2-hub-title">
      <span className="t2-edge t2-edge--l" aria-hidden="true" />
      <span className="t2-edge t2-edge--r" aria-hidden="true" />
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>L&apos;écosystème</Kicker>
          <SectionTitle
            id="t2-hub-title"
            className="t2-h2"
            lines={["Tout ce qu'il faut", <span key="b" className="t2-dim">pour faire avancer la file</span>]}
          />
        </header>

        <div ref={gridRef} className="t2-hub-grid">
          {box.w > 0 && (
            <svg className="t2-hub-lines" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
              <GlowFilter id={glow} />
              {lines.map((line, index) => (
                <Trace key={index} d={line.d} duration={line.dur} delay={line.delay} filterId={glow} />
              ))}
            </svg>
          )}

          {renderColumn(LEFT, 0)}

          <div className="t2-hub-center">
            <div ref={chipRef} className="relative">
              <span className="t2-hub-ring" aria-hidden="true" />
              <span className="t2-hub-ring t2-hub-ring--outer" aria-hidden="true" />
              <span className="t2-hub-tick t2-hub-tick--t" aria-hidden="true" />
              <span className="t2-hub-tick t2-hub-tick--b" aria-hidden="true" />
              <AppChip size="lg" pulse />
            </div>
          </div>

          {renderColumn(RIGHT, 1)}
        </div>
      </div>
    </section>
  );
}
