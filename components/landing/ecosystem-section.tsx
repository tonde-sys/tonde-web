"use client";

import { ArrowRight, Clock, ShieldCheck, WifiOff } from "lucide-react";

import { Reveal } from "@/lib/motion";

type Interface = {
  id: string;
  anchor: string;
  title: string;
  subtitle: string;
  description: string;
  benefit: string;
  asset: string;
  alt: string;
};

const interfaces: Interface[] = [
  {
    id: "01",
    anchor: "interface-mobile",
    title: "App mobile",
    subtitle: "Prise de ticket en trois gestes",
    description:
      "L’usager prend son ticket, suit sa position et reçoit les mises à jour sans rester physiquement bloqué sur place.",
    benefit: "Réduit l’incertitude et fluidifie l’arrivée sur site.",
    asset: "/assets/mockups/mobile-app-concept.svg",
    alt: "Maquette conceptuelle de l’application mobile TONDE affichant un ticket et la position dans la file",
  },
  {
    id: "02",
    anchor: "interface-guichet",
    title: "Poste guichet",
    subtitle: "Interface pilotée au clavier",
    description:
      "Le poste agent privilégie la vitesse d’exécution : appel du ticket, priorisation et continuité de service, sans détour.",
    benefit: "Réduit la friction opérationnelle pour les équipes terrain.",
    asset: "/assets/mockups/desktop-guichet-concept.svg",
    alt: "Maquette conceptuelle du poste guichet TONDE avec file d’attente et appel du ticket suivant",
  },
  {
    id: "03",
    anchor: "interface-ecran",
    title: "Écran de salle",
    subtitle: "Lisibilité à dix mètres",
    description:
      "L’affichage de salle d’attente rend les appels visibles instantanément, dans un format pensé pour les espaces à forte affluence.",
    benefit: "Rend la salle d’attente plus calme et plus compréhensible.",
    asset: "/assets/mockups/tv-display-concept.svg",
    alt: "Maquette conceptuelle de l’écran d’affichage TONDE en salle d’attente",
  },
  {
    id: "04",
    anchor: "interface-dashboard",
    title: "Dashboard admin",
    subtitle: "KPIs temps réel et exports",
    description:
      "La direction suit l’affluence, les temps moyens, les abandons et la performance multi-sites depuis une vue consolidée.",
    benefit: "Transforme l’accueil en sujet mesurable et pilotable.",
    asset: "/assets/mockups/admin-dashboard-concept.svg",
    alt: "Maquette conceptuelle du dashboard administrateur TONDE avec indicateurs et graphiques",
  },
];

function InterfaceCard({ item }: { item: Interface }) {
  return (
    <article id={item.anchor} className="flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[26px] border border-brand-forest/12 bg-brand-cream">
      <div className="bg-brand-deep p-3">
        <img
          src={item.asset}
          alt={item.alt}
          loading="lazy"
          className="h-[190px] w-full rounded-[16px] object-contain sm:h-[210px]"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-3">
          <span className="kicker-number text-brand-leaf">{item.id}</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-soil/45">
            Interface
          </span>
        </div>

        <h3 className="mt-3 text-[1.4rem] font-semibold leading-snug text-brand-deep">{item.title}</h3>
        <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.1em] text-brand-leaf">
          {item.subtitle}
        </p>
        <p className="mt-4 text-sm leading-7 text-brand-soil/70">{item.description}</p>

        <div className="mt-auto border-t border-brand-forest/12 pt-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-soil/45">
            Impact décisionnel
          </p>
          <p className="mt-2 text-sm leading-6 text-brand-soil/85">{item.benefit}</p>
        </div>
      </div>
    </article>
  );
}

const engineNodes = [
  { label: "App mobile", x: 8, y: 30 },
  { label: "Poste guichet", x: 342, y: 30 },
  { label: "Écran de salle", x: 8, y: 224 },
  { label: "Dashboard admin", x: 342, y: 224 },
];

/** Largeur des pastilles : « Dashboard admin » en 13 px fait ~115 unités, plus la pastille et les marges. */
const NODE_W = 170;

const engineProps = [
  { icon: Clock, title: "< 100 ms", body: "Un appel au guichet apparaît partout à la même seconde." },
  { icon: WifiOff, title: "Offline-first", body: "Le guichet continue sans réseau, puis se resynchronise." },
  { icon: ShieldCheck, title: "Cloisonné", body: "Chaque institution isolée par Row Level Security." },
];

