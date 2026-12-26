import type { Metadata } from "next";
import { ResourcesPage } from "@/components/landing-v2/resources-page";

export const metadata: Metadata = {
  title: "Ressources · TONDE",
  description:
    "À propos de TONDE, notre histoire et les réponses aux questions fréquentes : coupure internet, déploiement, matériel, application mobile, multi-sites.",
};

export default function ResourcesRoute() {
  return <ResourcesPage />;
}
