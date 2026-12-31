"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import type { AmazonStoreRegion } from "@/lib/amazon";
import {
  applyAmazonPartnerTag,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  type AmazonLiveProduct,
  type AmazonVariationItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  region?: AmazonStoreRegion;
  liveItem?: AmazonLiveProduct | null;
  liveLoading?: boolean;
  alternatives?: AmazonLiveProduct[];
  initialVariations?: AmazonVariationItem[];
  initialDimensions?: string[];
}

export default function AmazonProductCard({
  product,
  index,
  region = "ES",
  liveItem = null,
  liveLoading = false,
  alternatives = [],
  initialVariations = [],
  initialDimensions = [],
}: AmazonProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [variations, setVariations] = useState<AmazonVariationItem[]>(initialVariations);
  const [dimensions, setDimensions] = useState<string[]>(initialDimensions);
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);
  const [extraAlternatives, setExtraAlternatives] = useState<AmazonLiveProduct[]>([]);

  useEffect(() => {
    if (initialVariations.length > 0) {
      setVariations(initialVariations);
      setDimensions(initialDimensions);
    }
  }, [initialVariations, initialDimensions]);

  // Fetch variations automatically for ES live items when not already provided
  const resolvedAsin = liveItem?.asin || product.asinES || null;
  useEffect(() => {
    if (region !== "ES" || !resolvedAsin || variations.length > 0) return;
    let active = true;
    fetchAmazonVariations(resolvedAsin).then((res) => {
      if (!active) return;
      if (res.variations.length > 1) {
        setVariations(res.variations);
        setDimensions(res.dimensions);
      }
    });
    return () => {
      active = false;
    };
  }, [region, resolvedAsin, variations.length]);

  const selectedVariation = useMemo(() => {
    if (!selectedVarAsin) return null;
    return variations.find((v) => v.asin === selectedVarAsin) || null;
  }, [selectedVarAsin, variations]);

  // Reset broken image flag when active image changes
  const activeImageUrl =
    region === "ES"
      ? selectedVariation?.image_url ||
        liveItem?.image_large_url ||
        liveItem?.image_medium_url ||
        null
      : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeImageUrl]);

  // Strict Hybrid Mode: live price/stock ONLY when region === "ES" AND live data has price_display
  const isESLive = region === "ES" && Boolean(liveItem);
  const activePriceDisplay = isESLive
    ? selectedVariation?.price_display ?? liveItem?.price_display ?? null
    : null;
  const activeListPriceDisplay = isESLive
    ? selectedVariation?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;
  const activeSavingsPct = isESLive
    ? selectedVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const activeInStock = isESLive
    ? selectedVariation
      ? selectedVariation.in_stock && !selectedVariation.is_out_of_stock
      : Boolean(liveItem?.in_stock && !liveItem?.is_out_of_stock)
    : false;
  const activeOutOfStock = isESLive
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const activeLiveUrl = isESLive
    ? selectedVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;
  const activeAsinES = selectedVariation?.asin || liveItem?.asin || product.asinES;
  const fetchedAtFormatted =
    isESLive && activePriceDisplay ? formatAmazonFetchedAt(liveItem?.fetched_at) : null;

  // Automatic in-stock alternatives if item is out of stock in ES
  const inStockAlternatives = useMemo(() => {
    const merged = [...alternatives, ...extraAlternatives];
    const seen = new Set<string>();
    const currentAsin = (activeAsinES || "").toUpperCase();
    return merged
      .filter((alt) => {
        if (!alt.asin || alt.asin.toUpperCase() === currentAsin) return false;
        if (!alt.in_stock || alt.is_out_of_stock) return false;
        if (seen.has(alt.asin)) return false;
        seen.add(alt.asin);
        return true;
      })
      .slice(0, 2);
  }, [alternatives, extraAlternatives, activeAsinES]);

  useEffect(() => {
    if (!activeOutOfStock || region !== "ES" || inStockAlternatives.length > 0) return;
    let active = true;
    fetchAmazonSearch(product.queryES || product.name, 4).then((results) => {
      if (!active || results.length === 0) return;
      setExtraAlternatives(results);
    });
    return () => {
      active = false;
    };
  }, [activeOutOfStock, region, inStockAlternatives.length, product.queryES, product.name]);

  const showStrikethrough =
    Boolean(activeListPriceDisplay) && activeListPriceDisplay !== activePriceDisplay;

  return (
    <article className="cvn-card rounded-3xl border border-[#e6d3c2] bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* White-framed HD Product Photo (only when ES live image arrives) */}
        {activeImageUrl && !imgFailed ? (
          <a
            href={
              activeLiveUrl
                ? applyAmazonPartnerTag(activeLiveUrl, "ES", "#")
                : undefined
            }
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="mx-auto flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#e6d3c2] bg-white p-3 shadow-xs transition-transform hover:scale-[1.02] sm:mx-0 sm:h-40 sm:w-40"
          >
            <img
              src={activeImageUrl}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        ) : liveLoading && region === "ES" ? (
          <div className="mx-auto flex h-36 w-36 shrink-0 animate-pulse items-center justify-center rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] sm:mx-0 sm:h-40 sm:w-40">
            <span className="font-mono text-[10px] font-bold uppercase text-[#9a7b6e]">
              Cargando...
            </span>
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#231917] font-mono text-xs font-extrabold text-[#e5a98c]">
                    #{index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#e5a98c]/55 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#231917]">
                    {product.badge}
                  </span>
                )}
                {isESLive && activeInStock && activePriceDisplay && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 font-display text-xl font-black tracking-tight text-[#231917]">
                {product.name}
              </h3>
              <p className="mt-1 text-xs font-semibold text-[#1d7872]">
                Ideal para: <span className="text-[#231917]">{product.bestFor}</span>
              </p>

              {/* Strict Hybrid Mode Price Row: ONLY in ES when live === true AND price_display exists */}
              {isESLive && activePriceDisplay && (
                <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-2xl font-black text-[#231917]">
                    {activePriceDisplay}
                  </span>
                  {showStrikethrough && (
                    <span className="font-mono text-xs text-[#7a5d52] line-through">
                      {activeListPriceDisplay}
                    </span>
                  )}
                  {activeSavingsPct && activeSavingsPct > 0 ? (
                    <span className="inline-flex rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-extrabold text-white">
                      -{activeSavingsPct}%
                    </span>
                  ) : null}
                </div>
              )}
            </div>

            <AmazonButton
              queryES={product.queryES}
              queryUS={product.queryUS}
              asinES={activeAsinES}
              asinUS={product.asinUS}
              liveUrl={activeLiveUrl}
              regionOverride={region}
              label={
                region === "ES"
                  ? activePriceDisplay
                    ? "Ver oferta en Amazon.es"
                    : "Ver precio en Amazon.es"
                  : "Ver en Amazon USA/Latam"
              }
            />
          </div>
        </div>
      </div>

      {/* Out of stock Amber Alert + Automatic In-Stock Alternatives */}
      {isESLive && activeOutOfStock && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-amber-500 px-2.5 py-0.5 font-mono text-[10px] font-black uppercase text-white">
              Temporalmente sin stock
            </span>
            <span className="text-xs font-semibold text-amber-950">
              Este modelo está agotado ahora en Amazon España.
            </span>
          </div>

          {inStockAlternatives.length > 0 && (
            <div className="mt-3">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                Alternativas en stock disponibles ahora:
              </p>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {inStockAlternatives.map((alt) => (
                  <a
                    key={alt.asin}
                    href={applyAmazonPartnerTag(
                      alt.detail_page_url,
                      "ES",
                      `https://www.amazon.es/dp/${alt.asin}?tag=charlielingan-21`
                    )}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-2.5 transition-colors hover:border-[#231917]"
                  >
                    {(alt.image_medium_url || alt.image_large_url) && (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#f0e2d5] bg-white p-1">
                        <img
                          src={alt.image_medium_url || alt.image_large_url!}
                          alt={alt.title || "Alternativa en stock"}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-bold leading-snug text-[#231917]">
                        {alt.title || product.name}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        {alt.price_display && (
                          <span className="font-mono text-xs font-black text-[#231917]">
                            {alt.price_display}
                          </span>
                        )}
                        <span className="font-mono text-[10px] font-bold text-emerald-700">
                          ✓ En stock
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive GetVariations Selector (when > 1 variation in ES) */}
      {region === "ES" && variations.length > 1 && (
        <div className="mt-4 rounded-2xl border border-[#e6d3c2] bg-[#faf4ee]/80 p-3.5">
          <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#5c4239]">
            Opciones disponibles en Amazon.es
            {dimensions.length > 0 ? ` (${dimensions.join(" / ")})` : ""}:
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {variations.slice(0, 8).map((v) => {
              const isSelected = (selectedVariation?.asin || resolvedAsin) === v.asin;
              return (
                <button
                  key={v.asin}
                  type="button"
                  onClick={() => setSelectedVarAsin(v.asin)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#231917] bg-[#231917] text-[#faf4ee]"
                      : v.is_out_of_stock
                        ? "border-[#e6d3c2] bg-white/60 text-[#8a6d62] line-through"
                        : "border-[#e6d3c2] bg-white text-[#231917] hover:border-[#c45535]"
                  }`}
                >
                  <span className="max-w-[180px] truncate">{v.label}</span>
                  {v.price_display && !v.is_out_of_stock && (
                    <span
                      className={`font-mono text-[10px] ${
                        isSelected ? "text-[#e5a98c]" : "text-[#1d7872]"
                      }`}
                    >
                      {v.price_display}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(product.materialOrTech || product.rollSizeOrFormat || product.durabilityOrPower) && (
        <div className="mt-4 grid gap-2 rounded-2xl bg-[#faf4ee] p-3.5 sm:grid-cols-3">
          {product.materialOrTech && (
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7a5d52]">
                Material / Tecnología
              </span>
              <span className="text-xs font-bold text-[#231917]">{product.materialOrTech}</span>
            </div>
          )}
          {product.rollSizeOrFormat && (
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7a5d52]">
                Formato / Ancho
              </span>
              <span className="text-xs font-bold text-[#231917]">{product.rollSizeOrFormat}</span>
            </div>
          )}
          {product.durabilityOrPower && (
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7a5d52]">
                Rendimiento / Durabilidad
              </span>
              <span className="text-xs font-bold text-[#231917]">{product.durabilityOrPower}</span>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-sm leading-relaxed text-[#3d2a24]">{product.analysis}</p>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#e6d3c2] bg-[#faf4ee] px-3 py-1 font-mono text-[11px] font-semibold text-[#5c4239]"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/70 p-3.5">
          <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
            ✓ Puntos Fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-emerald-950">
            {product.pros.map((pro) => (
              <li key={pro} className="flex gap-2">
                <span className="font-bold text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-900/10 bg-amber-50/70 p-3.5">
          <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            ✕ A Tener en Cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-amber-950">
            {product.cons.map((con) => (
              <li key={con} className="flex gap-2">
                <span className="font-bold text-amber-700">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e2d5] pt-4">
        <span className="text-[11px] text-[#7a5d52]">
          {fetchedAtFormatted
            ? `Precio y disponibilidad en Amazon.es actualizados el ${fetchedAtFormatted} (sujetos a cambios).`
            : "Enlace de afiliado Amazon con detección automática España / USA-Latam"}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeAsinES}
          asinUS={product.asinUS}
          liveUrl={activeLiveUrl}
          regionOverride={region}
          compact
        />
      </div>
    </article>
  );
}