/** Schéma du moteur : un hub central relié aux quatre interfaces par des flux animés. */
function EngineDiagram() {
  return (
    <svg viewBox="0 0 520 300" className="h-auto w-full" role="img" aria-labelledby="engine-title">
      <title id="engine-title">Le Queue Engine relie l’app mobile, le poste guichet, l’écran de salle et le dashboard</title>
      {engineNodes.map((node) => (
        <line
          key={`l-${node.label}`}
          x1={node.x + NODE_W / 2}
          y1={node.y + 23}
          x2={260}
          y2={150}
          stroke="#00D4FF"
          strokeOpacity={0.55}
          strokeWidth={1.5}
          strokeDasharray="4 7"
          className="engine-flow"
        />
      ))}

      <circle cx={260} cy={150} r={54} fill="#6C47FF" />
      <text x={260} y={146} textAnchor="middle" fill="#FFFFFF" fontSize={14} fontWeight={700} fontFamily="var(--font-sans)">
        Queue
      </text>
      <text x={260} y={163} textAnchor="middle" fill="#FFFFFF" fontSize={14} fontWeight={700} fontFamily="var(--font-sans)">
        Engine
      </text>

      {engineNodes.map((node) => (
        <g key={node.label}>
          <rect x={node.x} y={node.y} width={NODE_W} height={46} rx={23} fill="#121828" stroke="#FFFFFF" strokeOpacity={0.14} />
          <circle cx={node.x + 22} cy={node.y + 23} r={4} fill="#00D4FF" />
          <text x={node.x + 34} y={node.y + 27.5} fill="#FFFFFF" fontSize={13} fontWeight={600} fontFamily="var(--font-sans)">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function QueueEngineBand() {
  return (
    <div
      id="queue-engine"
      className="grid scroll-mt-28 gap-10 overflow-hidden rounded-[28px] bg-brand-deep p-7 text-white sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12"
    >
      <div className="lg:col-span-5">
        <span className="kicker kicker-light">Le moteur</span>
        <h3 className="display-md mt-5 text-white">
          Queue Engine,
          <span className="font-normal italic text-brand-light"> la source unique de vérité.</span>
        </h3>
        <p className="mt-4 text-[15px] leading-8 text-white/65">
          Les quatre interfaces ne s’échangent pas des copies : elles lisent et écrivent la même file, dans le même
          moteur temps réel.
        </p>
        <ul className="mt-7 space-y-4">
          {engineProps.map((prop) => {
            const Icon = prop.icon;
            return (
              <li key={prop.title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00D4FF]/12 text-brand-sprout ring-1 ring-inset ring-[#00D4FF]/25">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14px] font-semibold text-white">{prop.title}</span>
                  <span className="block text-[13px] leading-6 text-white/55">{prop.body}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="lg:col-span-7">
        <EngineDiagram />
      </div>
    </div>
  );
}

export function EcosystemSection() {
  return (
    <section id="ecosystem" className="relative bg-brand-canvas">
      <div className="section-shell pt-[clamp(5.5rem,9vw,9rem)] pb-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="kicker">
              <span className="kicker-number">04</span>
              L’écosystème
            </span>
            <h2 className="display-lg mt-6 text-brand-deep">
              Quatre interfaces,
              <span className="font-normal italic text-brand-leaf"> un seul moteur.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-8 text-brand-soil/75">
              TONDE relie l’expérience usager, l’exécution terrain, l’affichage public et le pilotage de
              direction dans une seule architecture. Aucune interface ne travaille sur une copie des données.
            </p>
            <a href="#pricing" className="link-underline mt-6 inline-flex text-[11px] font-bold uppercase tracking-[0.18em] text-brand-forest">
              Voir les cadres commerciaux
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="section-shell grid gap-6 sm:grid-cols-2">
        {interfaces.map((item, index) => (
          <Reveal key={item.id} delay={index * 0.06} className="h-full">
            <InterfaceCard item={item} />
          </Reveal>
        ))}
      </div>

      <div className="section-shell pb-[clamp(5.5rem,9vw,9rem)] pt-6">
        <Reveal>
          <QueueEngineBand />
        </Reveal>
      </div>
    </section>
  );
}
