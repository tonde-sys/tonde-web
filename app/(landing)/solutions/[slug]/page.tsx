import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionPage } from "@/components/landing-v2/solution-page";
import { getSolution, solutions } from "@/components/landing-v2/solutions-data";

/** Un slug inconnu répond par une vraie 404. */
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

/** Seuls les secteurs dont la page est rédigée (`detail`) sont générés. */
export function generateStaticParams() {
  return solutions.filter((solution) => solution.detail).map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution?.detail) return {};
  return {
    title: `${solution.name} · TONDE`,
    description: `${solution.hook} ${solution.challenge}`,
  };
}

export default async function SolutionRoute({ params }: Props) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution?.detail) notFound();
  return <SolutionPage solution={solution} detail={solution.detail} />;
}
