"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  Cpu,
  Download,
  Layers,
  LayoutDashboard,
  LogIn,
  Mail,
  Menu,
  Monitor,
  Smartphone,
  TvMinimal,
  X,
} from "lucide-react";

import { EASE } from "@/lib/motion";
import { plans } from "@/components/landing/pricing-section";
import { useDemoRequest } from "@/components/landing/demo-request";
import {
  featureGroups,
  sectorAnchor,
  sectors as sectorData,
  toneOnDark as toneClass,
  type Tone,
} from "@/lib/landing-content";

// ─────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────

type MenuLink = {
  label: string;
  description: string;
  href: string;
  icon: React.ElementType;
  tone?: Tone;
};

type MenuId = "solutions" | "produits" | "secteurs" | "tarifs" | "ressources";

type MenuDef = {
  id: MenuId;
  label: string;
  /** Liste à plat, utilisée par le menu mobile. */
  mobile: MenuLink[];
};

// ─────────────────────────────────────────────────────────────────
// CONTENU — dérivé de lib/landing-content.ts pour rester aligné sur la page
// ─────────────────────────────────────────────────────────────────

const journey = featureGroups.map((group) => ({
  id: group.id,
  step: group.step,
  title: group.title,
  lead: group.menuLead,
  items: group.features.map(
    (feature): MenuLink => ({
      label: feature.label,
      description: feature.short,
      href: `#${group.id}`,
      icon: feature.icon,
      tone: feature.tone,
    })
  ),
}));

const products = [
  {
    label: "App mobile",
    description: "Ticket, position et notifications dans la poche de l’usager.",
    href: "#interface-mobile",
    icon: Smartphone,
    tone: "cyan",
    image: "/assets/mockups/mobile-app-concept.svg",
    meta: "Android · iOS",
  },
  {
    label: "Poste guichet",
    description: "L’outil de l’agent, pensé pour la vitesse d’exécution.",
    href: "#interface-guichet",
    icon: Monitor,
    tone: "violet",
    image: "/assets/mockups/desktop-guichet-concept.svg",
    meta: "Desktop",
  },
  {
    label: "Écran de salle",
    description: "Les appels lisibles à dix mètres, branchés en minutes.",
    href: "#interface-ecran",
    icon: TvMinimal,
    tone: "amber",
    image: "/assets/mockups/tv-display-concept.svg",
    meta: "Smart TV · navigateur",
  },
  {
    label: "Dashboard admin",
    description: "Le réseau d’agences piloté depuis une seule vue.",
    href: "#interface-dashboard",
    icon: LayoutDashboard,
    tone: "emerald",
    image: "/assets/mockups/admin-dashboard-concept.svg",
    meta: "Web",
  },
] satisfies (MenuLink & { image: string; meta: string })[];

const sectors: MenuLink[] = sectorData.map((sector) => ({
  label: sector.label,
  description: sector.short,
  href: `#${sectorAnchor(sector.slug)}`,
  icon: sector.icon,
  tone: sector.tone,
}));

const resourcesDiscover: MenuLink[] = [
  { label: "Pourquoi TONDE", description: "Le coût réel de l’attente", href: "#product", icon: BookOpen, tone: "violet" },
  { label: "Questions fréquentes", description: "Disponibilité, réseau, données", href: "#faq", icon: CircleHelp, tone: "cyan" },
  { label: "Nous contacter", description: "Une démo ou une question", href: "#contact", icon: Mail, tone: "emerald" },
];

const resourcesTools: MenuLink[] = [
  { label: "App Android", description: "Télécharger l’APK de démonstration", href: "/app", icon: Download, tone: "amber" },
  { label: "Écran de salle", description: "Ouvrir l’afficheur TV", href: "/tv", icon: TvMinimal, tone: "sky" },
  { label: "Espace administration", description: "Accéder au cockpit", href: "/login", icon: LogIn, tone: "fuchsia" },
];

