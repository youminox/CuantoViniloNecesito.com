"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  applyAmazonPartnerTag,
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonBundleResult,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("cvn-region-change", onChange);
    return () => window.removeEventListener("cvn-region-change", onChange);
  }, []);

  const queryFingerprint = useMemo(
    () =>
      products
        .map((p) => `${p.asinES || ""}|${(p.queryES || p.name).trim()}`)
        .join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const asins = products.map((p) => p.asinES).filter(Boolean) as string[];
    const searchQueries = products
      .filter((p) => !p.asinES)
      .map((p) => (p.queryES || p.name).trim())
      .filter(Boolean);
    const primaryVariationAsin = asins[0] || undefined;

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: primaryVariationAsin,
    })
      .then((res) => {
        if (!cancelled) setBundle(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [region, queryFingerprint, products]);

  // Resolve each product's liveItem & alternatives from bundle (ES only)
  const resolvedList = useMemo(() => {
    return products.map((prod) => {
      if (region !== "ES" || !bundle) {
        return { product: prod, liveItem: null as AmazonLiveProduct | null, alternatives: [] as AmazonLiveProduct[] };
      }

      let liveItem: AmazonLiveProduct | null = null;
      let alternatives: AmazonLiveProduct[] = [];

      if (prod.asinES) {
        liveItem = bundle.items[prod.asinES.toUpperCase()] || null;
      }

      const qKey = (prod.queryES || prod.name).trim();
      const searchMatches = bundle.searches[qKey] || [];
      if (!liveItem && searchMatches.length > 0) {
        liveItem = searchMatches.find((m) => m.in_stock && !m.is_out_of_stock) || searchMatches[0];
        alternatives = searchMatches.filter((m) => m.asin !== liveItem?.asin);
      } else if (searchMatches.length > 0) {
        alternatives = searchMatches.filter((m) => m.asin !== liveItem?.asin);
      }

      return { product: prod, liveItem, alternatives };
    });
  }, [products, region, bundle]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    const timestamps = resolvedList
      .filter((r) => r.liveItem?.price_display && r.liveItem?.fetched_at)
      .map((r) => r.liveItem!.fetched_at);
    if (timestamps.length === 0) return null;
    timestamps.sort();
    return formatAmazonFetchedAt(timestamps[timestamps.length - 1]);
  }, [resolvedList, region]);

  const hasAnyLivePrice =
    region === "ES" && resolvedList.some((r) => Boolean(r.liveItem?.price_display));

  if (products.length === 0) return null;

  return (
    <section id="modelos-analizados" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
            {heading}
          </h2>
          {hasAnyLivePrice && (
            <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#1d7872]">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              Catálogo en vivo Amazon España (precios y stock verificados)
            </p>
          )}
        </div>

        {products.length > 1 && (
          <div
            className="inline-flex items-center rounded-full border border-[#e6d3c2] bg-white p-1 shadow-xs"
            role="tablist"
            aria-label="Modo de visualización de productos"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-[#231917] text-[#faf4ee]"
                  : "text-[#5c4239] hover:text-[#231917]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#231917] text-[#faf4ee]"
                  : "text-[#5c4239] hover:text-[#231917]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-5">
          {resolvedList.map(({ product, liveItem, alternatives }, idx) => (
            <AmazonProductCard
              key={product.name}
              product={product}
              index={idx}
              region={region}
              liveItem={liveItem}
              liveLoading={loading}
              alternatives={alternatives}
              initialVariations={
                idx === 0 && product.asinES && bundle?.variations?.length
                  ? bundle.variations
                  : []
              }
              initialDimensions={
                idx === 0 && product.asinES && bundle?.dimensions?.length
                  ? bundle.dimensions
                  : []
              }
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#e6d3c2] bg-white shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e6d3c2] bg-[#faf4ee] font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#5c4239]">
                <th className="px-4 py-3.5">Producto</th>
                <th className="px-4 py-3.5">Ideal para</th>
                <th className="px-4 py-3.5">Material / Formato</th>
                <th className="px-4 py-3.5">
                  {hasAnyLivePrice ? "Precio y Stock (Amazon.es)" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3.5 text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e2d5]">
              {resolvedList.map(({ product, liveItem }, idx) => {
                const imgUrl =
                  region === "ES"
                    ? liveItem?.image_medium_url || liveItem?.image_large_url || null
                    : null;
                const priceDisplay =
                  region === "ES" && liveItem?.price_display ? liveItem.price_display : null;
                const listPriceDisplay =
                  region === "ES" &&
                  liveItem?.list_price_display &&
                  liveItem.list_price_display !== priceDisplay
                    ? liveItem.list_price_display
                    : null;
                const savingsPct =
                  region === "ES" && liveItem?.savings_percentage
                    ? liveItem.savings_percentage
                    : null;
                const isInStock =
                  region === "ES" && Boolean(liveItem?.in_stock && !liveItem?.is_out_of_stock);
                const isOutOfStock = region === "ES" && Boolean(liveItem?.is_out_of_stock);

                return (
                  <tr key={product.name} className="hover:bg-[#faf4ee]/50 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {imgUrl ? (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e6d3c2] bg-white p-1">
                            <img
                              src={imgUrl}
                              alt={liveItem?.title || product.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#231917] font-mono text-[11px] font-black text-[#e5a98c]">
                            #{idx + 1}
                          </span>
                        )}
                        <div className="min-w-0">
                          {product.badge && (
                            <span className="inline-block rounded-full bg-[#e5a98c]/55 px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#231917]">
                              {product.badge}
                            </span>
                          )}
                          <p className="mt-0.5 font-display text-sm font-black text-[#231917]">
                            {product.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#3d2a24]">{product.bestFor}</td>
                    <td className="px-4 py-3.5 text-[#5c4239]">
                      {[product.materialOrTech, product.rollSizeOrFormat]
                        .filter(Boolean)
                        .join(" · ") || "Ver ficha"}
                    </td>
                    <td className="px-4 py-3.5">
                      {priceDisplay ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="font-display text-base font-black text-[#231917]">
                              {priceDisplay}
                            </span>
                            {listPriceDisplay && (
                              <span className="font-mono text-[10px] text-[#7a5d52] line-through">
                                {listPriceDisplay}
                              </span>
                            )}
                            {savingsPct && savingsPct > 0 ? (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white">
                                -{savingsPct}%
                              </span>
                            ) : null}
                          </div>
                          {isInStock && (
                            <span className="inline-block font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          )}
                        </div>
                      ) : isOutOfStock ? (
                        <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                          Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] font-semibold text-[#7a5d52]">
                          Consultar en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <AmazonButton
                        queryES={product.queryES}
                        queryUS={product.queryUS}
                        asinES={liveItem?.asin || product.asinES}
                        asinUS={product.asinUS}
                        liveUrl={
                          region === "ES" && liveItem?.detail_page_url
                            ? applyAmazonPartnerTag(liveItem.detail_page_url, "ES", "")
                            : null
                        }
                        regionOverride={region}
                        label="Ver en Amazon"
                        compact
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {latestFetchedAt && (
        <p className="text-[11px] leading-relaxed text-[#7a5d52]">
          * Precios y disponibilidad mostrados corresponden a Amazon España (amazon.es), consultados el{" "}
          <strong>{latestFetchedAt}</strong> (hora peninsular) y están sujetos a cambios en cualquier momento.
        </p>
      )}
    </section>
  );
}
