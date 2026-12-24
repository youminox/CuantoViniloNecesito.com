import type { Metadata } from "next";
import VinylMeterageCalculator from "@/components/VinylMeterageCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Metros de Vinilo (Camisetas, Coches, Muebles y Ventanas)`,
  description: `Herramienta gratuita de ${SITE_DOMAIN} para calcular metros lineales, rollos, desperdicio y costo por unidad de vinilo textil HTV, adhesivo, car wrapping y decoración.`,
  alternates: { canonical: `${SITE_URL}/calculadora/` },
};

export default function CalculadoraPage() {
  const published = getPublishedArticleIndex();
  const publishedSlugs = published.map((a) => a.slug);

  return (
    <div className="pb-16">
      <section className="border-b border-[#231917]/10 bg-[#e5a98c]/55 py-10 sm:py-14">
        <div className="wrap max-w-4xl text-center">
          <span className="font-script-note text-2xl font-bold text-[#231917]">
            calcula antes de cortar
          </span>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
            Calculadora Interactiva de Metros y Costo de Vinilo
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4f362e]">
            Determina con precisión el metraje lineal, número de bobinas, porcentaje de merma y costo por unidad tanto en producción por lotes con plotter como en forrado de coches, muebles, ventanas y paredes.
          </p>
        </div>
      </section>
      <VinylMeterageCalculator publishedSlugs={publishedSlugs} />
    </div>
  );
}
