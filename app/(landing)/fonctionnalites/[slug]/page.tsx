import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModulePage } from "@/components/landing-v2/module-page";
import { features, getFeature } from "@/components/landing-v2/features-data";

/** Un slug inconnu répond par une vraie 404. */
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return features.map((feature) => ({ slug: feature.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const feature = getFeature(slug);
  if (!feature) return {};
  return {
    title: `${feature.name} · TONDE`,
    description: `${feature.subtitle}. ${feature.detail.intro}`,
  };
}

export default async function ModuleRoute({ params }: Props) {
  const { slug } = await params;
  const feature = getFeature(slug);
  if (!feature) notFound();
  return <ModulePage feature={feature} />;
}
