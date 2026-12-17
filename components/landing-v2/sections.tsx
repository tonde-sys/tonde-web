"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Activity, ArrowRight, Armchair, Check, CloudOff, Megaphone, Network, Plus, ShieldCheck } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { features } from "@/components/landing-v2/features-data";
import { plans } from "@/components/landing-v2/plans-data";
import { sectors } from "@/lib/landing-content";
import { AppChip, EASE, Kicker, Reveal, SectionTitle, Spine, TondeGlyph } from "@/components/landing-v2/primitives";
import { Phone, SplashScreen } from "@/components/landing-v2/phone";
import { sectionHref, useIsHome } from "@/components/landing-v2/site-chrome";
import { solutions } from "@/components/landing-v2/solutions-data";

/* ────────────────────────────────────────────────────────────────────────
   Secteurs
   ──────────────────────────────────────────────────────────────────────── */

export function Sectors() {
  const track = [...sectors, ...sectors];
  return (
    <section id="solutions" className="t2-section t2-sectors" data-orb="0,-0.55,1,0.42,0.5" aria-labelledby="t2-sectors-title">
      <div className="t2-container text-center">
        <Reveal y={12}>
          <h2 id="t2-sectors-title" className="t2-kicker">
            {sectors.length} secteurs · un seul moteur
          </h2>
        </Reveal>
      </div>
      <div className="t2-marquee">
        <ul className="t2-marquee-track" aria-label="Secteurs servis par TONDE">
          {track.map((sector, index) => {
            const Icon = sector.icon;
            return (
              <li key={`${sector.slug}-${index}`} className="t2-sector" aria-hidden={index >= sectors.length || undefined}>
                <span className="t2-sector-ic" aria-hidden="true">
                  <Icon />
                </span>
                <b>{sector.label}</b>
                <small>{sector.short}</small>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Sous le capot
   ──────────────────────────────────────────────────────────────────────── */

const TECH = [
  {
    tile: (
      <>
        <b className="t2-grad">&lt; 100 ms</b>
        <small>visés</small>
      </>
    ),
    title: "Temps réel",
    body: "Un appel au guichet s'affiche sur l'écran de salle et sur le téléphone dans la foulée. L'objectif : moins de 100 ms.",
  },
  {
    tile: (
      <>
        <CloudOff aria-hidden="true" />
        <small>Hors ligne</small>
      </>
    ),
    title: "Hors ligne d'abord",
    body: "Cache local et resynchronisation à la reconnexion : une coupure réseau n'arrête pas le guichet.",
  },
  {
    tile: (
      <>
        <ShieldCheck aria-hidden="true" />
        <small>RLS</small>
      </>
    ),
    title: "Données cloisonnées",
    body: "PostgreSQL, Row Level Security et rôles : aucune requête ne sort du périmètre de votre institution.",
  },
  {
    tile: (
      <>
        <Network aria-hidden="true" />
        <small>Multi-sites</small>
      </>
    ),
    title: "Un seul moteur",
    body: "Mobile, guichet, écran de salle et dashboard partagent le même moteur, pour une agence comme pour tout un réseau.",
  },
];

export function Tech() {
  return (
    <section className="t2-section t2-hue-indigo" data-orb="0.55,0,0.95,0.45,0.5" aria-labelledby="t2-tech-title">
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>Sous le capot</Kicker>
          <SectionTitle
            id="t2-tech-title"
            className="t2-h2"
            lines={["Conçu pour les réalités", <span key="b" className="t2-dim">du terrain</span>]}
          />
        </header>
        <div className="t2-tech-list">
          <span className="t2-tech-run" aria-hidden="true" />
          {TECH.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08} className="t2-tech-row">
              <div className="t2-tech-tile" style={{ "--delay": `${index * 1.5}s` } as CSSProperties} aria-hidden="true">
                {item.tile}
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Imaginez
   ──────────────────────────────────────────────────────────────────────── */

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const count = useMotionValue(0);
  const text = useTransform(count, (current) => `${Math.round(current)}${suffix}`);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(count, value, { duration: 1.6, ease: EASE });
    return () => controls.stop();
  }, [inView, count, value]);
  return (
    <motion.span ref={ref} className="t2-stat-num">
      {text}
    </motion.span>
  );
}

export function Imagine() {
  const { open: openDemo } = useDemoRequest();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 120, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 120, damping: 18 });

  const onMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 16);
    rx.set(-py * 12);
  };

  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <section className="t2-section t2-hue-lilac" data-orb="0.4,0,1.1,0.5,0.55" aria-labelledby="t2-imagine-title">
      <div className="t2-container t2-imagine">
        <div>
          <SectionTitle
            id="t2-imagine-title"
            className="t2-imagine-title"
            lines={["Imaginez une agence", <span key="b" className="t2-violet">sans file debout.</span>]}
          />
          <Reveal delay={0.1}>
            <ul className="t2-imagine-list">
              <li>
                <span className="t2-imagine-ic" aria-hidden="true">
                  <Armchair />
                </span>
                Des clients assis, ou partis faire une course.
              </li>
              <li>
                <span className="t2-imagine-ic" aria-hidden="true">
                  <Megaphone />
                </span>
                Des agents qui appellent, au lieu de calmer la salle.
              </li>
              <li>
                <span className="t2-imagine-ic" aria-hidden="true">
                  <Activity />
                </span>
                Une direction qui voit tout, en direct.
              </li>
            </ul>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="t2-stat">
              <CountUp value={22} suffix=" %" />
              <p>des usagers abandonnent la file avant d&apos;être servis en Afrique subsaharienne.</p>
            </div>
          </Reveal>
          <Reveal delay={0.24}>
            <button type="button" className="t2-btn t2-btn--primary" onClick={() => openDemo({ source: "v2-imagine" })}>
              Planifier une démo
              <ArrowRight aria-hidden="true" />
            </button>
          </Reveal>
        </div>

        <div className="t2-imagine-device" onPointerMove={onMove} onPointerLeave={reset}>
          <motion.div
            className="t2-tilt"
            style={{ rotateX, rotateY }}
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <Phone label="Écran TONDE : attendez où vous voulez, on vous prévient quand c'est votre tour">
              <SplashScreen />
            </Phone>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Tarifs
   ──────────────────────────────────────────────────────────────────────── */

export function Pricing() {
  const { open: openDemo } = useDemoRequest();
  return (
    <section id="tarifs" className="t2-section t2-hue-pricing" data-orb="0,0.45,0.85,0.32,0.45" aria-labelledby="t2-pricing-title">
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>Tarifs</Kicker>
          <SectionTitle
            id="t2-pricing-title"
            className="t2-h2"
            lines={["Des prix clairs,", <span key="b" className="t2-dim">adaptés à votre structure</span>]}
          />
        </header>
        <div className="t2-plans">
          {plans.map((plan, index) => (
            <Reveal key={plan.id} delay={index * 0.08} className="h-full">
              <article className={plan.popular ? "t2-plan t2-plan--hot t2-spot h-full" : "t2-plan t2-spot h-full"}>
                {plan.badge && <span className="t2-plan-badge">{plan.badge}</span>}
                <h3>{plan.name}</h3>
                <p className="t2-plan-desc">{plan.description}</p>
                <div className="t2-plan-price">
                  <b>{plan.price}</b>
                  <span>
                    {plan.currency} {plan.period}
                  </span>
                </div>
                <p className="t2-plan-cap">{plan.capacity}</p>
                <button
                  type="button"
                  className={plan.popular ? "t2-btn t2-btn--primary" : "t2-btn t2-btn--ghost"}
                  onClick={() => openDemo({ source: `v2-tarif-${plan.id}` })}
                >
                  Planifier une démo
                  <ArrowRight aria-hidden="true" />
                </button>
                <ul className="t2-plan-list">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span className="t2-check" aria-hidden="true">
                        <Check />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="t2-footnote">
          Prix en francs burundais (FBu), TVA selon la réglementation en vigueur. Devis personnalisé sur demande.
        </p>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   FAQ
   ──────────────────────────────────────────────────────────────────────── */

const FAQS = [
  {
    q: "Que se passe-t-il en cas de coupure internet dans notre agence ou hôpital ?",
    a: "Le site continue de fonctionner à 100 % en local : la prise de tickets, les appels aux guichets et les écrans TV ne s'arrêtent pas. Dès le retour du réseau, les opérations faites pendant la coupure se resynchronisent automatiquement.",
  },
  {
    q: "Combien de temps faut-il pour déployer TONDE sur un site ?",
    a: "Moins de 24 h pour une configuration standard. TONDE s'installe sur le matériel que vous avez déjà : il n'y a pas d'équipement à commander ni à attendre.",
  },
  {
    q: "Faut-il acheter du matériel propriétaire coûteux ?",
    a: "Non. TONDE fonctionne avec des écrans TV standards, les ordinateurs déjà en place aux guichets, les smartphones et les bornes ou tablettes Android.",
  },
  {
    q: "Les usagers doivent-ils obligatoirement télécharger une application mobile ?",
    a: "Non. L'usager peut prendre son ticket dans le navigateur en scannant un QR code, recevoir un ticket papier à la borne, ou être prévenu par SMS et notification. Vous choisissez les canaux selon vos besoins.",
  },
  {
    q: "Peut-on piloter plusieurs agences ou campus depuis un siège central ?",
    a: "Oui. L'architecture est multi-sites : depuis le siège, Analytics donne une vue consolidée de toutes les agences ou de tous les campus, avec des rapports exportables par agence, par service ou pour l'ensemble du réseau.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="t2-section t2-hue-blue" data-orb="-0.6,0,0.85,0.38,0.5" aria-labelledby="t2-faq-title">
      <div className="t2-container">
        <header className="t2-head">
          <Kicker>FAQ</Kicker>
          <SectionTitle
            id="t2-faq-title"
            className="t2-h2"
            lines={[
              <>
                Vos questions, <span className="t2-dim">nos réponses</span>
              </>,
            ]}
          />
        </header>
        <div className="t2-faq">
          {FAQS.map((item, index) => {
            const isOpen = open === index;
            return (
              <Reveal key={item.q} delay={index * 0.04} y={14}>
                <div className="t2-faq-item" data-open={isOpen}>
                  <h3>
                    <button
                      type="button"
                      id={`t2-faq-q-${index}`}
                      className="t2-faq-q"
                      aria-expanded={isOpen}
                      aria-controls={`t2-faq-a-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                    >
                      {item.q}
                      <span className="t2-faq-icon" aria-hidden="true">
                        <Plus />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`t2-faq-a-${index}`}
                        role="region"
                        aria-labelledby={`t2-faq-q-${index}`}
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                      >
                        <p className="t2-faq-a">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Appel final et pied de page
   ──────────────────────────────────────────────────────────────────────── */

export function Closing() {
  const { open: openDemo } = useDemoRequest();
  return (
    <section className="t2-section t2-cta" data-orb="0,-0.1,1.3,0.62,0.65" aria-labelledby="t2-cta-title">
      <div className="t2-container">
        <Reveal className="mb-10 flex justify-center">
          <AppChip size="md" pulse />
        </Reveal>
        <SectionTitle
          id="t2-cta-title"
          className="t2-cta-title"
          lines={["Vos clients ont mieux à faire", <span key="b" className="t2-grad">que d&apos;attendre debout.</span>]}
        />
        <Reveal delay={0.1}>
          <p className="t2-lead">Décrivez-nous votre accueil : on vous montre comment il se pilote avec TONDE.</p>
        </Reveal>
        <Reveal delay={0.18} className="t2-cta-actions">
          <button type="button" className="t2-btn t2-btn--primary" onClick={() => openDemo({ source: "v2-final" })}>
            Planifier une démo
            <ArrowRight aria-hidden="true" />
          </button>
          <button
            type="button"
            className="t2-btn t2-btn--ghost"
            onClick={() => openDemo({ mode: "contact", source: "v2-final-contact" })}
          >
            Nous contacter
          </button>
        </Reveal>
      </div>
      <Spine height={90} className="mt-20" />
    </section>
  );
}

/**
 * Q2 (PLAN.md) : la page /ressources (À propos, Notre histoire, FAQ) arrive en phase 2 (T12).
 * En attendant, seule la FAQ existe, dans la page.
 */
const RESOURCE_LINKS: Array<{ label: string; href: string } | { label: string; id: string }> = [
  { label: "À propos", href: "/ressources#a-propos" },
  { label: "Notre histoire", href: "/ressources#notre-histoire" },
  { label: "FAQ", id: "faq" },
];

export function Footer() {
  const { open: openDemo } = useDemoRequest();
  const home = useIsHome();
  const year = new Date().getFullYear();
  return (
    <footer className="t2-footer">
      <div className="t2-container">
        <div className="t2-footer-grid">
          <div>
            <Link href={home ? "#top" : "/"} className="t2-brand">
              <span className="t2-chip t2-chip--xs" aria-hidden="true">
                <TondeGlyph strokeWidth={9} />
              </span>
              TONDE
            </Link>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-(--muted)">
              Transformer l&apos;attente en dignité, pour les institutions qui accueillent du public.
            </p>
          </div>
          <div>
            <h4>Solutions</h4>
            <ul>
              {solutions.map((solution) => (
                <li key={solution.slug}>
                  <Link href={`/solutions/${solution.slug}`}>{solution.short}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Fonctionnalités</h4>
            <ul>
              {features.map((feature) => (
                <li key={feature.slug}>
                  <Link href={`/fonctionnalites/${feature.slug}`}>{feature.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Ressources</h4>
            <ul>
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={"id" in link ? sectionHref(home, link.id) : link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <a href="mailto:contact@tonde.app">contact@tonde.app</a>
              </li>
              <li>
                <button type="button" onClick={() => openDemo({ mode: "contact", source: "v2-footer-contact" })}>
                  Nous contacter
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openDemo({ source: "v2-footer" })}>
                  Planifier une démo
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="t2-footer-base">
          <span>© {year} TONDE. Tous droits réservés.</span>
          <span>Banques · Hôpitaux · Administrations</span>
        </div>
      </div>
    </footer>
  );
}
