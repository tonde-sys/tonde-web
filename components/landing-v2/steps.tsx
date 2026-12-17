"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { AdminScreen } from "@/components/landing-v2/admin-screen";
import { EASE, Kicker, SectionTitle, usePrefersReducedMotion } from "@/components/landing-v2/primitives";
import { CalledScreen, HomeScreen, LiveTicketScreen, Phone, ScreenSwap } from "@/components/landing-v2/phone";

const STEPS = [
  {
    title: "Prendre un ticket",
    body: "Sur mobile, en scannant un QR code, à la borne d'accueil ou par SMS. Le numéro arrive tout de suite, avec le service et l'agence.",
    label: "Ticket A-042 pris à la Banque Horizon, trois personnes devant",
  },
  {
    title: "Suivre sa place en temps réel",
    body: "La file avance sur le mobile et sur les écrans TV de la salle. Une alerte prévient quand le tour approche : on peut s'éloigner sans perdre sa place.",
    label: "Le compteur de personnes devant descend jusqu'à « Vous êtes le prochain »",
  },
  {
    title: "Être appelé au guichet",
    body: "L'agent appelle le ticket suivant depuis son poste. Le téléphone passe en plein écran et l'écran TV affiche le numéro et le guichet.",
    label: "Plein écran bleu : c'est votre tour, A-042, guichet 3",
  },
  {
    title: "Être servi",
    body: "L'agent scanne le QR code et le ticket passe « En cours ». Plus jamais « Bientôt votre tour » quand c'est déjà fait.",
    label: "Ticket A-042 en cours au guichet 3, avec son QR code",
  },
  {
    title: "Tout se mesure dans Analytics",
    body: "Chaque passage alimente le tableau de bord : temps d'attente, durée de traitement, taux d'abandon et heures de pointe, par guichet et par agence.",
    label: "Tableau de bord : attente moyenne, affluence, agences et guichets",
  },
];

/** Dernière étape : le téléphone cède sa place au tableau de bord. */
const ADMIN_STEP = STEPS.length - 1;

const pad = (value: number) => String(value).padStart(2, "0");

function StepScreen({ step, ahead }: { step: number; ahead: number }) {
  if (step === 0) return <HomeScreen ticketIn ahead={3} />;
  if (step === 1) return <HomeScreen state={ahead === 0 ? "next" : "waiting"} ahead={ahead} />;
  if (step === 2) return <CalledScreen />;
  return <LiveTicketScreen scanning />;
}

export function Steps() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  const [ahead, setAhead] = useState(3);
  const stepProgress = useMotionValue(0);
  const railScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const x = Math.min(Math.max(value, 0), 0.9999) * STEPS.length;
    const index = Math.floor(x);
    const local = x - index;
    stepProgress.set(local);
    setActive((previous) => (previous === index ? previous : index));
    // Étape 2 : le compteur suit le scroll, 3 → 2 → 1 → prochain
    const nextAhead = index < 1 ? 3 : index > 1 ? 0 : Math.max(0, 3 - Math.floor(local * 4));
    setAhead((previous) => (previous === nextAhead ? previous : nextAhead));
  });

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + scrollable * ((index + 0.08) / STEPS.length), behavior: reduced ? "auto" : "smooth" });
  };

  const screenId = active === 0 ? "take" : active === 1 ? "follow" : active === 2 ? "called" : "live";
  const view = active === ADMIN_STEP ? "admin" : "phone";

  return (
    <section id="parcours" className="t2-hue-violet" data-orb="0.55,-0.05,0.95,0.48,0.5" aria-labelledby="t2-steps-title">
      <div ref={trackRef} className="t2-steps-track">
        <div className="t2-steps-sticky">
          <div className="t2-container">
            <header className="t2-steps-head">
              <Kicker>Comment ça marche</Kicker>
              <SectionTitle
                id="t2-steps-title"
                className="t2-h2"
                lines={[
                  <span key="a">
                    Du ticket au tableau de bord, <span className="t2-dim">en cinq étapes</span>
                  </span>,
                ]}
              />
            </header>

            <div className="t2-steps-grid">
              <div className="t2-steps-list">
                <div className="t2-steps-rail" aria-hidden="true">
                  <motion.div className="t2-steps-rail-fill" style={{ scaleY: railScale }} />
                </div>
                <p className="t2-steps-counter" aria-live="polite">
                  <span className="sr-only">Étape </span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.b
                      key={active}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                    >
                      {pad(active + 1)}
                    </motion.b>
                  </AnimatePresence>{" "}
                  / {pad(STEPS.length)}
                </p>

                <ol>
                  {STEPS.map((step, index) => (
                    <li key={step.title}>
                      <button
                        type="button"
                        className="t2-step"
                        aria-current={active === index ? "step" : undefined}
                        onClick={() => goTo(index)}
                      >
                        <span className="t2-step-num">{pad(index + 1)}</span>
                        <span className="t2-step-title">{step.title}</span>
                        <span className="t2-step-body">{step.body}</span>
                        <span className="t2-step-line" aria-hidden="true">
                          {active === index && <motion.span style={{ scaleX: stepProgress }} />}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>

                <div className="t2-steps-bars" aria-hidden="true">
                  {STEPS.map((step, index) => (
                    <span key={step.title}>
                      {index < active && <i />}
                      {index === active && <motion.i style={{ scaleX: stepProgress }} />}
                    </span>
                  ))}
                </div>
              </div>

              {/* Le téléphone et le tableau de bord occupent la même case : l'un cède sa place à l'autre. */}
              <div className="t2-steps-device">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={view}
                    className="t2-steps-view"
                    data-view={view}
                    initial={{ opacity: 0, y: 26, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -18, scale: 0.98 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    {view === "phone" ? (
                      <Phone label={STEPS[active].label}>
                        <ScreenSwap id={screenId}>
                          <StepScreen step={active} ahead={ahead} />
                        </ScreenSwap>
                      </Phone>
                    ) : (
                      <div className="t2-steps-admin">
                        <AdminScreen reduced={reduced} />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
