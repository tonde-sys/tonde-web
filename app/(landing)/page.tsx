import { Features } from "@/components/landing-v2/features";
import { Hero } from "@/components/landing-v2/hero";
import { Hub } from "@/components/landing-v2/hub";
import { Closing, Imagine, Pricing } from "@/components/landing-v2/sections";
import { Solutions } from "@/components/landing-v2/solutions";
import { Statement } from "@/components/landing-v2/statement";
import { Steps } from "@/components/landing-v2/steps";

/** Le shell (maillage, navigation, modale démo, pied de page) est dans `layout.tsx`. */
export default function LandingV2() {
  return (
    <>
      {/* Ordre : PLAN.md, « Ordre des sections de la landing ». */}
      <Hero />
      <Statement />
      <Solutions />
      <Steps />
      <Features />
      {/* Écosystème, juste après les Fonctionnalités (demande de Vital). Tech reste retirée (Q1). */}
      <Hub />
      <Imagine />
      <Pricing />
      {/* La FAQ est sur /ressources (demande de Vital). */}
      <Closing />
    </>
  );
}
