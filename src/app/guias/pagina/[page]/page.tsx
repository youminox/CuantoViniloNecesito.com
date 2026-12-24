import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page) || 1;
  return {
    title: `Guías y Comparativas de Vinilo — Página ${pageNum}`,
    description: `Página ${pageNum} del archivo completo de guías de cálculo, personalización y comparativas de vinilo en CuantoViniloNecesito.com.`,
    alternates: {
      canonical: pageNum <= 1 ? `${SITE_URL}/guias/` : `${SITE_URL}/guias/pagina/${pageNum}/`,
    },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 1) notFound();

  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title="Guías y Comparativas Publicadas"
      subtitle="Archivo completo de análisis comerciales y guías técnicas de vinilo activas hoy."
      badge="📚 Biblioteca Técnica Verificada"
      articles={articles}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
