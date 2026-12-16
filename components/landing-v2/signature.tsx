"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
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
import {
  Banner,
  CalledScreen,
  HomeScreen,
  LockScreen,
  Phone,
  ScreenSwap,
  type AppTheme,
  type Notice,
} from "@/components/landing-v2/phone";

/* ────────────────────────────────────────────────────────────────────────
   1. Absent, puis rappelé
   ──────────────────────────────────────────────────────────────────────── */

const RECALL_NOTICE: Notice = {
  id: "recall",
  title: "L'agent vous rappelle",
  text: "A-042 · Présentez-vous au guichet 3.",
};

function AbsentDevice() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const reduced = usePrefersReducedMotion();
  const [seconds, setSeconds] = useState(20 * 60 - 1);
  const [recalled, setRecalled] = useState(false);

  useEffect(() => {
    if (!visible || reduced) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => value - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [visible, reduced]);

  // Après 6 s d'absence, l'agent rappelle ; 4 s plus tard, la boucle repart.
  useEffect(() => {
    const elapsed = 20 * 60 - 1 - seconds;
    if (elapsed === 6) setRecalled(true);
    if (elapsed >= 10) {
      setRecalled(false);
      setSeconds(20 * 60 - 1);
    }
  }, [seconds]);

  const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div ref={ref}>
      <Phone label="Ticket A-042 marqué absent, avec un compte à rebours pour reprendre sa place, puis rappel au guichet 3">
        <ScreenSwap id={recalled ? "called" : "absent"}>
          {recalled ? <CalledScreen /> : <HomeScreen state="absent" countdown={countdown} />}
        </ScreenSwap>
        <Banner notice={recalled ? RECALL_NOTICE : null} />
      </Phone>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   2. Notifications sur l'écran verrouillé
   ──────────────────────────────────────────────────────────────────────── */

const NOTICES: Notice[] = [
  { id: "n1", title: "Ticket A-042 confirmé", text: "Banque Horizon · 3 personnes devant vous." },
  { id: "n2", title: "Vous êtes le prochain", text: "Préparez-vous, le guichet 3 vous attend." },
  { id: "n3", title: "C'est votre tour", text: "Présentez-vous au guichet 3 avec votre QR code." },
];

function NotificationsDevice() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const reduced = usePrefersReducedMotion();
  const [count, setCount] = useState(reduced ? NOTICES.length : 0);

  useEffect(() => {
    if (reduced) {
      setCount(NOTICES.length);
      return;
    }
    if (!visible) return;
    const delay = count === 0 ? 700 : count < NOTICES.length ? 1700 : 3200;
    const timer = window.setTimeout(() => setCount((value) => (value >= NOTICES.length ? 0 : value + 1)), delay);
    return () => window.clearTimeout(timer);
  }, [count, visible, reduced]);

  // La plus récente en haut, comme sur iOS.
  const shown = NOTICES.slice(0, count).reverse();

  return (
    <div ref={ref}>
      <Phone label="Écran verrouillé : trois notifications TONDE, du ticket confirmé jusqu'à l'appel au guichet 3">
        <LockScreen notices={shown} />
      </Phone>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   3. Clair ou sombre
   ──────────────────────────────────────────────────────────────────────── */

function ThemeDevice() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const reduced = usePrefersReducedMotion();
  const [theme, setTheme] = useState<AppTheme>("dark");
  const [base, setBase] = useState<AppTheme>("dark");
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || !visible || reduced) return;
    const timer = window.setTimeout(() => setTheme((value) => (value === "dark" ? "light" : "dark")), 3600);
    return () => window.clearTimeout(timer);
  }, [theme, auto, visible, reduced]);

  const choose = (value: AppTheme) => {
    setAuto(false);
    setTheme(value);
  };

  return (
    <div ref={ref} className="flex flex-col items-center gap-[22px]">
      <Phone label={`Le même ticket A-042 en thème ${theme === "dark" ? "sombre" : "clair"}`}>
        <div className="absolute inset-0">
          <HomeScreen theme={base} />
        </div>
        <AnimatePresence>
          {theme !== base && (
            <motion.div
              key={theme}
              className="absolute inset-0"
              initial={{ clipPath: "circle(0% at 86% 9%)" }}
              animate={{ clipPath: "circle(150% at 86% 9%)" }}
              transition={{ duration: reduced ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] }}
              onAnimationComplete={() => setBase(theme)}
            >
              <HomeScreen theme={theme} />
            </motion.div>
          )}
        </AnimatePresence>
      </Phone>

      <div className="t2-toggle" data-value={theme} role="group" aria-label="Thème de l'application">
        <span className="t2-toggle-pill" aria-hidden="true" />
        <button type="button" aria-pressed={theme === "light"} onClick={() => choose("light")}>
          <Sun aria-hidden="true" />
          Clair
        </button>
        <button type="button" aria-pressed={theme === "dark"} onClick={() => choose("dark")}>
          <Moon aria-hidden="true" />
          Sombre
        </button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Section
   ──────────────────────────────────────────────────────────────────────── */

