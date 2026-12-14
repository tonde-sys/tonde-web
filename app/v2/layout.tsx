import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Mono, Sora } from "next/font/google";
import "@/components/landing-v2/landing-v2.css";
import "@/components/landing-v2/app-screens.css";
import "@/components/landing-v2/demo-modal.css";
// Sora : géométrique et lisible, disponible librement sur Google Fonts.
const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});
// Plex Mono : chiffres de ticket, numéros de file, mentions techniques.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});
export const metadata: Metadata = {
  title: "TONDE · Attendre son tour, sans faire la queue",
  description:
    "TONDE remplace la file debout par un ticket en direct sur le téléphone : vos clients suivent leur place, vos guichets appellent, votre direction pilote en temps réel.",
  // Version en cours de validation : pas d'indexation tant qu'elle coexiste avec la landing actuelle.
  robots: { index: false, follow: false },
};
export default function LandingV2Layout({ children }: { children: ReactNode }) {
  return <div className={`${sora.variable} ${plexMono.variable}`}>{children}</div>;
}
