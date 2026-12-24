"use client";

import { useEffect, useRef, useState } from "react";

const BENEFIT_CARDS = [
  {
    side: "left",
    tilt: "juno-tilt-left",
    icon: "📏",
    title: "ANCHO ÚTIL REAL",
    doodle: "squiggle",
    text: "Un rollo de 30.5 cm (12\") no corta 30.5 cm: entre rodillos y tapete solo dispones de 29.2 cm útiles (20.3 cm en Joy Xtra o 58 cm en plotter de 24\"). Nuestra fórmula descuenta el margen real antes de calcular filas.",
  },
  {
    side: "right",
    tilt: "juno-tilt-right",
    icon: "🧩",
    title: "NESTING SIN MERMA",
    doodle: "zigzag",
    text: "Girar un diseño 90° en la bobina o ajustar la separación de corte a 6 mm puede pasar de 1 a 2 camisetas por fila y recortar hasta un 38% tu gasto mensual en vinilo textil HTV.",
  },
  {
    side: "left",
    tilt: "juno-tilt-left",
    icon: "🚗",
    title: "FUNDIDO VS CALANDRADO",
    doodle: "heart",
    text: "En coches, motos y muebles con curvas profundas exige vinilo fundido (cast) con canales Air-Release y post-heating a 95 °C; reserva el calandrado polimérico para superficies planas, tazas y rótulos.",
  },
  {
    side: "right",
    tilt: "juno-tilt-right",
    icon: "💶",
    title: "COSTO POR UNIDAD",
    doodle: "cross",
    text: "Conoce al céntimo cuánto material consume cada camiseta, taza, pegatina o puerta de cocina incluyendo el porcentaje de desperdicio real para fijar precios rentables en tu emprendimiento.",
  },
];

function Doodle({ type }: { type: string }) {
  if (type === "squiggle") {
    return (
      <svg width="42" height="12" viewBox="0 0 42 12" fill="none" aria-hidden="true">
        <path d="M2 7C8 2 14 10 20 6C26 2 32 10 40 5" stroke="#231917" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "zigzag") {
    return (
      <svg width="40" height="12" viewBox="0 0 40 12" fill="none" aria-hidden="true">
        <path d="M2 10L9 2L16 10L23 2L30 10L38 2" stroke="#231917" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "heart") {
    return (
      <svg width="24" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
        <path d="M12 17.5C12 17.5 3 12 3 6.5C3 3.8 5.2 2 7.6 2C9.4 2 11 3 12 4.6C13 3 14.6 2 16.4 2C18.8 2 21 3.8 21 6.5C21 12 12 17.5 12 17.5Z" stroke="#231917" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 4L16 16M16 4L4 16" stroke="#231917" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function StickyVinylScrollSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [tiltDeg, setTiltDeg] = useState(-8);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      setTiltDeg(Math.sin(progress * Math.PI * 2) * 11);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      id="por-que-importa"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#faf4ee] py-16 sm:py-24"
    >
      {/* Flowing Pure White Wave Path behind the sticky vinyl roll (Juno signature) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M-40 120 C 320 40, 480 340, 740 380 C 1020 420, 1180 180, 1480 260"
          stroke="#FFFFFF"
          strokeWidth="72"
          strokeLinecap="round"
          fill="none"
          opacity="0.88"
        />
        <path
          d="M-60 660 C 280 560, 560 820, 860 720 C 1140 620, 1280 780, 1500 710"
          stroke="#FFFFFF"
          strokeWidth="62"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      </svg>

      <div className="wrap relative z-10">
        <div className="text-center mb-10">
          <span className="font-script-note text-2xl font-bold text-[#c45535]">
            precisión de taller en cada corte
          </span>
          <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
            4 Claves para Comprar el Vinilo Justo
          </h2>
        </div>

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Alternating Cards */}
          <div className="space-y-8 lg:col-span-4 lg:space-y-24 lg:pt-4">
            {[BENEFIT_CARDS[0], BENEFIT_CARDS[2]].map((card) => (
              <div
                key={card.title}
                className={`${card.tilt} rounded-[2rem] bg-[#e5a98c] p-6 sm:p-7 shadow-[0_18px_40px_-20px_rgba(35,25,23,0.28)]`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-xs">
                  {card.icon}
                </div>
                <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {card.title}
                </h3>
                <div className="mt-2">
                  <Doodle type={card.doodle} />
                </div>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#231917]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>

          {/* Center Sticky Animated Vinyl Roll */}
          <div className="hidden lg:col-span-4 lg:flex lg:justify-center">
            <div className="sticky top-28 flex flex-col items-center">
              <div
                className="transition-transform duration-150 ease-out"
                style={{ transform: `rotate(${tiltDeg.toFixed(2)}deg)` }}
              >
                <svg
                  width="195"
                  height="310"
                  viewBox="0 0 195 310"
                  fill="none"
                  aria-hidden="true"
                  className="drop-shadow-[0_28px_32px_rgba(35,25,23,0.22)]"
                >
                  <defs>
                    <linearGradient id="stickyTeal" x1="38" y1="30" x2="156" y2="30" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#114F4B" />
                      <stop offset="35%" stopColor="#1D7872" />
                      <stop offset="60%" stopColor="#58B7AF" />
                      <stop offset="100%" stopColor="#0E3D3A" />
                    </linearGradient>
                    <linearGradient id="stickyCoral" x1="38" y1="120" x2="156" y2="120" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#8F341D" />
                      <stop offset="45%" stopColor="#C45535" />
                      <stop offset="100%" stopColor="#7C2B17" />
                    </linearGradient>
                  </defs>
                  <path d="M40 44 C40 28 154 28 154 44 V134 H40 V44 Z" fill="url(#stickyTeal)" />
                  <path d="M40 134 H154 V272 C154 288 40 288 40 272 V134 Z" fill="url(#stickyCoral)" />
                  <ellipse cx="97" cy="44" rx="57" ry="18" fill="#71C7BF" stroke="#FFFFFF" strokeWidth="2.5" />
                  <ellipse cx="97" cy="44" rx="28" ry="9" fill="#231917" />
                  <rect x="40" y="130" width="114" height="7" fill="#FAF4EE" />
                  <text x="97" y="96" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="14" fontWeight="900">
                    ROLLO PRO
                  </text>
                  <text x="97" y="190" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="19" fontWeight="900">
                    cuantovinilo
                  </text>
                  <text x="97" y="216" textAnchor="middle" fill="#FAF4EE" fontFamily="monospace" fontSize="10" fontWeight="700">
                    METRAJE · 0% ERROR
                  </text>
                </svg>
              </div>
              <p className="mt-4 font-script-note text-2xl font-bold text-[#231917]">
                corte limpio, presupuesto real
              </p>
            </div>
          </div>

          {/* Right Alternating Cards */}
          <div className="space-y-8 lg:col-span-4 lg:space-y-24 lg:pt-20">
            {[BENEFIT_CARDS[1], BENEFIT_CARDS[3]].map((card) => (
              <div
                key={card.title}
                className={`${card.tilt} rounded-[2rem] bg-[#e5a98c] p-6 sm:p-7 shadow-[0_18px_40px_-20px_rgba(35,25,23,0.28)]`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-xs">
                  {card.icon}
                </div>
                <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {card.title}
                </h3>
                <div className="mt-2">
                  <Doodle type={card.doodle} />
                </div>
                <p className="mt-3 text-sm font-medium leading-relaxed text-[#231917]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
