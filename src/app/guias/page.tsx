import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Vinilo`,
  description: `Índice completo de guías de metraje, comparativas de plotters Cricut y Silhouette, prensas térmicas y vinilos activos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasIndexPage() {
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Guías y Comparativas Publicadas"
      subtitle="Todas las guías de cálculo de metraje, técnicas de aplicación y análisis reales de plotters, prensas térmicas y vinilos activos hoy en CuantoViniloNecesito.com."
      badge="📚 Biblioteca Técnica Verificada"
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
