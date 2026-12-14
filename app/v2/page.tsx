import { DemoRequestProvider } from "@/components/landing-v2/demo-modal";
import { Hero } from "@/components/landing-v2/hero";
import { Hub } from "@/components/landing-v2/hub";
import { MeshBackground } from "@/components/landing-v2/mesh-background";
import { MotionRoot, SpotlightDelegate } from "@/components/landing-v2/primitives";
import { Closing, Faq, Footer, Imagine, Pricing, Sectors, Tech } from "@/components/landing-v2/sections";
import { Signature } from "@/components/landing-v2/signature";
import { Navigation, ScrollProgress, ToTop } from "@/components/landing-v2/site-chrome";
import { Statement } from "@/components/landing-v2/statement";
import { Steps } from "@/components/landing-v2/steps";
export default function LandingV2() {
  return (
    <MotionRoot>
      <div className="t2">
        {/* Le fournisseur vit dans .t2 : la modale hérite des couleurs et de la police de la page. */}
        <DemoRequestProvider>
          <MeshBackground />
          <SpotlightDelegate />
          <ScrollProgress />
          <Navigation />
          <main className="t2-main">
            <Hero />
            <Statement />
            <Steps />
            <Signature />
            <Hub />
            <Sectors />
            <Tech />
            <Imagine />
            <Pricing />
            <Faq />
            <Closing />
          </main>
          <Footer />
          <ToTop />
        </DemoRequestProvider>
      </div>
    </MotionRoot>
  );
}
