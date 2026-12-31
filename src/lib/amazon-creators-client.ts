import { AMAZON_TAG_ES, AMAZON_TAG_US, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_ASINS_PER_REQ = 10;
const MAX_QUERIES_PER_REQ = 6;
const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000;

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonVariationItem {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: AmazonStoreRegion;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonVariationItem[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResult>>();
const inflightBundles = new Map<string, Promise<AmazonBundleResult>>();

const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const inflightSearches = new Map<string, Promise<AmazonLiveProduct[]>>();

const variationsCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariationItem[] }>
>();
const inflightVariations = new Map<
  string,
  Promise<{ dimensions: string[]; variations: AmazonVariationItem[] }>
>();

function normalizeAsin(raw?: string | null): string | null {
  if (!raw) return null;
  const clean = raw.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  if (arr.length === 0) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export function applyAmazonPartnerTag(
  rawUrl: string | null | undefined,
  region: AmazonStoreRegion,
  fallbackUrl: string
): string {
  const tag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  if (!rawUrl) return fallbackUrl;
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.set("tag", tag);
    return parsed.toString();
  } catch {
    return fallbackUrl;
  }
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return null;
  }
}

async function fetchSingleBundleChunk(params: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
}): Promise<AmazonBundleResult> {
  const payload: Record<string, unknown> = {
    action: "bundle",
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
  };
  if (params.asins.length > 0) payload.asins = params.asins;
  if (params.searchQueries.length > 0) payload.search_queries = params.searchQueries;
  if (params.variationAsin) payload.variation_asin = params.variationAsin;

  const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    return {
      ok: false,
      live: false,
      country: "ES",
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
      reason: `http_${res.status}`,
    };
  }
  const data = await res.json().catch(() => null);
  return {
    ok: Boolean(data?.ok),
    live: Boolean(data?.live),
    country: "ES",
    items: (data?.items && typeof data.items === "object" ? data.items : {}) as Record<
      string,
      AmazonLiveProduct
    >,
    searches: (data?.searches && typeof data.searches === "object"
      ? data.searches
      : {}) as Record<string, AmazonLiveProduct[]>,
    dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
    variations: Array.isArray(data?.variations) ? data.variations : [],
    reason: typeof data?.reason === "string" ? data.reason : undefined,
  };
}

/**
 * Deduplicated, memory-cached client for Amazon Creators API ES (bundle endpoint).
 * Automatically chunks up to 10 ASINs and up to 6 search_queries per request.
 */
export async function fetchAmazonBundle(params: {
  asins?: (string | undefined | null)[];
  searchQueries?: (string | undefined | null)[];
  variationAsin?: string | null;
}): Promise<AmazonBundleResult> {
  const cleanAsins = Array.from(
    new Set((params.asins || []).map(normalizeAsin).filter((x): x is string => Boolean(x)))
  ).sort();

  const cleanQueries = Array.from(
    new Set(
      (params.searchQueries || [])
        .map((q) => (q || "").trim())
        .filter((q) => q.length > 0)
    )
  ).sort();

  const cleanVariationAsin = normalizeAsin(params.variationAsin) || undefined;

  if (cleanAsins.length === 0 && cleanQueries.length === 0 && !cleanVariationAsin) {
    return {
      ok: true,
      live: false,
      country: "ES",
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const cacheKey = JSON.stringify({
    a: cleanAsins,
    q: cleanQueries,
    v: cleanVariationAsin || "",
  });

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const existing = inflightBundles.get(cacheKey);
  if (existing) return existing;

  const task = (async (): Promise<AmazonBundleResult> => {
    try {
      const asinChunks = chunkArray(cleanAsins, MAX_ASINS_PER_REQ);
      const queryChunks = chunkArray(cleanQueries, MAX_QUERIES_PER_REQ);
      const totalCalls = Math.max(asinChunks.length, queryChunks.length, cleanVariationAsin ? 1 : 0);

      const calls: Promise<AmazonBundleResult>[] = [];
      for (let i = 0; i < totalCalls; i++) {
        calls.push(
          fetchSingleBundleChunk({
            asins: asinChunks[i] || [],
            searchQueries: queryChunks[i] || [],
            variationAsin: i === 0 ? cleanVariationAsin : undefined,
          })
        );
      }

      const settled = await Promise.all(calls);
      const merged: AmazonBundleResult = {
        ok: settled.some((s) => s.ok),
        live: settled.some((s) => s.live),
        country: "ES",
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
      };

      for (const chunk of settled) {
        Object.assign(merged.items, chunk.items);
        Object.assign(merged.searches, chunk.searches);
        if (chunk.variations.length > 0 && merged.variations.length === 0) {
          merged.variations = chunk.variations;
          merged.dimensions = chunk.dimensions;
        }
        if (!merged.reason && chunk.reason) {
          merged.reason = chunk.reason;
        }
      }

      if (cleanVariationAsin && merged.variations.length > 0) {
        variationsCache.set(cleanVariationAsin, {
          value: { dimensions: merged.dimensions, variations: merged.variations },
          expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
        });
      }

      for (const [q, results] of Object.entries(merged.searches)) {
        searchCache.set(q.toLowerCase(), {
          value: results,
          expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
        });
      }

      bundleCache.set(cacheKey, {
        value: merged,
        expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
      });

      return merged;
    } catch {
      return {
        ok: false,
        live: false,
        country: "ES",
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
        reason: "network_error",
      };
    } finally {
      inflightBundles.delete(cacheKey);
    }
  })();

  inflightBundles.set(cacheKey, task);
  return task;
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3
): Promise<AmazonLiveProduct[]> {
  const clean = keywords.trim();
  if (!clean) return [];
  const key = `${clean.toLowerCase()}:${limit}`;

  const now = Date.now();
  const cached = searchCache.get(key) || searchCache.get(clean.toLowerCase());
  if (cached && cached.expiresAt > now) {
    return cached.value.slice(0, limit);
  }

  const inflight = inflightSearches.get(key);
  if (inflight) return inflight;

  const task = (async (): Promise<AmazonLiveProduct[]> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: clean,
          limit: Math.min(Math.max(limit, 1), 6),
        }),
      });
      if (!res.ok) return [];
      const data = await res.json().catch(() => null);
      const results: AmazonLiveProduct[] = Array.isArray(data?.results) ? data.results : [];
      searchCache.set(key, {
        value: results,
        expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
      });
      return results;
    } catch {
      return [];
    } finally {
      inflightSearches.delete(key);
    }
  })();

  inflightSearches.set(key, task);
  return task;
}

export async function fetchAmazonVariations(
  asin: string
): Promise<{ dimensions: string[]; variations: AmazonVariationItem[] }> {
  const clean = normalizeAsin(asin);
  if (!clean) return { dimensions: [], variations: [] };

  const now = Date.now();
  const cached = variationsCache.get(clean);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const inflight = inflightVariations.get(clean);
  if (inflight) return inflight;

  const task = (async () => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asin: clean,
        }),
      });
      if (!res.ok) return { dimensions: [], variations: [] };
      const data = await res.json().catch(() => null);
      const result = {
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };
      variationsCache.set(clean, {
        value: result,
        expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
      });
      return result;
    } catch {
      return { dimensions: [], variations: [] };
    } finally {
      inflightVariations.delete(clean);
    }
  })();

  inflightVariations.set(clean, task);
  return task;
}
