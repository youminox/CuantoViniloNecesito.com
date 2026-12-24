"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import { openVinylChat } from "@/lib/chat-constants";

export default function Header() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("cvn-region-change", onChange);
    return () => window.removeEventListener("cvn-region-change", onChange);
  }, []);

  const toggleRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    setUserAmazonRegion(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#231917]/10 bg-[#faf4ee]/92 backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#231917] text-xs font-black text-[#e5a98c] shadow-sm transition-transform group-hover:scale-105">
            ✂️
          </span>
          <span className="font-display text-lg sm:text-xl font-black tracking-tight text-[#231917] lowercase">
            cuantovinilonecesito<span className="text-[#c45535]">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          <Link
            href="/calculadora/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#231917] hover:bg-[#e5a98c]/45 transition-colors"
          >
            Calculadora de Metros
          </Link>
          <Link
            href="/categoria/plotters-de-corte/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#5c4239] hover:bg-[#e5a98c]/45 hover:text-[#231917] transition-colors"
          >
            Plotters
          </Link>
          <Link
            href="/categoria/prensas-termicas/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#5c4239] hover:bg-[#e5a98c]/45 hover:text-[#231917] transition-colors"
          >
            Prensas
          </Link>
          <Link
            href="/categoria/vinilo-textil-htv/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#5c4239] hover:bg-[#e5a98c]/45 hover:text-[#231917] transition-colors"
          >
            Textil HTV
          </Link>
          <Link
            href="/categoria/vinilo-coches-wrapping/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#5c4239] hover:bg-[#e5a98c]/45 hover:text-[#231917] transition-colors"
          >
            Wrapping
          </Link>
          <Link
            href="/guias/"
            className="rounded-full px-3.5 py-2 text-xs font-bold text-[#5c4239] hover:bg-[#e5a98c]/45 hover:text-[#231917] transition-colors"
          >
            Guías
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-full border border-[#231917]/15 bg-[#f6ebe0] p-0.5 text-[11px] font-bold"
            role="group"
            aria-label="Tienda Amazon preferida"
          >
            <button
              type="button"
              onClick={() => toggleRegion("ES")}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                region === "ES"
                  ? "bg-[#231917] text-[#faf4ee]"
                  : "text-[#5c4239] hover:text-[#231917]"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => toggleRegion("US")}
              className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                region === "US"
                  ? "bg-[#231917] text-[#faf4ee]"
                  : "text-[#5c4239] hover:text-[#231917]"
              }`}
            >
              US/Latam
            </button>
          </div>

          <button
            type="button"
            onClick={() => openVinylChat()}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#231917] px-4 py-2 text-xs font-extrabold text-[#faf4ee] hover:bg-[#3a2824] transition-colors cursor-pointer"
          >
            <span>💬</span>
            <span>Asesor</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#231917]/15 bg-white text-sm font-bold text-[#231917] lg:hidden cursor-pointer"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#231917]/10 bg-[#faf4ee] px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-2 text-sm font-bold text-[#231917]">
            <Link href="/calculadora/" onClick={() => setMenuOpen(false)} className="rounded-xl bg-[#e5a98c]/50 px-3.5 py-2.5">
              📐 Calculadora de Metros de Vinilo
            </Link>
            <Link href="/categoria/plotters-de-corte/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              ✂️ Plotters y Máquinas de Corte
            </Link>
            <Link href="/categoria/prensas-termicas/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🔥 Prensas Térmicas y Planchas
            </Link>
            <Link href="/categoria/vinilo-textil-htv/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              👕 Vinilo Textil Termoadhesivo (HTV)
            </Link>
            <Link href="/categoria/vinilo-adhesivo-rotulacion/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🏷️ Vinilo Adhesivo y Stickers
            </Link>
            <Link href="/categoria/vinilo-coches-wrapping/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🚗 Vinilo para Coches y Car Wrapping
            </Link>
            <Link href="/categoria/vinilo-muebles-paredes-cristales/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🏡 Muebles, Paredes y Ventanas
            </Link>
            <Link href="/categoria/herramientas-cuchillas-accesorios/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              🛠️ Herramientas, Cuchillas y Tapetes
            </Link>
            <Link href="/guias/" onClick={() => setMenuOpen(false)} className="px-3.5 py-2">
              📚 Todas las Guías
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
