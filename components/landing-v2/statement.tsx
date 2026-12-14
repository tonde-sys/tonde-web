"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Kicker, Spine } from "@/components/landing-v2/primitives";

const SEGMENTS = [
  { text: "Dans une salle d'attente, personne ne sait quand il passera." },
  { text: "TONDE donne à chacun" },
  { text: "sa place, en direct,", accent: true },
  { text: "sur son téléphone. L'agent appelle, l'écran affiche, la direction voit tout." },
  { text: "Et l'attente devient digne.", accent: true },
];

const WORDS = SEGMENTS.flatMap((segment) =>
  segment.text.split(" ").map((word) => ({ word, accent: Boolean(segment.accent) }))
);

function Word({
  word,
  accent,
  index,
  progress,
}: {
  word: string;
  accent: boolean;
  index: number;
  progress: MotionValue<number>;
}) {
  const start = index / WORDS.length;
  const end = Math.min(1, start + 1.6 / WORDS.length);
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  return (
    <>
      <motion.span className={accent ? "t2-w t2-grad" : "t2-w"} style={{ opacity }}>
        {word}
      </motion.span>{" "}
    </>
  );
}

export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const label = SEGMENTS.map((segment) => segment.text).join(" ");

  return (
    <section className="t2-section" data-orb="-0.5,0,1,0.5,0.5" aria-label="Le constat">
      <Spine height={110} className="mb-14" />
      <div className="t2-container text-center">
        <Kicker>Le constat</Kicker>
        <p ref={ref} className="t2-statement-text" aria-label={label}>
          <span aria-hidden="true">
            {WORDS.map((item, index) => (
              <Word key={index} word={item.word} accent={item.accent} index={index} progress={scrollYProgress} />
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
