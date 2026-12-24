"use client";

import Link from "next/link";
import { scrollToCalculator } from "@/lib/chat-constants";

export default function HeroVinylJunoStage({
  activeCount,
  imagesCount,
}: {
  activeCount: number;
  imagesCount: number;
}) {
  return (
    <section className="juno-hero pt-6 pb-10 sm:pt-10 sm:pb-14">
      <div className="wrap relative z-10">
        {/* Top oversized lowercase brand wordmark inspired by MotionSites Juno */}
        <div className="text-center">
          <p className="font-display text-3xl font-black tracking-[-0.05em] text-[#231917] lowercase sm:text-6xl">
            cuantovinilonecesito
          </p>
          <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#5c4239]">
            Calculadora de Metraje · Guías de Personalización &amp; Comparativas Amazon
          </p>
        </div>

        {/* 2-Column Juno Composition: White Ring + Tilted 3D Vinyl Roll & Squeegee + 3 Floating Badges | Stacked Two-Tone Display Headline + CTAs */}
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left Visual Centerpiece */}
          <div className="relative mx-auto flex w-full max-w-[440px] items-center justify-center py-6 lg:col-span-6">
            <div className="pointer-events-none absolute -top-2 left-2 z-20 sm:left-4">
              <p className="font-script-note text-xl font-bold leading-none text-[#231917] sm:text-2xl">
                Cálculo al centímetro.
                <br />
                Cero rollos de más.
              </p>
              <svg
                width="54"
                height="44"
                viewBox="0 0 54 44"
                fill="none"
                className="mt-1 ml-6 text-[#231917]"
                aria-hidden="true"
              >
                <path
                  d="M8 4C18 14 26 24 22 38M22 38L14 31M22 38L31 32"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Signature Pure White Circular Ring */}
            <div className="relative flex h-[310px] w-[310px] items-center justify-center sm:h-[380px] sm:w-[380px]">
              <svg
                viewBox="0 0 400 400"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="176"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="12"
                  className="juno-ring-stroke"
                />
              </svg>

              {/* Centerpiece Tilted 3D Vinyl Roll Unrolling Kiss-Cut Sheet + Felt Squeegee */}
              <div className="juno-roll-float relative z-10 flex items-center justify-center">
                <svg
                  width="255"
                  height="310"
                  viewBox="0 0 255 310"
                  fill="none"
                  role="img"
                  aria-label="Ilustración 3D de rollo de vinilo profesional turquesa y coral con lámina desplegada y espátula de fieltro"
                  className="drop-shadow-[0_24px_30px_rgba(35,25,23,0.28)]"
                >
                  <defs>
                    <linearGradient id="vinylTealBody" x1="55" y1="60" x2="170" y2="60" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#104E4A" />
                      <stop offset="30%" stopColor="#1D7872" />
                      <stop offset="56%" stopColor="#46A69E" />
                      <stop offset="84%" stopColor="#155D58" />
                      <stop offset="100%" stopColor="#0D3C39" />
                    </linearGradient>
                    <linearGradient id="vinylCoralSheet" x1="125" y1="120" x2="235" y2="265" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#E47B5B" />
                      <stop offset="55%" stopColor="#C45535" />
                      <stop offset="100%" stopColor="#9A3B21" />
                    </linearGradient>
                    <linearGradient id="coreCardboard" x1="78" y1="20" x2="146" y2="55" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#EAD7C5" />
                      <stop offset="50%" stopColor="#CFAF91" />
                      <stop offset="100%" stopColor="#9B7A5E" />
                    </linearGradient>
                  </defs>

                  {/* Unrolled Coral Vinyl Sheet with Grid Cutting Marks */}
                  <path
                    d="M148 92 C175 102 208 118 228 142 L205 268 C178 248 152 242 130 245 Z"
                    fill="url(#vinylCoralSheet)"
                    stroke="#FAF4EE"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M158 128 L215 154 M152 162 L209 188 M146 196 L203 222"
                    stroke="#FAF4EE"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    opacity="0.6"
                  />

                  {/* Main Cylindrical Teal Vinyl Roll */}
                  <path
                    d="M58 54 C58 38 164 38 164 54 V246 C164 264 58 264 58 246 Z"
                    fill="url(#vinylTealBody)"
                  />
                  {/* Specular Vertical Highlight */}
                  <rect x="78" y="64" width="14" height="178" rx="7" fill="#FFFFFF" opacity="0.16" />

                  {/* Top Elliptical Roll Rim & Cardboard Core */}
                  <ellipse cx="111" cy="54" rx="53" ry="19" fill="#5BB5AD" stroke="#FAF4EE" strokeWidth="2.5" />
                  <ellipse cx="111" cy="54" rx="34" ry="12" fill="url(#coreCardboard)" />
                  <ellipse cx="111" cy="54" rx="22" ry="7.5" fill="#231917" />

                  {/* Measurement Ruler Band on Roll */}
                  <rect x="58" y="132" width="106" height="44" fill="#231917" opacity="0.92" />
                  <text
                    x="111"
                    y="151"
                    textAnchor="middle"
                    fill="#E5A98C"
                    fontFamily="monospace"
                    fontSize="12"
                    fontWeight="800"
                    letterSpacing="1.2"
                  >
                    30.5 · 152 CM
                  </text>
                  <text
                    x="111"
                    y="168"
                    textAnchor="middle"
                    fill="#FAF4EE"
                    fontFamily="sans-serif"
                    fontSize="11"
                    fontWeight="900"
                    letterSpacing="1.6"
                  >
                    HTV · CAST · DIY
                  </text>

                  {/* Foreground Felt-Edge Wrapping Squeegee */}
                  <g transform="translate(122, 198) rotate(-14)">
                    <rect x="0" y="0" width="96" height="58" rx="10" fill="#EFC76B" stroke="#FFFFFF" strokeWidth="2.5" />
                    <rect x="0" y="42" width="96" height="16" rx="4" fill="#231917" />
                    <text
                      x="48"
                      y="27"
                      textAnchor="middle"
                      fill="#231917"
                      fontFamily="monospace"
                      fontSize="11"
                      fontWeight="900"
                    >
                      AIR-RELEASE
                    </text>
                  </g>
                </svg>
              </div>

              {/* 3 Floating Cream Circular Stat Badges overlapping the left arc of the white ring */}
              <div className="juno-badge-float-1 absolute -left-2 top-[22%] z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-white/80 bg-[#f6ebe0] text-center shadow-lg sm:-left-6 sm:h-24 sm:w-24">
                <span className="font-display text-base font-black leading-none text-[#231917] sm:text-lg">
                  30–152
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#5c4239]">
                  cm bobina
                </span>
              </div>

              <div className="juno-badge-float-2 absolute -left-4 top-[52%] z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-white/80 bg-[#f6ebe0] text-center shadow-lg sm:-left-8 sm:h-24 sm:w-24">
                <span className="font-display text-lg font-black leading-none text-[#231917] sm:text-xl">
                  7+
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#5c4239]">
                  superficies
                </span>
              </div>

              <div className="juno-badge-float-3 absolute left-6 bottom-[1%] z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-white/80 bg-[#f6ebe0] text-center shadow-lg sm:left-4 sm:h-24 sm:w-24">
                <span className="font-display text-lg font-black leading-none text-[#231917] sm:text-xl">
                  0%
                </span>
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#5c4239]">
                  merma extra
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Two-Tone Condensed Stacked Display Headline + Copy + Wavy Underline + Pill CTAs */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-5xl font-black uppercase leading-[0.93] tracking-[-0.03em] sm:text-7xl">
              <span className="block text-white drop-shadow-[0_2px_10px_rgba(35,25,23,0.08)]">
                EL METRAJE
              </span>
              <span className="block text-[#231917]">EXACTO DE</span>
              <span className="block text-[#231917]">TU VINILO</span>
            </h1>

            <p className="mt-5 max-w-lg text-base font-medium leading-relaxed text-[#3a2824] sm:text-lg">
              Calcula cuántos metros, rollos y euros de vinilo necesitas para camisetas, coches, muebles de cocina, ventanas, paredes, tazas y stickers. Compara plotters Cricut y Silhouette, prensas térmicas y vinilos reales en Amazon.
            </p>

            {/* Hand-drawn white wavy underline inspired by Juno */}
            <svg
              width="190"
              height="14"
              viewBox="0 0 190 14"
              fill="none"
              className="mt-4 text-white"
              aria-hidden="true"
            >
              <path
                d="M3 8C19 2 35 12 51 7C67 2 83 12 99 7C115 2 131 12 147 7C163 2 177 10 187 6"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToCalculator({ mode: "nesting" })}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#231917] px-6 py-3.5 text-xs sm:text-sm font-extrabold text-[#faf4ee] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#3a2824] cursor-pointer"
              >
                <span>📐 Calcular Camisetas y Lotes</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e5a98c] text-[10px] font-black text-[#231917]">
                  ↓
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToCalculator({ mode: "surfaces" })}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#231917] bg-white/80 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#231917] transition-all hover:bg-white cursor-pointer"
              >
                <span>🚗 Coches, Muebles y Paredes</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-bold text-[#3a2824]">
              <Link href="#analisis-visuales" className="underline decoration-[#231917]/40 underline-offset-4 hover:text-white">
                ★ {imagesCount} comparativas destacadas con análisis real
              </Link>
              <span className="opacity-45">•</span>
              <Link href="/guias/" className="underline decoration-[#231917]/40 underline-offset-4 hover:text-white">
                {activeCount} guías activas hoy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
