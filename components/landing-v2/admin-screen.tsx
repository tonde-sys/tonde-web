"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Building2,
  ChevronDown,
  LayoutDashboard,
  ListOrdered,
  Settings,
  Users,
} from "lucide-react";
import { EASE } from "@/components/landing-v2/primitives";

/* ────────────────────────────────────────────────────────────────────────
   Tableau de bord direction (données de démo, inspirées de app/(dashboard))
   Toutes les tailles sont en em : la fenêtre se met à l'échelle de son conteneur.
   ──────────────────────────────────────────────────────────────────────── */

/** Tickets par heure, aujourd'hui. Les heures après `NOW` sont une prévision. */
const HOURS = [
  { h: "07h", v: 12 },
  { h: "08h", v: 34 },
  { h: "09h", v: 61 },
  { h: "10h", v: 89 },
  { h: "11h", v: 74 },
  { h: "12h", v: 48 },
  { h: "13h", v: 39 },
  { h: "14h", v: 93 },
  { h: "15h", v: 81 },
  { h: "16h", v: 67 },
  { h: "17h", v: 44 },
  { h: "18h", v: 21 },
];
const NOW = 7;
const PEAK = 100;

const AGENCIES = [
  { name: "Centre-ville", wait: 4 },
  { name: "Rohero", wait: 7 },
  { name: "Ngagara", wait: 9 },
  { name: "Kamenge", wait: 16, alert: true },
];
const WAIT_SCALE = 20;

type Desk = { id: string; agent: string; service: string; ticket?: string; pause?: boolean; fresh?: boolean };
const DESKS: Desk[] = [
  { id: "G1", agent: "Isabelle M.", service: "Dépôts", ticket: "A-040" },
  { id: "G2", agent: "Rodrigue K.", service: "Retraits", ticket: "A-041" },
  { id: "G3", agent: "Diane U.", service: "Dépôts", ticket: "A-042", fresh: true },
  { id: "G4", agent: "Eric B.", service: "Virements", pause: true },
];

const NAV = [LayoutDashboard, ListOrdered, Users, BarChart3, Building2, Settings];

/** Valeur qui défile quand elle change. */
function Ticker({ value }: { value: string }) {
  return (
    <span className="t2-adm-ticker">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          initial={{ y: "-105%" }}
          animate={{ y: "0%" }}
          exit={{ y: "105%" }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function AdminScreen({ reduced = false }: { reduced?: boolean }) {
  // Le ticket A-042 arrive au guichet 3 peu après l'apparition de l'écran :
  // c'est le même ticket que celui du téléphone.
  const [called, setCalled] = useState(reduced);
  useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setCalled(true), 1100);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const kpis = [
    { label: "Attente moyenne", value: "6 min", delta: "−2 min vs hier", tone: "good" },
    { label: "Clients servis", value: called ? "1 284" : "1 283", delta: "aujourd'hui", tone: "muted" },
    { label: "Abandons", value: "3,9 %", delta: "−1,2 pt", tone: "good" },
    { label: "Guichets ouverts", value: "14 / 16", delta: "2 en pause", tone: "warn" },
  ] as const;

  return (
    <div className="t2-adm" role="img" aria-label="Tableau de bord TONDE : attente moyenne, affluence, agences et guichets, en direct">
      <div className="t2-adm-ui" aria-hidden="true">
        <div className="t2-adm-bar">
          <span className="t2-adm-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="t2-adm-url">Tableau de bord · TONDE</span>
        </div>

        <div className="t2-adm-body">
          <nav className="t2-adm-side">
            <span className="t2-adm-logo" />
            {NAV.map((Icon, i) => (
              <span key={i} className="t2-adm-nav" data-active={i === 0 ? "true" : undefined}>
                <Icon />
              </span>
            ))}
          </nav>

          <div className="t2-adm-main">
            <header className="t2-adm-head">
              <div>
                <small>Banque Horizon</small>
                <b>Vue d&apos;ensemble</b>
              </div>
              <span className="t2-adm-live">
                <i />
                En direct
              </span>
              <span className="t2-adm-select">
                Toutes les agences (4)
                <ChevronDown />
              </span>
            </header>

            <div className="t2-adm-kpis">
              {kpis.map((kpi, i) => (
                <motion.div
                  key={kpi.label}
                  className="t2-adm-kpi"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.15 + i * 0.07 }}
                >
                  <small>{kpi.label}</small>
                  <b>
                    <Ticker value={kpi.value} />
                  </b>
                  <span data-tone={kpi.tone}>{kpi.delta}</span>
                </motion.div>
              ))}
            </div>

            <div className="t2-adm-row">
              <section className="t2-adm-panel t2-adm-chart">
                <div className="t2-adm-panel-head">
                  <b>Affluence · aujourd&apos;hui</b>
                  <span className="t2-adm-legend">
                    <i data-kind="real" />
                    Tickets
                    <i data-kind="plan" />
                    Prévision
                  </span>
                </div>
                <div className="t2-adm-bars">
                  {HOURS.map((hour, i) => (
                    <div key={hour.h} className="t2-adm-col">
                      <motion.span
                        className="t2-adm-barfill"
                        data-kind={i < NOW ? "real" : i === NOW ? "now" : "plan"}
                        style={{ height: `${(hour.v / PEAK) * 100}%` }}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.045 }}
                      >
                        {i === NOW && <em className="t2-adm-now">14h · {hour.v}</em>}
                      </motion.span>
                      <small>{i % 2 === 0 ? hour.h : "\u00a0"}</small>
                    </div>
                  ))}
                </div>
              </section>

              <section className="t2-adm-panel t2-adm-agencies">
                <div className="t2-adm-panel-head">
                  <b>Attente par agence</b>
                </div>
                <ul>
                  {AGENCIES.map((agency, i) => (
                    <li key={agency.name} data-alert={agency.alert ? "true" : undefined}>
                      <span className="t2-adm-ag-name">{agency.name}</span>
                      <span className="t2-adm-ag-track">
                        <motion.span
                          style={{ width: `${(agency.wait / WAIT_SCALE) * 100}%` }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.8, ease: EASE, delay: 0.4 + i * 0.08 }}
                        />
                      </span>
                      <span className="t2-adm-ag-val">{agency.wait} min</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="t2-adm-panel t2-adm-desks">
              <div className="t2-adm-panel-head">
                <b>Guichets · Centre-ville</b>
                <span className="t2-adm-meta">4 postes</span>
              </div>
              <div className="t2-adm-desk-grid">
                {DESKS.map((desk) => {
                  const pending = desk.fresh && !called;
                  const state = desk.pause ? "pause" : desk.fresh && called ? "called" : "serving";
                  return (
                    <div key={desk.id} className="t2-adm-desk" data-state={state}>
                      <span className="t2-adm-desk-id">{desk.id}</span>
                      <span className="t2-adm-desk-who">
                        <b>{desk.agent}</b>
                        <small>{desk.service}</small>
                      </span>
                      <span className="t2-adm-desk-ticket">
                        {desk.pause ? "Pause" : <Ticker value={pending ? "Libre" : (desk.ticket ?? "")} />}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
