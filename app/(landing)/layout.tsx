import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Mono, Sora } from "next/font/google";
import "@/components/landing-v2/landing-v2.css";
import "@/components/landing-v2/app-screens.css";
import "@/components/landing-v2/demo-modal.css";
import "@/components/landing-v2/admin-screen.css";
import "@/components/landing-v2/solutions.css";
import "@/components/landing-v2/features.css";
import "@/components/landing-v2/solution-page.css";
import "@/components/landing-v2/module-page.css";
import "@/components/landing-v2/resources-page.css";
import { DemoRequestProvider } from "@/components/landing-v2/demo-modal";
import { MeshBackground } from "@/components/landing-v2/mesh-background";
import { MotionRoot, SpotlightDelegate } from "@/components/landing-v2/primitives";
import { Footer } from "@/components/landing-v2/sections";
import { Navigation, ScrollProgress, ToTop } from "@/components/landing-v2/site-chrome";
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
  title: "TONDE · Zéro cohue. Zéro incertitude. Une gestion de flux en temps réel.",
  description:
    "Pilotez vos guichets, informez vos usagers sur mobile et analysez vos temps de service. Une architecture haute disponibilité pensée pour les réalités du terrain africain.",
};
/**
 * Shell partagé par la page d'accueil et les pages de détail : maillage, navigation, modale démo,
 * pied de page. Les pages ne fournissent que le contenu de `<main>`.
 */
export default function LandingV2Layout({ children }: { children: ReactNode }) {
  return (
    <div className={`${sora.variable} ${plexMono.variable}`}>
      <MotionRoot>
        <div className="t2">
          {/* Le fournisseur vit dans .t2 : la modale hérite des couleurs et de la police de la page. */}
          <DemoRequestProvider>
            <MeshBackground />
            <SpotlightDelegate />
            <ScrollProgress />
            <Navigation />
            <main className="t2-main">{children}</main>
            <Footer />
            <ToTop />
          </DemoRequestProvider>
        </div>
      </MotionRoot>
    </div>
  );
}
