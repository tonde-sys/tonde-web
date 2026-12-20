"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  BellRing,
  Camera,
  ChevronRight,
  CircleAlert,
  CircleX,
  Clock,
  CloudOff,
  Flashlight,
  Headphones,
  Headset,
  House,
  Landmark,
  Menu,
  MessageSquareText,
  Navigation,
  QrCode,
  RotateCcw,
  Store,
  Ticket,
  UserX,
  Users,
  X,
  Zap,
} from "lucide-react";
import { EASE, TondeGlyph } from "@/components/landing-v2/primitives";

export type AppTheme = "dark" | "light";

const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/* ────────────────────────────────────────────────────────────────────────
   Cadre
   ──────────────────────────────────────────────────────────────────────── */

export function Phone({
  children,
  label,
  className,
  glow = true,
}: {
  children: ReactNode;
  label: string;
  className?: string;
  glow?: boolean;
}) {
  return (
    <div className={cx("t2-phone-stage", className)}>
      {glow && <span className="t2-phone-glow" aria-hidden="true" />}
      <div className="t2-phone" role="img" aria-label={label}>
        <div className="t2-phone-screen" aria-hidden="true">
          {children}
          <span className="t2-island" />
          <span className="t2-glare" />
        </div>
      </div>
    </div>
  );
}

