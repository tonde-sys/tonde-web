import { Navigation } from "@/components/landing/navigation";
import { HeroSection } from "@/components/landing/hero-section";
import { ProofMarquee } from "@/components/landing/proof-marquee";
import { ManifestoSection } from "@/components/landing/manifesto-section";
import { ProofScene } from "@/components/landing/proof-scene";
import { FeaturesSection } from "@/components/landing/features-section";
import { EcosystemSection } from "@/components/landing/ecosystem-section";
import { SectorsSection } from "@/components/landing/sectors-section";
import { VoicesSection } from "@/components/landing/voices-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaSection } from "@/components/landing/cta-section";
import { FooterSection } from "@/components/landing/footer-section";
import { ScrollProgress } from "@/components/landing/scroll-progress";
import { DemoRequestProvider } from "@/components/landing/demo-request";

export default function Home() {
  return (
    <DemoRequestProvider>
      <main className="relative min-h-screen overflow-x-hidden bg-brand-canvas">
        <ScrollProgress />
        <Navigation />
        <HeroSection />
        <ProofMarquee />
        <ManifestoSection />
        <ProofScene />
        <FeaturesSection />
        <EcosystemSection />
        <SectorsSection />
        <VoicesSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
        <FooterSection />
      </main>
    </DemoRequestProvider>
  );
}
