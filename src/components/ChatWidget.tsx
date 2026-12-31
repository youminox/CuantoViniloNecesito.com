"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";

interface ChatRecommendedProduct {
  id?: string;
  asin?: string | null;
  name: string;
  badge?: string | null;
  summary?: string | null;
  url: string;
  image_url?: string | null;
  country?: string | null;
  live?: boolean;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asistente técnico de CuantoViniloNecesito.com. Dime qué vas a personalizar (camisetas, coche, muebles de cocina, ventanas, paredes, tazas o stickers) y tus medidas o plotter (Cricut, Silhouette, Vevor) y te ayudo a calcular los metros exactos y elegir el material.";

const INITIAL_SUGGESTIONS = [
  "¿Cuántos metros de vinilo necesito para 50 camisetas?",
  "¿Cuánto vinilo lleva forrar un coche compacto en bobina de 152 cm?",
  "¿Cricut Maker 4 o Silhouette Cameo 5 para emprender?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("cvn-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    try {
      let vid = localStorage.getItem("cvn_visitor_id");
      if (!vid) {
        vid = `cvn-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("cvn_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    const onRegionChange = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    window.addEventListener("cvn-region-change", onRegionChange);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener("cvn-region-change", onRegionChange);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackChatProductClick(product: ChatRecommendedProduct) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: product.asin || product.id || "chat-product",
          article_title: product.name,
          category: "chat_recommended_product",
          target_url: product.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const currentRegion = detectUserAmazonRegion();
    setRegion(currentRegion);

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts: ChatRecommendedProduct[] = Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestra Calculadora de Metros de Vinilo arriba.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, usa la Calculadora Interactiva de Metros, Nesting y Wrapping en la portada.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="flex h-[540px] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#231917]/15 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#231917] px-4 py-3 text-[#faf4ee]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e5a98c] font-mono text-xs font-black text-[#231917]">
                ✂️
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">
                  Asesor CuantoViniloNecesito
                </p>
                <p className="font-mono text-[10px] text-[#e5a98c]">
                  En línea · Metraje, Plotters &amp; Wrapping ({region})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-lg px-2 py-1 text-xs text-[#e5a98c] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#faf4ee] p-3.5 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#231917] text-[#faf4ee]"
                        : "border border-[#e6d3c2] bg-white text-[#231917] shadow-xs"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>

                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="font-mono text-[9px] font-extrabold uppercase tracking-wider text-[#7a5d52]">
                        Materiales recomendados en Amazon ({region === "ES" ? "España" : "USA/Latam"})
                      </p>
                      {m.recommended_products.map((prod, pIdx) => {
                        const imgKey = `${idx}-${pIdx}-${prod.asin || prod.name}`;
                        const showESLivePrice =
                          region === "ES" &&
                          prod.country === "ES" &&
                          prod.live === true &&
                          Boolean(prod.price_display);
                        const showStrikethrough =
                          showESLivePrice &&
                          Boolean(prod.list_price_display) &&
                          prod.list_price_display !== prod.price_display;
                        const fetchedLabel = showESLivePrice
                          ? formatAmazonFetchedAt(prod.fetched_at)
                          : null;

                        return (
                          <div
                            key={imgKey}
                            className="rounded-2xl border border-[#e6d3c2] bg-white p-2.5 shadow-xs"
                          >
                            <div className="flex items-start gap-2.5">
                              {prod.image_url && !failedImages[imgKey] && (
                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackChatProductClick(prod)}
                                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#f0e2d5] bg-white p-1"
                                >
                                  <img
                                    src={prod.image_url}
                                    alt={prod.name}
                                    loading="lazy"
                                    onError={() =>
                                      setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                                    }
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </a>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#e5a98c]/55 px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#231917]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {showESLivePrice && prod.in_stock && !prod.is_out_of_stock && (
                                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-emerald-800">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {region === "ES" && prod.live && prod.is_out_of_stock && (
                                    <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-amber-900">
                                      Sin stock
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 font-display text-xs font-black leading-snug text-[#231917]">
                                  {prod.name}
                                </p>

                                {showESLivePrice && (
                                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                                    <span className="font-display text-sm font-black text-[#231917]">
                                      {prod.price_display}
                                    </span>
                                    {showStrikethrough && (
                                      <span className="font-mono text-[10px] text-[#7a5d52] line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                    {prod.savings_percentage && prod.savings_percentage > 0 ? (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    ) : null}
                                  </div>
                                )}

                                <div className="mt-2 flex items-center justify-between gap-2">
                                  <a
                                    href={prod.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    onClick={() => trackChatProductClick(prod)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#231917] px-3 py-1 text-[10px] font-extrabold text-[#faf4ee] hover:bg-[#3a2824]"
                                  >
                                    <span>
                                      {showESLivePrice
                                        ? "Ver en Amazon.es"
                                        : region === "ES"
                                          ? "Ver precio en Amazon.es"
                                          : "Ver en Amazon USA/Latam"}
                                    </span>
                                    <span>→</span>
                                  </a>
                                  {fetchedLabel && (
                                    <span className="font-mono text-[8px] text-[#8a6d62]">
                                      {fetchedLabel}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#e6d3c2] bg-white px-3.5 py-2 text-[#7a5d52]">
                  Calculando metraje y buscando materiales...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#e6d3c2] bg-white px-3 py-2">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#e6d3c2] bg-[#faf4ee] px-2.5 py-1 text-[10px] font-bold text-[#3a2824] hover:border-[#c45535] hover:text-[#231917] cursor-pointer text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#e6d3c2] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: 40 camisetas logo 25x20 cm..."
              className="flex-1 rounded-full border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2 text-xs text-[#231917] placeholder:text-[#7a5d52] focus:border-[#231917] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#231917] px-3.5 py-2 text-xs font-extrabold text-[#faf4ee] hover:bg-[#3a2824] disabled:opacity-45 cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir asesor técnico de vinilo"
          className="flex items-center gap-2 rounded-full bg-[#231917] px-4 py-3 text-xs font-extrabold text-[#faf4ee] shadow-xl hover:bg-[#3a2824] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e5a98c] text-[#231917]">
            💬
          </span>
          <span>Asesor de Vinilo</span>
        </button>
      )}
    </div>
  );
}