/** Conteneur pour enchaîner plusieurs écrans dans le même téléphone. */
export function ScreenSwap({ id, children }: { id: string; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={id}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.035 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.985 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Éléments système
   ──────────────────────────────────────────────────────────────────────── */

function SignalIcon() {
  return (
    <svg viewBox="0 0 18 12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg viewBox="0 0 16 12" fill="currentColor">
      <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .4C5.2.4 2.5 1.5.5 3.4l1.2 1.3A8.9 8.9 0 0 1 8 2.2Z" />
      <path d="M8 5.6c1.5 0 2.9.6 4 1.6l1.2-1.3A7.4 7.4 0 0 0 8 3.8c-1.9 0-3.8.8-5.2 2.1L4 7.2a5.7 5.7 0 0 1 4-1.6Z" />
      <path d="M8 9c.6 0 1.2.2 1.6.6L8 11.4 6.4 9.6C6.8 9.2 7.4 9 8 9Z" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg viewBox="0 0 27 12" fill="none">
      <rect x="0.6" y="0.6" width="22.8" height="10.8" rx="3.2" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
      <rect x="2.2" y="2.2" width="17" height="7.6" rx="1.8" fill="currentColor" />
      <path d="M25 4v4c.8-.3 1.4-1.1 1.4-2S25.8 4.3 25 4Z" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

export function StatusBar({ time = "9:41" }: { time?: string }) {
  return (
    <div className="t2-sb">
      <span className="t2-sb-time">{time}</span>
      <span className="t2-sb-icons">
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </span>
    </div>
  );
}

function TabBar() {
  return (
    <div className="t2-tabbar">
      <span className="t2-tab t2-tab--on">
        <House />
        <span>Accueil</span>
      </span>
      <span className="t2-tab">
        <Ticket />
        <span>Tickets</span>
      </span>
      <span className="t2-tab">
        <span className="t2-tab-ic">
          <Bell />
          <span className="t2-tab-dot">
            <i>2</i>
          </span>
        </span>
        <span>Notifications</span>
      </span>
      <span className="t2-tab">
        <Headphones />
        <span>Assistance</span>
      </span>
      <span className="t2-tab">
        <Menu />
        <span>Plus</span>
      </span>
      <span className="t2-home" />
    </div>
  );
}

/** Icône de l'application, aux couleurs du logo réel. */
function AppIcon() {
  return (
    <span className="t2-note-icon">
      <TondeGlyph strokeWidth={9} />
    </span>
  );
}

export type Notice = { id: string; title: string; text: string; time?: string; app?: string };

export function NotificationCard({ notice, banner = false }: { notice: Notice; banner?: boolean }) {
  return (
    <div className={cx("t2-note", banner && "t2-note--banner")}>
      <AppIcon />
      <span className="t2-note-body">
        <span className="t2-note-top">
          <b>{notice.app ?? "TONDE"}</b>
          <span>{notice.time ?? "maintenant"}</span>
        </span>
        <span className="t2-note-title">{notice.title}</span>
        <span className="t2-note-text">{notice.text}</span>
      </span>
    </div>
  );
}

/** Bannière qui descend de la Dynamic Island. */
export function Banner({ notice }: { notice: Notice | null }) {
  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          key={notice.id}
          className="t2-banner"
          initial={{ y: "-130%", scale: 0.92, opacity: 0 }}
          animate={{ y: "0%", scale: 1, opacity: 1 }}
          exit={{ y: "-130%", scale: 0.94, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          <NotificationCard notice={notice} banner />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Accueil : le ticket dans la file
   ──────────────────────────────────────────────────────────────────────── */

export type HomeState = "waiting" | "next" | "absent";

const homeTitles: Record<HomeState, string> = {
  waiting: "Vous êtes dans la file",
  next: "Vous êtes le prochain",
  absent: "Vous avez été marqué absent",
};

function Rolling({ value, className }: { value: string | number; className?: string }) {
  return (
    <span className="t2-roll">
      <AnimatePresence initial={false}>
        <motion.b
          key={String(value)}
          className={className}
          initial={{ y: "-90%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "90%", opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {value}
        </motion.b>
      </AnimatePresence>
    </span>
  );
}

function Swap({ id, children }: { id: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={id}
        className="contents"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}

export function HomeScreen({
  theme = "dark",
  state = "waiting",
  ahead = 3,
  countdown = "19:59",
  ticketIn = false,
}: {
  theme?: AppTheme;
  state?: HomeState;
  ahead?: number;
  countdown?: string;
  /** Anime l'apparition du numéro (étape « prendre un ticket »). */
  ticketIn?: boolean;
}) {
  const absent = state === "absent";
  const next = state === "next";
  return (
    <div className={cx("t2-app", theme === "light" && "t2-app--light")}>
      <StatusBar />
      <div className="t2-app-body">
        <div className="t2-app-head">
          <span>
            <span className="t2-app-brand">TONDE</span>
            <span className="t2-app-hello">Bonjour, Aline</span>
          </span>
          <span className="t2-app-actions">
            <Bell />
            <span className="t2-avatar">
              <span>AN</span>
            </span>
          </span>
        </div>

        <div className="t2-app-title">
          <Swap id={state}>{homeTitles[state]}</Swap>
        </div>

        <div className="t2-app-card">
          <div className="t2-app-org">
            <span>
              <b>Banque Horizon</b>
              <small>Agence Centre-ville · Dépôts et retraits</small>
            </span>
            <span className={cx("t2-badge", absent ? "t2-badge--rose" : "t2-badge--amber")}>
              {absent ? "Absent" : "En attente"}
            </span>
          </div>

          <span className="t2-app-lbl">Votre numéro de ticket</span>
          <motion.span
            key={ticketIn ? "in" : "static"}
            className="t2-app-num"
            initial={ticketIn ? { opacity: 0, y: 10, filter: "blur(6px)" } : false}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          >
            A-042
          </motion.span>

          {absent ? (
            <>
              <div className="t2-app-inset">
                <div className="t2-app-row">
                  <UserX />
                  <span>État</span>
                  <b className="is-rose">Absent</b>
                </div>
              </div>
              <span className="t2-app-note">Votre numéro a été appelé en votre absence.</span>
              <div className="t2-app-btn">
                <RotateCcw />
                <span>Reprendre mon ticket</span>
              </div>
            </>
          ) : (
            <>
              <div className="t2-app-inset">
                <div className="t2-app-row">
                  <Users />
                  <span>Personnes devant vous</span>
                  <Rolling value={ahead} className={ahead === 0 ? "is-alert" : undefined} />
                </div>
                <div className="t2-app-row">
                  {next ? <Navigation /> : <Clock />}
                  <span>{next ? "État" : "Attente estimée"}</span>
                  <b className={next ? "is-alert" : undefined}>{next ? "Vous êtes le prochain" : "Bientôt votre tour"}</b>
                </div>
                <div className="t2-app-row">
                  <Store />
                  <span>Guichet</span>
                  <b>Guichet 3</b>
                </div>
              </div>
              <div className="t2-app-btn">
                <QrCode />
                <span>Voir ma position</span>
              </div>
            </>
          )}
        </div>

        {absent && (
          <div className="t2-app-alert">
            <p>
              <CircleAlert />
              <span>Vous ne vous êtes pas présenté. Reprenez votre ticket avant 10:01.</span>
            </p>
            <strong>Encore {countdown} pour reprendre votre place</strong>
          </div>
        )}

        <div className="t2-app-cancel">
          <CircleX />
          <span>Annuler le ticket</span>
        </div>

        {/* Absent : l'alerte prend la place, la liste des organisations passerait sous la barre d'onglets. */}
        {!absent && (
          <>
            <div className="t2-app-orgs-head">
              <b>Mes organisations</b>
              <span>Voir tout</span>
            </div>
            <div className="t2-app-orgs">
              {[
                ["Banque Horizon", "Banque"],
                ["Microfinance Aurore", "Banque"],
                ["Banque du Lac", "Banque"],
              ].map(([name, kind]) => (
                <span key={name} className="t2-app-tile">
                  <span className="t2-app-tile-top">
                    <span className="t2-app-tile-ic">
                      <Landmark />
                    </span>
                    <ChevronRight />
                  </span>
                  <span>
                    <b>{name}</b>
                    <small>{kind}</small>
                  </span>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <TabBar />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Plein écran : c'est votre tour
   ──────────────────────────────────────────────────────────────────────── */

export function CalledScreen({ guichet = 3 }: { guichet?: number }) {
  return (
    <div className="t2-app t2-called">
      <StatusBar />
      <div className="t2-called-center">
        <span className="t2-called-bell">
          <BellRing />
        </span>
        <span className="t2-called-title">C&apos;est votre tour</span>
        <span className="t2-called-lbl">Votre numéro de ticket</span>
        <span className="t2-called-num">A-042</span>
        <span className="t2-called-pill">
          <Store />
          <span>Guichet {guichet}</span>
        </span>
        <span className="t2-called-hint">Présentez votre QR code au guichet.</span>
      </div>
      <span className="t2-home" />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Ticket en cours, avec QR code valide
   ──────────────────────────────────────────────────────────────────────── */

// QR code réel (version 3, correction M) : « TONDE · Ticket A-042 · Guichet 3 ».
const QR_ROWS = [
  "11111110111000011011101111111",
  "10000010000011101100101000001",
  "10111010110010111010101011101",
  "10111010011100100010001011101",
  "10111010010111110001101011101",
  "10000010110110010011001000001",
  "11111110101010101010101111111",
  "00000000011110111100000000000",
  "10100011011011101110100100101",
  "00011100111111100000101011001",
  "00110011011010011110100011010",
  "11011101010011001010010110100",
  "00001111000011001111010110111",
  "01101101100000001110110010011",
  "00011011010111101100101011111",
  "10000000011110100110010101000",
  "01110010010001111101100100010",
  "00110100100101100010110010010",
  "11000011000100001100111010011",
  "00001001001011000110100000011",
  "11100111100001010011111111111",
  "00000000101010001001100010110",
  "11111110101101100100101011001",
  "10000010010000101110100011111",
  "10111010011111110110111110111",
  "10111010011011100100001101100",
  "10111010110010000100111011111",
  "10000010010111000110000100101",
  "11111110101011011011101111111",
];

const QR_PATH = QR_ROWS.flatMap((row, y) =>
  Array.from(row).flatMap((cell, x) => (cell === "1" ? [`M${x} ${y}h1v1h-1z`] : []))
).join("");

export function TicketQr({ scanning = false }: { scanning?: boolean }) {
  return (
    <span className="t2-qr">
      <svg viewBox="0 0 29 29" shapeRendering="crispEdges">
        <path d={QR_PATH} fill="#0f172a" />
      </svg>
      {scanning && <span className="t2-qr-scan" />}
    </span>
  );
}

/** Le ticket de la page d'accueil (A-042, banque) par défaut ; les pages secteur donnent le leur. */
export function LiveTicketScreen({
  theme = "dark",
  scanning = false,
  ticket = "A-042",
  org = "Banque Horizon • Agence Centre-ville",
  service = "Dépôts et retraits",
}: {
  theme?: AppTheme;
  scanning?: boolean;
  ticket?: string;
  org?: string;
  service?: string;
}) {
  return (
    <div className={cx("t2-app", theme === "light" && "t2-app--light")}>
      <span className="t2-live-band" />
      <StatusBar />
      <div className="t2-live-bar">
        <ArrowLeft />
        <span className="t2-live-pill">
          <i />
          <span>En direct</span>
        </span>
      </div>
      <span className="t2-live-title">Votre ticket</span>
      <div className="t2-live-ticket">
        <div className="t2-live-num">
          <b>{ticket}</b>
          <motion.span
            className="t2-live-status"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.25 }}
          >
            <span>EN COURS</span>
          </motion.span>
        </div>
        <div className="t2-live-perf" />
        <div className="t2-live-info">
          <div className="t2-live-org">
            <span className="t2-app-tile-ic">
              <Landmark />
            </span>
            <span>
              <b>{org}</b>
              <small>{service}</small>
            </span>
          </div>
          <div className="t2-live-time">
            <Clock />
            <span>Pris à 9:12</span>
          </div>
        </div>
        <div className="t2-live-perf" />
        <div className="t2-live-qr">
          <TicketQr scanning={scanning} />
        </div>
      </div>
      <motion.div
        className="t2-app-card t2-live-desk"
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}
      >
        <div className="t2-live-desk-head">
          <span className="t2-live-desk-ic">
            <Headset />
          </span>
          <b>Vous êtes au guichet</b>
        </div>
        <p>Prise en charge en cours au Guichet 3.</p>
        <div className="t2-live-desk-row">
          <Store />
          <span>Guichet</span>
          <b>Guichet 3</b>
        </div>
      </motion.div>
      <div className="t2-live-outline">
        <X />
        <span>Annuler le ticket</span>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Écran verrouillé : les notifications s'empilent
   ──────────────────────────────────────────────────────────────────────── */

export function LockScreen({ notices }: { notices: Notice[] }) {
  return (
    <div className="t2-app t2-lock">
      <StatusBar />
      <span className="t2-lock-date">mardi 14 mai</span>
      <span className="t2-lock-time">9:41</span>
      <div className="t2-lock-notes">
        <AnimatePresence initial={false}>
          {notices.map((notice) => (
            <motion.div
              key={notice.id}
              layout="position"
              initial={{ opacity: 0, y: -18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3 } }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
            >
              <NotificationCard notice={notice} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="t2-lock-bottom">
        <span className="t2-lock-btn">
          <Flashlight />
        </span>
        <span className="t2-lock-btn">
          <Camera />
        </span>
      </div>
      <span className="t2-home" />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   Écran de marque (section « Imaginez »)
   ──────────────────────────────────────────────────────────────────────── */

export function SplashScreen() {
  return (
    <div className="t2-app t2-splash">
      <StatusBar />
      <div className="t2-splash-center">
        <span className="t2-splash-chip">
          <TondeGlyph strokeWidth={7} />
        </span>
        <span className="t2-splash-title">
          Attendez
          <br />
          où vous voulez.
        </span>
        <span className="t2-splash-sub">On vous prévient quand c&apos;est votre tour.</span>
      </div>
      <div className="t2-splash-foot">
        <span>Le même moteur, partout</span>
        <span className="t2-splash-chips">
          <span>
            <Zap />
            <i>Temps réel</i>
          </span>
          <span>
            <CloudOff />
            <i>Hors ligne</i>
          </span>
          <span>
            <MessageSquareText />
            <i>SMS</i>
          </span>
        </span>
      </div>
      <span className="t2-home" />
    </div>
  );
}
