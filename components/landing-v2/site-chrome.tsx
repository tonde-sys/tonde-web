"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, ArrowUp, Menu, X } from "lucide-react";
import { useDemoRequest } from "@/components/landing-v2/demo-modal";
import { AppChip, EASE } from "@/components/landing-v2/primitives";

/** Une section de la page d'accueil (`id`) ou une page à part (`href`). */
type NavLink = { label: string; id: string; href?: string };

export const NAV_LINKS: NavLink[] = [
  { id: "solutions", label: "Solutions" },
  { id: "fonctionnalites", label: "Fonctionnalités" },
  { id: "tarifs", label: "Tarifs" },
  // Q2 (PLAN.md) : page /ressources (À propos, Notre histoire, FAQ).
  { id: "ressources", label: "Ressources", href: "/ressources" },
];

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const id of ids) {
        const node = document.getElementById(id);
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        if (rect.top <= line && rect.bottom > line) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);
  return active;
}

const LINK_IDS = NAV_LINKS.filter((link) => !link.href).map((link) => link.id);
/** Hors de `/`, il n'y a aucune section à suivre. */
const NO_IDS: string[] = [];
const MotionLink = motion.create(Link);

/** Le shell est partagé : les ancres de la page d'accueil deviennent `/#…` sur les autres pages. */
export function useIsHome() {
  return usePathname() === "/";
}

export const sectionHref = (home: boolean, id: string) => (home ? `#${id}` : `/#${id}`);

const linkHref = (home: boolean, link: NavLink) => link.href ?? sectionHref(home, link.id);

export function Navigation() {
  const { open: openDemo } = useDemoRequest();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const home = pathname === "/";
  const section = useActiveSection(home ? LINK_IDS : NO_IDS);
  // Sur une page à part (Ressources), son lien reste allumé.
  const active = NAV_LINKS.find((link) => link.href && pathname.startsWith(link.href))?.id ?? section;
  const burgerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      burgerRef.current?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      <header className="t2-nav" data-scrolled={scrolled || menuOpen}>
        <div className="t2-nav-inner">
          {home ? (
            <a href="#top" className="t2-brand" aria-label="TONDE, retour en haut de page">
              <AppChip size="xs" />
              <span>TONDE</span>
            </a>
          ) : (
            <Link href="/" className="t2-brand" aria-label="TONDE, retour à l'accueil">
              <AppChip size="xs" />
              <span>TONDE</span>
            </Link>
          )}

          <nav aria-label="Sections de la page">
            <ul className="t2-nav-links">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <Link
                    href={linkHref(home, link)}
                    className="t2-nav-link"
                    aria-current={active === link.id ? "true" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="t2-nav-actions">
            <button
              type="button"
              className="t2-nav-contact"
              onClick={() => openDemo({ mode: "contact", source: "v2-nav-contact" })}
            >
              Nous contacter
            </button>
            <button type="button" className="t2-nav-cta" onClick={() => openDemo({ source: "v2-nav" })}>
              Planifier une démo
            </button>
          </div>

          <button
            ref={burgerRef}
            type="button"
            className="t2-burger"
            aria-expanded={menuOpen}
            aria-controls="t2-menu"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Hors du header : son backdrop-filter ferait du header le bloc conteneur du menu fixe. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="t2-menu"
            className="t2-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav aria-label="Sections de la page">
              {NAV_LINKS.map((link, index) => (
                <MotionLink
                  key={link.id}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={linkHref(home, link)}
                  className="t2-menu-link"
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.05 + index * 0.05 }}
                >
                  {link.label}
                  <ArrowRight aria-hidden="true" />
                </MotionLink>
              ))}
            </nav>
            <div className="mt-auto flex w-full flex-col gap-3">
              <button
                type="button"
                className="t2-btn t2-btn--ghost w-full"
                onClick={() => {
                  setMenuOpen(false);
                  openDemo({ mode: "contact", source: "v2-menu-contact" });
                }}
              >
                Nous contacter
              </button>
              <button
                type="button"
                className="t2-btn t2-btn--primary w-full"
                onClick={() => {
                  setMenuOpen(false);
                  openDemo({ source: "v2-menu" });
                }}
              >
                Planifier une démo
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div className="t2-progress" style={{ scaleX }} aria-hidden="true" />;
}

export function ToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      className="t2-to-top"
      data-show={show}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      aria-label="Revenir en haut de la page"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}
