"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  applyAmazonPartnerTag,
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonBundleResult,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseItem {
  id: string;
  badge: string;
  name: string;
  subtitle: string;
  spec: string;
  queryES: string;
  queryUS: string;
}

const FLAGSHIP_PRODUCTS: ShowcaseItem[] = [
  {
    id: "vinilo-oracal-651",
    badge: "Top Rotulación",
    name: "Oracal 651 Vinilo Adhesivo Permanente",
    subtitle: "Rotulación exterior, tazas, termos y stickers duraderos",
    spec: "70 micras · Hasta 6 años exterior",
    queryES: "Oracal 651 vinilo adhesivo permanente",
    queryUS: "Oracal 651 permanent adhesive vinyl roll",
  },
  {
    id: "vinilo-3m-2080",
    badge: "Car Wrapping Pro",
    name: "Vinilo Automotriz 3M Serie 2080 / d-c-fix",
    subtitle: "Wrapping sin burbujas con canales Air-Release para coche y moto",
    spec: "Fundido Cast · Bobina 152 cm",
    queryES: "3M 2080 vinilo coche negro mate",
    queryUS: "3M 2080 vinyl wrap film matte black",
  },
  {
    id: "kit-espatula-cuter",
    badge: "Imprescindible",
    name: "Kit Espátula Fieltro + Cúter 30° + Pistola de Calor",
    subtitle: "Aplicación limpia sin rayas en carrocería, muebles y cristales",
    spec: "Fieltro anti-arañazos · Precisión 30°",
    queryES: "kit herramientas vinilo espatula fieltro cuter",
    queryUS: "vinyl wrap tool kit felt squeegee 30 degree knife",
  },
  {
    id: "plotter-cricut-silhouette",
    badge: "Plotter Estrella",
    name: "Cricut Maker 3 / Silhouette Cameo",
    subtitle: "Corte de precisión para vinilo textil HTV, adhesivo y stickers",
    spec: "Corte Smart sin tapete · Uso taller",
    queryES: "Cricut Maker 3 plotter corte",
    queryUS: "Cricut Maker 3 vinyl cutting machine",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("cvn-region-change", onChange);
    return () => window.removeEventListener("cvn-region-change", onChange);
  }, []);

  useEffect(() => {
    if (region !== "ES") {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchAmazonBundle({
      searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
    })
      .then((res) => {
        if (active) setBundle(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [region]);

  const enriched = useMemo(() => {
    return FLAGSHIP_PRODUCTS.map((item) => {
      const matches: AmazonLiveProduct[] =
        region === "ES" && bundle ? bundle.searches[item.queryES] || [] : [];
      const liveItem =
        matches.find((m) => m.in_stock && !m.is_out_of_stock) || matches[0] || null;
      const alternative =
        liveItem?.is_out_of_stock
          ? matches.find((m) => m.asin !== liveItem.asin && m.in_stock && !m.is_out_of_stock) ||
            null
          : null;
      return { item, liveItem, alternative };
    });
  }, [region, bundle]);

  const fetchedAtFormatted = useMemo(() => {
    if (region !== "ES") return null;
    const dates = enriched
      .filter((e) => e.liveItem?.price_display && e.liveItem?.fetched_at)
      .map((e) => e.liveItem!.fetched_at);
    if (dates.length === 0) return null;
    dates.sort();
    return formatAmazonFetchedAt(dates[dates.length - 1]);
  }, [enriched, region]);

  const hasLivePrices =
    region === "ES" && enriched.some((e) => Boolean(e.liveItem?.price_display));

  return (
    <section
      id="vitrina-amazon"
      className="scroll-mt-20 border-y border-[#e6d3c2] bg-[#faf4ee] py-14 sm:py-20"
    >
      <div className="wrap">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="font-script-note text-2xl font-bold text-[#c45535]">
              equipamiento esencial verificado
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-4xl">
              Imprescindibles de Taller y Wrapping en Amazon
            </h2>
            <p className="mt-2 text-sm text-[#5c4239]">
              Selección directa de vinilos profesionales, kits de aplicación con espátula de fieltro, calor y plotters recomendados para tus cálculos de metraje.
            </p>
          </div>
          {hasLivePrices && (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Precios en vivo Amazon.es
            </span>
          )}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {enriched.map(({ item, liveItem, alternative }) => {
            const imgUrl =
              region === "ES" && !failedImgs[item.id]
                ? liveItem?.image_large_url || liveItem?.image_medium_url || null
                : null;
            const isESLive = region === "ES" && Boolean(liveItem);
            const priceDisplay = isESLive ? liveItem?.price_display || null : null;
            const listPriceDisplay =
              isESLive &&
              liveItem?.list_price_display &&
              liveItem.list_price_display !== priceDisplay
                ? liveItem.list_price_display
                : null;
            const savingsPct = isESLive ? liveItem?.savings_percentage || null : null;
            const inStock = isESLive && Boolean(liveItem?.in_stock && !liveItem?.is_out_of_stock);
            const outOfStock = isESLive && Boolean(liveItem?.is_out_of_stock);

            const fallbackUrl = buildAmazonUrl(
              { queryES: item.queryES, queryUS: item.queryUS },
              region
            );
            const liveUrl =
              isESLive && liveItem?.detail_page_url
                ? applyAmazonPartnerTag(liveItem.detail_page_url, "ES", fallbackUrl)
                : null;

            return (
              <article
                key={item.id}
                className="cvn-card flex flex-col justify-between rounded-3xl border border-[#e6d3c2] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#e5a98c]/55 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#231917]">
                      {item.badge}
                    </span>
                    {isESLive && inStock && priceDisplay && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                  </div>

                  {/* White-framed HD Photo */}
                  <div className="mt-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#f0e2d5] bg-white p-3">
                    {imgUrl ? (
                      <a
                        href={liveUrl || fallbackUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex h-full w-full items-center justify-center"
                      >
                        <img
                          src={imgUrl}
                          alt={liveItem?.title || item.name}
                          loading="lazy"
                          onError={() =>
                            setFailedImgs((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                        />
                      </a>
                    ) : loading && region === "ES" ? (
                      <div className="h-full w-full animate-pulse rounded-xl bg-[#faf4ee]" />
                    ) : (
                      <div className="text-center px-3">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#faf4ee] text-xl">
                          ✂️
                        </span>
                        <p className="mt-2 font-mono text-[10px] font-bold uppercase text-[#7a5d52]">
                          {item.spec}
                        </p>
                      </div>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-base font-black leading-snug text-[#231917]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5c4239]">
                    {item.subtitle}
                  </p>
                  <p className="mt-2 font-mono text-[10px] font-bold text-[#1d7872]">
                    {item.spec}
                  </p>

                  {/* Strict Hybrid Mode Price Block */}
                  {priceDisplay && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-xl font-black text-[#231917]">
                        {priceDisplay}
                      </span>
                      {listPriceDisplay && (
                        <span className="font-mono text-[11px] text-[#7a5d52] line-through">
                          {listPriceDisplay}
                        </span>
                      )}
                      {savingsPct && savingsPct > 0 ? (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-extrabold text-white">
                          -{savingsPct}%
                        </span>
                      ) : null}
                    </div>
                  )}

                  {outOfStock && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                      <p className="font-bold text-amber-900">Temporalmente sin stock</p>
                      {alternative && (
                        <a
                          href={applyAmazonPartnerTag(
                            alternative.detail_page_url,
                            "ES",
                            `https://www.amazon.es/dp/${alternative.asin}?tag=charlielingan-21`
                          )}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mt-1 block font-bold text-[#1d7872] underline"
                        >
                          Ver alternativa en stock →
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#f0e2d5]">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={liveItem?.asin}
                    liveUrl={liveUrl}
                    regionOverride={region}
                    label={
                      region === "ES"
                        ? priceDisplay
                          ? "Ver en Amazon.es"
                          : "Ver precio en Amazon.es"
                        : "Ver en Amazon USA/Latam"
                    }
                    compact
                    className="w-full"
                  />
                </div>
              </article>
            );
          })}
        </div>

        {fetchedAtFormatted && (
          <p className="mt-5 text-[11px] text-[#7a5d52]">
            * Precios y disponibilidad en Amazon.es actualizados el {fetchedAtFormatted} (sujetos a cambios). Enlaces de afiliado con detección automática ES / USA-Latam.
          </p>
        )}
      </div>
    </section>
  );
}