type Row = {
  badge?: string;
  title: [string, string];
  body: string;
  bullets: string[];
  device: ReactNode;
};

const ROWS: Row[] = [
  {
    badge: "★ Signature TONDE",
    title: ["Absent à l'appel ?", "Rappelé, pas oublié."],
    body: "Un client sort un instant au moment où son numéro passe ? Son ticket n'est pas perdu. Il a 20 minutes pour le reprendre depuis son téléphone, et l'agent peut le rappeler depuis son guichet.",
    bullets: [
      "Statut « Absent » affiché tout de suite",
      "Compte à rebours pour reprendre sa place",
      "Rappel en plein écran, depuis le guichet",
    ],
    device: <AbsentDevice />,
  },
  {
    title: ["Prévenu à chaque étape,", "même sans smartphone."],
    body: "Ticket confirmé, prochain passage, appel au guichet : chaque changement arrive en notification. Pour les téléphones simples, TONDE prévient par SMS ou WhatsApp.",
    bullets: [
      "Une notification à chaque changement d'état",
      "SMS et WhatsApp pour les téléphones simples",
      "Le client attend où il veut",
    ],
    device: <NotificationsDevice />,
  },
  {
    title: ["Clair ou sombre,", "le même ticket."],
    body: "L'application suit le thème du téléphone sans rien perdre en lisibilité. Le numéro se lit d'un coup d'œil, en plein soleil comme dans une salle sombre.",
    bullets: ["Suit le réglage du téléphone", "Numéro lisible d'un coup d'œil", "Les mêmes informations dans les deux thèmes"],
    device: <ThemeDevice />,
  },
];

function Connectors({
  container,
  devices,
}: {
  container: React.RefObject<HTMLDivElement | null>;
  devices: React.RefObject<Array<HTMLDivElement | null>>;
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
        const a = layoutBox(nodes[i]?.querySelector<HTMLElement>(".t2-phone"), root);
        const b = layoutBox(nodes[i + 1]?.querySelector<HTMLElement>(".t2-phone"), root);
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
    <svg className="t2-sig-links" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
      <GlowFilter id={glow} />
      {paths.map((d, index) => (
        <Trace key={index} d={d} duration={3.4} delay={index * 1.1} filterId={glow} />
      ))}
    </svg>
  );
}

export function Signature() {
  const rowsRef = useRef<HTMLDivElement>(null);
  const deviceRefs = useRef<Array<HTMLDivElement | null>>([]);

  return (
    <section id="fonctionnalites" className="t2-section t2-hue-blue" data-orb="-0.45,0,0.9,0.46,0.55" aria-labelledby="t2-sig-title">
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>Les détails qui comptent</Kicker>
          <SectionTitle
            id="t2-sig-title"
            className="t2-h2"
            lines={[
              <>
                Ce qui rend TONDE <span className="t2-dim">différent</span>
              </>,
            ]}
          />
        </header>

        <div ref={rowsRef} className="t2-sig-rows">
          <Connectors container={rowsRef} devices={deviceRefs} />
          {ROWS.map((row, index) => (
            <div key={row.title[0]} className={index % 2 === 1 ? "t2-sig-row t2-sig-row--flip" : "t2-sig-row"}>
              <Reveal className="t2-sig-copy">
                {row.badge && <span className="t2-sig-badge">{row.badge}</span>}
                <h3 className="t2-sig-title">
                  {row.title[0]}
                  <br />
                  <span className="t2-violet">{row.title[1]}</span>
                </h3>
                <p>{row.body}</p>
                <ul className="t2-sig-list">
                  {row.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </Reveal>
              <motion.div
                ref={(node) => {
                  deviceRefs.current[index] = node;
                }}
                className="t2-sig-device"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 1.1, ease: EASE }}
              >
                {row.device}
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
