"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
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
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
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
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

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
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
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
        <div className="flex h-[510px] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#231917]/15 bg-white shadow-2xl">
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
                  En línea · Metraje, Plotters &amp; Wrapping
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
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-[#231917] text-[#faf4ee]"
                      : "border border-[#e6d3c2] bg-white text-[#231917] shadow-xs"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#e6d3c2] bg-white px-3.5 py-2 text-[#7a5d52]">
                  Calculando metraje y materiales...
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