const menus: MenuDef[] = [
  { id: "solutions", label: "Solutions", mobile: journey.flatMap((s): MenuLink[] => s.items) },
  { id: "produits", label: "Produits", mobile: products },
  { id: "secteurs", label: "Secteurs", mobile: sectors },
  {
    id: "tarifs",
    label: "Tarification",
    mobile: plans.map((plan) => ({
      label: plan.name,
      description: `${plan.price} ${plan.currency} ${plan.period} · ${plan.capacity}`,
      href: "#pricing",
      icon: plan.popular ? Activity : Layers,
      tone: plan.popular ? ("cyan" as const) : ("violet" as const),
    })),
  },
  { id: "ressources", label: "Ressources", mobile: [...resourcesDiscover, ...resourcesTools] },
];

// Section visible → onglet surligné
const sectionToMenu: Record<string, MenuId> = {
  product: "solutions",
  parcours: "solutions",
  fonctionnalites: "solutions",
  ecosystem: "produits",
  secteurs: "secteurs",
  voices: "secteurs",
  pricing: "tarifs",
  faq: "ressources",
  contact: "ressources",
};

// ─────────────────────────────────────────────────────────────────
// BRIQUES
// ─────────────────────────────────────────────────────────────────

/** Les ancres restent des <a>, les routes passent par next/link. */
function SmartLink({
  href,
  className,
  onClick,
  children,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

function IconChip({ icon: Icon, tone = "violet", size = "md" }: { icon: React.ElementType; tone?: Tone; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-12 w-12 rounded-2xl" : size === "sm" ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl";
  const icon = size === "lg" ? "h-5 w-5" : size === "sm" ? "h-3.5 w-3.5" : "h-[18px] w-[18px]";
  return (
    <span className={`flex shrink-0 items-center justify-center ring-1 ring-inset ${dims} ${toneClass[tone]}`}>
      <Icon className={icon} aria-hidden="true" />
    </span>
  );
}

function PanelIntro({ kicker, title, body, children }: { kicker: string; title: string; body: string; children?: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-sprout">{kicker}</span>
      <p className="mt-3 text-[1.45rem] font-bold leading-tight tracking-[-0.03em] text-white">{title}</p>
      <p className="mt-3 text-[13.5px] leading-6 text-white/55">{body}</p>
      {children}
    </div>
  );
}

const cardBase =
  "group rounded-2xl border border-white/[0.07] bg-white/[0.035] transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.07]";

// ─────────────────────────────────────────────────────────────────
// PANNEAUX — un design par menu
// ─────────────────────────────────────────────────────────────────

/** Solutions : le parcours en trois colonnes numérotées. */
function SolutionsPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="p-6">
      <div className="flex items-end justify-between gap-8 px-1">
        <div className="max-w-xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-sprout">Comment ça marche</span>
          <p className="mt-2 text-[1.25rem] font-bold leading-tight tracking-[-0.03em] text-white">
            De la porte d’entrée au guichet, un seul fil.
          </p>
        </div>
        <a
          href="#fonctionnalites"
          onClick={onNavigate}
          className="inline-flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white"
        >
          Toutes les fonctionnalités
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {journey.map((column) => (
          <div key={column.step} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <a href={`#${column.id}`} onClick={onNavigate} className="group/step flex items-baseline gap-2.5 px-2">
              <span className="text-[1.4rem] font-bold leading-none tracking-[-0.04em] text-white/20">{column.step}</span>
              <span className="text-[14px] font-semibold text-white">{column.title}</span>
              <ArrowRight className="h-3.5 w-3.5 self-center text-white/30 transition-transform group-hover/step:translate-x-0.5 group-hover/step:text-white" aria-hidden="true" />
            </a>
            <ul className="mt-3 space-y-0.5">
              {column.items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={onNavigate}
                    className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.06]"
                  >
                    <IconChip icon={item.icon} tone={item.tone} size="sm" />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-white">{item.label}</span>
                      <span className="block text-[11.5px] text-white/45">{item.description}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Produits : quatre cartes avec aperçu de l’interface + le moteur commun. */
function ProduitsPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <div className="col-span-4">
        <PanelIntro
          kicker="L’écosystème"
          title="Quatre interfaces, un seul moteur."
          body="Mobile, guichet, écran de salle et dashboard lisent la même file, à la même seconde. Aucune copie de données."
        >
          <a
            href="#queue-engine"
            onClick={onNavigate}
            className={`${cardBase} mt-auto flex items-center gap-4 p-4`}
          >
            <IconChip icon={Cpu} tone="violet" size="lg" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold text-white">Queue Engine</span>
              <span className="block text-[12px] leading-5 text-white/50">Le moteur temps réel qui relie tout</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-white/40 transition-colors group-hover:text-white" />
          </a>
        </PanelIntro>
      </div>

      <div className="col-span-8 grid grid-cols-2 gap-3">
        {products.map((item) => (
          <a key={item.label} href={item.href} onClick={onNavigate} className={`${cardBase} flex overflow-hidden`}>
            <span className="flex w-[42%] shrink-0 items-center justify-center bg-[#060912] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" loading="lazy" className="h-24 w-full object-contain" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col p-4">
              <span className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-white">{item.label}</span>
                <IconChip icon={item.icon} tone={item.tone} size="sm" />
              </span>
              <span className="mt-1.5 text-[12px] leading-5 text-white/50">{item.description}</span>
              <span className="mt-auto pt-2 text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/35">{item.meta}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

/** Secteurs : intro + visuel à gauche, grille 2 colonnes de secteurs à droite. */
function SecteursPanel({ onNavigate }: { onNavigate: () => void }) {
  const { open: openDemo } = useDemoRequest();
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <div className="col-span-4">
        <PanelIntro
          kicker="Secteurs"
          title="Une solution pour chaque institution qui accueille du public."
          body="Des outils adaptés à chaque métier, pour garder le contrôle du flux et offrir un accueil digne."
        >
          <div className="relative mt-auto overflow-hidden rounded-2xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/editorial/hero-guichet.webp" alt="" loading="lazy" className="h-40 w-full object-cover" />
            <div className="absolute inset-0 bg-[#0A0E1A]/60" />
            <p className="absolute inset-x-0 bottom-0 p-4 text-[12px] font-medium leading-5 text-white/85">
              Pensé pour le Burundi, la RDC et l’Afrique de l’Est.
            </p>
          </div>
        </PanelIntro>
      </div>

      <div className="col-span-8 grid grid-cols-2 gap-3">
        {sectors.map((item) => (
          <a key={item.label} href={item.href} onClick={onNavigate} className={`${cardBase} flex items-center justify-between gap-4 px-5 py-4`}>
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold text-white">{item.label}</span>
              <span className="mt-0.5 block text-[12.5px] leading-5 text-white/50">{item.description}</span>
            </span>
            <IconChip icon={item.icon} tone={item.tone} />
          </a>
        ))}
        <button
          type="button"
          onClick={() => {
            onNavigate();
            openDemo({ sector: "autre", source: "menu-secteurs" });
          }}
          className={`${cardBase} col-span-2 flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left`}
        >
          <span>
            <span className="block text-[14px] font-semibold text-white">Votre secteur n’est pas listé ?</span>
            <span className="mt-0.5 block text-[12.5px] text-white/50">Dès qu’il y a une file, TONDE s’adapte. Parlons de votre cas.</span>
          </span>
          <IconChip icon={Layers} tone="violet" />
        </button>
      </div>
    </div>
  );
}

/** Tarification : trois plans en cartes, le plan recommandé mis en avant. */
function TarifsPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <div className="col-span-3">
        <PanelIntro
          kicker="Tarification"
          title="Des prix clairs, sans frais cachés."
          body="Paiement mensuel en Francs Burundais. Un devis sur mesure pour les grands réseaux."
        >
          <a
            href="#pricing"
            onClick={onNavigate}
            className="mt-auto inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white"
          >
            Comparer les plans
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </PanelIntro>
      </div>

      <div className="col-span-9 grid grid-cols-3 gap-3">
        {plans.map((plan) => (
          <a
            key={plan.id}
            href="#pricing"
            onClick={onNavigate}
            className={`group relative flex flex-col rounded-2xl border p-5 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 ${
              plan.popular
                ? "border-[#6C47FF]/70 bg-[#6C47FF]/15 hover:border-[#6C47FF]"
                : "border-white/[0.07] bg-white/[0.035] hover:border-white/15 hover:bg-white/[0.07]"
            }`}
          >
            <span className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-white">{plan.name}</span>
              {plan.badge && (
                <span className="rounded-full bg-brand-sprout px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-brand-deep">
                  {plan.badge}
                </span>
              )}
            </span>
            <span className="mt-4 flex items-baseline gap-1.5">
              <span className="text-[1.6rem] font-bold leading-none tracking-[-0.03em] text-white">{plan.price}</span>
              <span className="text-[12px] font-semibold text-white/60">{plan.currency}</span>
            </span>
            <span className="mt-1 text-[11px] text-white/40">{plan.period.replace("/", "par")}</span>
            <span className="mt-4 border-t border-white/[0.08] pt-3 text-[12px] leading-5 text-white/60">{plan.capacity}</span>
            <span className="mt-1 text-[12px] leading-5 text-white/40">{plan.tickets}</span>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-sprout">
              Voir le détail
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

/** Ressources : deux listes de liens + carte éditoriale avec CTA. */
function RessourcesPanel({ onNavigate }: { onNavigate: () => void }) {
  const { open: openDemo } = useDemoRequest();
  const list = (title: string, items: MenuLink[]) => (
    <div>
      <p className="px-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">{title}</p>
      <ul className="mt-3 space-y-1">
        {items.map((item) => (
          <li key={item.label}>
            <SmartLink
              href={item.href}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.06]"
            >
              <IconChip icon={item.icon} tone={item.tone} size="sm" />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-white">{item.label}</span>
                <span className="block text-[11.5px] text-white/45">{item.description}</span>
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="grid grid-cols-12 gap-6 p-6">
      <div className="col-span-3">
        <PanelIntro
          kicker="Ressources"
          title="Tout pour découvrir TONDE."
          body="La mission, les réponses aux questions de direction et les accès aux démonstrations."
        />
      </div>

      <div className="col-span-5 grid grid-cols-2 gap-4">
        {list("Découvrir", resourcesDiscover)}
        {list("Démonstrations", resourcesTools)}
      </div>

      <div className="col-span-4">
        <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-sprout">Démo personnalisée</span>
          <p className="mt-2 text-[15px] font-semibold leading-snug text-white">30 minutes, sur vos propres cas d’usage.</p>
          <ul className="mt-4 space-y-2.5">
            {[
              "Le parcours usager, du ticket à l’appel",
              "Vos services et vos règles de priorité",
              "Le tableau de bord à l’échelle de votre réseau",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[12.5px] leading-5 text-white/65">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-sprout" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5">
            <button
              type="button"
              onClick={() => {
                onNavigate();
                openDemo({ source: "menu-ressources" });
              }}
              className="btn btn-accent w-full !min-h-[38px] !px-4 !text-[11px]"
            >
              Réserver une démo
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const panels: Record<MenuId, (props: { onNavigate: () => void }) => ReactNode> = {
  solutions: SolutionsPanel,
  produits: ProduitsPanel,
  secteurs: SecteursPanel,
  tarifs: TarifsPanel,
  ressources: RessourcesPanel,
};

// ─────────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────────

const pill =
  "rounded-full border border-white/10 bg-[#0A0E1A]/80 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-colors duration-300";

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [activeSection, setActiveSection] = useState<MenuId | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<MenuId | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const { open: openDemo } = useDemoRequest();

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140);
  };

  const closeMenu = useCallback(() => {
    cancelClose();
    setOpenMenu(null);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Surlignage de l'onglet selon la section visible
  useEffect(() => {
    const sections = Object.keys(sectionToMenu)
      .map((id) => document.getElementById(id))
      .filter((n): n is HTMLElement => Boolean(n));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(sectionToMenu[visible.target.id] ?? null);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Échap ferme le méga-menu et rend le focus à l'onglet
  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      document.getElementById(`nav-tab-${openMenu}`)?.focus();
      closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenu, closeMenu]);

  // Menu mobile : Échap + blocage du scroll
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMobileOpen]);

  useEffect(() => cancelClose, []);

  const Panel = openMenu ? panels[openMenu] : null;
  const pillBg = isScrolled || openMenu ? "!bg-[#0A0E1A]/95" : "";

  return (
    <>
      {/* Voile sur la page quand un méga-menu est ouvert */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            key="nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeMenu}
            className="fixed inset-0 z-40 hidden bg-[#05070D]/55 backdrop-blur-[3px] lg:block"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div
          ref={headerRef}
          className="relative mx-auto max-w-[80rem]"
          onMouseLeave={scheduleClose}
          onMouseEnter={cancelClose}
          onBlur={(e) => {
            if (!headerRef.current?.contains(e.relatedTarget as Node | null)) closeMenu();
          }}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Pilule 1 : logo + onglets */}
            <div className={`${pill} ${pillBg} flex items-center gap-2 py-1.5 pl-2 pr-2 lg:pr-1.5`}>
              <a href="#top" onMouseEnter={closeMenu} className="flex items-center gap-2.5 rounded-full pr-2" aria-label="TONDE — retour en haut">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/logo/Glossy%20Blue%20Circuit%20Network%20Icon.png"
                  alt=""
                  width={34}
                  height={34}
                  className="h-[34px] w-[34px] shrink-0 rounded-full object-cover"
                  aria-hidden="true"
                />
                <span className="flex flex-col leading-none">
                  <span className="text-[16px] font-bold tracking-tight text-white">TONDE</span>
                  <span className="mt-0.5 hidden whitespace-nowrap text-[8px] font-medium uppercase tracking-[0.26em] text-white/45 xl:block">
                    Queue intelligence
                  </span>
                </span>
              </a>

              <nav aria-label="Navigation principale" className="hidden lg:block">
                <ul className="flex items-center">
                  {menus.map((menu) => {
                    const isOpen = openMenu === menu.id;
                    const isCurrent = activeSection === menu.id;
                    return (
                      <li key={menu.id} className="relative">
                        <button
                          id={`nav-tab-${menu.id}`}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls="nav-mega-panel"
                          onMouseEnter={() => {
                            cancelClose();
                            setOpenMenu(menu.id);
                          }}
                          onClick={() => setOpenMenu(isOpen ? null : menu.id)}
                          className={`relative flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 ${
                            isOpen ? "text-white" : isCurrent ? "text-white" : "text-white/65 hover:text-white"
                          }`}
                        >
                          {isOpen && (
                            <motion.span
                              layoutId="nav-pill"
                              transition={{ duration: 0.35, ease: EASE }}
                              className="absolute inset-0 rounded-full bg-brand-forest"
                            />
                          )}
                          <span className="relative z-10">{menu.label}</span>
                          <ChevronDown
                            className={`relative z-10 h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                            aria-hidden="true"
                          />
                          {isCurrent && !isOpen && (
                            <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand-sprout" aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* Pilule 2 : contact (grands écrans) */}
            <a
              href="#contact"
              onMouseEnter={closeMenu}
              className={`${pill} ${pillBg} mr-auto hidden px-5 py-3 text-[13px] font-semibold text-white transition-colors hover:text-brand-sprout xl:inline-flex`}
            >
              Nous contacter
            </a>

            {/* Pilule 3 : connexion + CTA */}
            <div onMouseEnter={closeMenu} className={`${pill} ${pillBg} flex items-center gap-1 p-1.5`}>
              <Link
                href="/login"
                className="hidden rounded-full px-4 py-2 text-[13px] font-semibold text-white/80 transition-colors hover:text-white xl:inline-flex"
              >
                Connexion
              </Link>
              <button
                type="button"
                onClick={() => openDemo({ source: "navigation" })}
                className="btn btn-accent hidden !min-h-[38px] !px-5 !text-[12px] sm:inline-flex"
              >
                Réserver une démo
              </button>
              <button
                type="button"
                onClick={() => setIsMobileOpen(true)}
                aria-expanded={isMobileOpen}
                aria-controls="mobile-navigation"
                aria-label="Ouvrir le menu"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Méga-menu — pt-3 couvre l'espace entre la barre et le panneau pour que le survol ne se perde pas */}
          <AnimatePresence>
            {Panel && (
              <motion.div
                key="mega"
                id="nav-mega-panel"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE }}
                className="absolute inset-x-0 top-full hidden pt-3 lg:block"
              >
                <div className="no-scrollbar max-h-[calc(100svh-7rem)] overflow-y-auto overflow-x-hidden rounded-[28px] border border-white/10 bg-[#0D1220] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={openMenu}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: EASE }}
                    >
                      <Panel onNavigate={closeMenu} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* ── MENU MOBILE ── */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation mobile"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: EASE }}
            className="fixed inset-0 z-[60] flex flex-col bg-brand-deep text-white"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <span className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/logo/Glossy%20Blue%20Circuit%20Network%20Icon.png"
                  alt=""
                  width={30}
                  height={30}
                  className="h-[30px] w-[30px] shrink-0 rounded-full object-cover"
                  aria-hidden="true"
                />
                <span className="text-[17px] font-bold">TONDE</span>
              </span>
              <button
                type="button"
                autoFocus
                onClick={() => setIsMobileOpen(false)}
                aria-label="Fermer le menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Navigation mobile" className="flex-1 overflow-y-auto px-5 pb-10">
              <ul className="flex flex-col divide-y divide-white/[0.08]">
                {menus.map((menu, index) => {
                  const expanded = mobileExpanded === menu.id;
                  return (
                    <motion.li
                      key={menu.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.08 + index * 0.05, ease: EASE }}
                    >
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(expanded ? null : menu.id)}
                        aria-expanded={expanded}
                        className="flex w-full items-center justify-between py-4 text-left"
                      >
                        <span className="text-[1.35rem] font-semibold tracking-tight text-white">{menu.label}</span>
                        <ChevronDown className={`h-4 w-4 text-white/40 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: EASE }}
                            className="grid gap-2 overflow-hidden pb-4"
                          >
                            {menu.mobile.map((item) => (
                              <li key={item.label}>
                                <SmartLink
                                  href={item.href}
                                  onClick={() => setIsMobileOpen(false)}
                                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] px-4 py-3 transition-colors hover:bg-white/[0.08]"
                                >
                                  <span className="min-w-0">
                                    <span className="block text-[14px] font-semibold text-white">{item.label}</span>
                                    <span className="block text-[12px] leading-5 text-white/50">{item.description}</span>
                                  </span>
                                  <IconChip icon={item.icon} tone={item.tone} />
                                </SmartLink>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.4, ease: EASE }}
                className="mt-8 grid gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileOpen(false);
                    openDemo({ source: "menu-mobile" });
                  }}
                  className="btn btn-accent w-full"
                >
                  Réserver une démo
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <Link href="/login" onClick={() => setIsMobileOpen(false)} className="btn btn-ghost-light w-full">
                  Connexion
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
