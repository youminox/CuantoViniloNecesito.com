import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster, page } = await params;
  const meta = getClusterById(cluster);
  const pageNum = Number(page) || 1;
  if (!meta) return {};
  return {
    title: `${meta.seoTitle} — Página ${pageNum}`,
    description: meta.seoDescription,
    alternates: {
      canonical:
        pageNum <= 1
          ? `${SITE_URL}/categoria/${meta.id}/`
          : `${SITE_URL}/categoria/${meta.id}/pagina/${pageNum}/`,
    },
  };
}

export default async function ClusterHubPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster, page } = await params;
  const meta = getClusterById(cluster);
  const pageNum = Number(page);
  if (!meta || !Number.isInteger(pageNum) || pageNum < 1) notFound();

  const articles = getPublishedArticlesByCluster(meta.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title={meta.name}
      subtitle={meta.description}
      badge={`${meta.icon} ${meta.badge}`}
      articles={articles}
      currentPage={pageNum}
      basePath={`/categoria/${meta.id}`}
    />
  );
}
