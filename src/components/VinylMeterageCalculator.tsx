"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  NESTING_PRESETS,
  ROLL_OPTIONS,
  SURFACE_PRESETS,
} from "@/lib/calculator-presets";

type CalcMode = "nesting" | "surfaces";

export default function VinylMeterageCalculator({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const [mode, setMode] = useState<CalcMode>("nesting");

  // Mode 1: Nesting / Batch Personalization
  const [nestingPresetId, setNestingPresetId] = useState(NESTING_PRESETS[0].id);
  const [designW, setDesignW] = useState(26);
  const [designH, setDesignH] = useState(22);
  const [quantity, setQuantity] = useState(25);
  const [rollId, setRollId] = useState(ROLL_OPTIONS[0].id);
  const [gapMm, setGapMm] = useState(8);
  const [wastePct, setWastePct] = useState(12);
  const [rollLengthM, setRollLengthM] = useState(3.0);
  const [rollPrice, setRollPrice] = useState(16.99);
  const [autoRotate, setAutoRotate] = useState(true);

  // Mode 2: Surfaces / Wrapping / Furniture / Windows / Walls
  const [surfacePresetId, setSurfacePresetId] = useState(SURFACE_PRESETS[0].id);
  const [pieces, setPieces] = useState(1);
  const [surfW, setSurfW] = useState(152);
  const [surfH, setSurfH] = useState(1650);
  const [bleedCm, setBleedCm] = useState(0);
  const [overlapCm, setOverlapCm] = useState(0);
  const [surfRollWidthCm, setSurfRollWidthCm] = useState(152);
  const [surfRollLengthM, setSurfRollLengthM] = useState(18);
  const [surfRollPrice, setSurfRollPrice] = useState(490);
  const [surfWastePct, setSurfWastePct] = useState(10);
  const [useVehicleOverride, setUseVehicleOverride] = useState(true);

  useEffect(() => {
    const onSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ mode?: CalcMode; preset?: string }>).detail;
      if (detail?.mode) setMode(detail.mode);
    };
    window.addEventListener("cvn-select-calculator", onSelect);
    return () => window.removeEventListener("cvn-select-calculator", onSelect);
  }, []);

  const currentNestingPreset =
    NESTING_PRESETS.find((p) => p.id === nestingPresetId) || NESTING_PRESETS[0];
  const currentRoll = ROLL_OPTIONS.find((r) => r.id === rollId) || ROLL_OPTIONS[0];
  const currentSurfacePreset =
    SURFACE_PRESETS.find((p) => p.id === surfacePresetId) || SURFACE_PRESETS[0];

  const applyNestingPreset = (id: string) => {
    setNestingPresetId(id);
    const p = NESTING_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setDesignW(p.widthCm);
    setDesignH(p.heightCm);
    setQuantity(p.defaultQty);
    setRollId(p.defaultRollId);
    setGapMm(p.gapMm);
    setWastePct(p.wastePct);
    const r = ROLL_OPTIONS.find((x) => x.id === p.defaultRollId);
    if (r) {
      setRollLengthM(r.defaultLengthM);
      setRollPrice(r.defaultPrice);
    }
  };

  const applyRollOption = (id: string) => {
    setRollId(id);
    const r = ROLL_OPTIONS.find((x) => x.id === id);
    if (r) {
      setRollLengthM(r.defaultLengthM);
      setRollPrice(r.defaultPrice);
    }
  };

  const applySurfacePreset = (id: string) => {
    setSurfacePresetId(id);
    const p = SURFACE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPieces(p.pieces);
    setSurfW(p.widthCm);
    setSurfH(p.heightCm);
    setBleedCm(p.bleedPerSideCm);
    setOverlapCm(p.overlapCm);
    setSurfRollWidthCm(p.defaultRollWidthCm);
    setSurfRollLengthM(p.defaultRollLengthM);
    setSurfRollPrice(p.defaultPricePerRoll);
    setSurfWastePct(p.wastePct);
    setUseVehicleOverride(Boolean(p.recommendedMetersOverride));
  };

  // Nesting Calculations
  const nestingResult = useMemo(() => {
    const gapCm = Math.max(0, gapMm) / 10;
    const usableW = currentRoll.usableWidthCm;
    const safeW = Math.max(1, designW);
    const safeH = Math.max(1, designH);
    const safeQty = Math.max(1, Math.round(quantity));

    const calcOrientation = (w: number, h: number) => {
      if (w > usableW) return null;
      const perRow = Math.max(1, Math.floor((usableW + gapCm) / (w + gapCm)));
      const rows = Math.ceil(safeQty / perRow);
      const netLengthCm = rows * h + Math.max(0, rows - 1) * gapCm;
      return { perRow, rows, netLengthCm, usedW: w, usedH: h };
    };

    const normal = calcOrientation(safeW, safeH);
    const rotated = autoRotate ? calcOrientation(safeH, safeW) : null;

    let best = normal;
    let isRotated = false;

    if (!normal && rotated) {
      best = rotated;
      isRotated = true;
    } else if (normal && rotated && rotated.netLengthCm < normal.netLengthCm) {
      best = rotated;
      isRotated = true;
    }

    if (!best) {
      return {
        fits: false,
        usableW,
        perRow: 0,
        rows: 0,
        isRotated: false,
        netMeters: 0,
        totalMeters: 0,
        rollsNeeded: 0,
        materialCost: 0,
        purchaseCost: 0,
        costPerUnit: 0,
        efficiencyPct: 0,
      };
    }

    const netMeters = best.netLengthCm / 100;
    const totalMeters = netMeters * (1 + Math.max(0, wastePct) / 100);
    const safeRollLen = Math.max(0.5, rollLengthM);
    const rollsNeeded = Math.ceil(totalMeters / safeRollLen);
    const pricePerMeter = rollPrice / safeRollLen;
    const materialCost = totalMeters * pricePerMeter;
    const purchaseCost = rollsNeeded * rollPrice;
    const costPerUnit = materialCost / safeQty;
    const totalDesignAreaCm2 = safeQty * safeW * safeH;
    const totalConsumedAreaCm2 = best.netLengthCm * currentRoll.nominalWidthCm;
    const efficiencyPct = Math.min(99, Math.round((totalDesignAreaCm2 / Math.max(1, totalConsumedAreaCm2)) * 100));

    return {
      fits: true,
      usableW,
      perRow: best.perRow,
      rows: best.rows,
      isRotated,
      netMeters,
      totalMeters,
      rollsNeeded,
      materialCost,
      purchaseCost,
      costPerUnit,
      efficiencyPct,
    };
  }, [designW, designH, quantity, currentRoll, gapMm, wastePct, rollLengthM, rollPrice, autoRotate]);

  // Surface / Wrapping Calculations
  const surfaceResult = useMemo(() => {
    const safePieces = Math.max(1, Math.round(pieces));
    const safeRollW = Math.max(30, surfRollWidthCm);
    const safeRollLen = Math.max(1, surfRollLengthM);
    const safeWaste = Math.max(0, surfWastePct);

    if (useVehicleOverride && currentSurfacePreset.recommendedMetersOverride) {
      const baseM = currentSurfacePreset.recommendedMetersOverride * safePieces;
      const totalMeters = baseM * (1 + safeWaste / 100);
      const rollsNeeded = Math.ceil(totalMeters / safeRollLen);
      const areaM2 = (totalMeters * safeRollW) / 100;
      const materialCost = (totalMeters / safeRollLen) * surfRollPrice;
      const purchaseCost = rollsNeeded * surfRollPrice;
      return {
        stripsPerPiece: 1,
        areaM2,
        netMeters: baseM,
        totalMeters,
        wasteMeters: totalMeters - baseM,
        rollsNeeded,
        materialCost,
        purchaseCost,
      };
    }

    const effW = Math.max(5, surfW) + Math.max(0, bleedCm) * 2;
    const effH = Math.max(5, surfH) + Math.max(0, bleedCm) * 2;
    const effectiveRollStrip = Math.max(10, safeRollW - Math.max(0, overlapCm));

    // Evaluate both strip orientations to minimize linear meters
    const stripsA = Math.ceil(effW / effectiveRollStrip);
    const metersPerPieceA = (stripsA * effH) / 100;

    const stripsB = Math.ceil(effH / effectiveRollStrip);
    const metersPerPieceB = (stripsB * effW) / 100;

    const useB = metersPerPieceB < metersPerPieceA;
    const stripsPerPiece = useB ? stripsB : stripsA;
    const netMeters = (useB ? metersPerPieceB : metersPerPieceA) * safePieces;
    const totalMeters = netMeters * (1 + safeWaste / 100);
    const areaM2 = (effW * effH * safePieces) / 10000;
    const rollsNeeded = Math.ceil(totalMeters / safeRollLen);
    const materialCost = (totalMeters / safeRollLen) * surfRollPrice;
    const purchaseCost = rollsNeeded * surfRollPrice;

    return {
      stripsPerPiece,
      areaM2,
      netMeters,
      totalMeters,
      wasteMeters: totalMeters - netMeters,
      rollsNeeded,
      materialCost,
      purchaseCost,
    };
  }, [
    pieces,
    surfW,
    surfH,
    bleedCm,
    overlapCm,
    surfRollWidthCm,
    surfRollLengthM,
    surfRollPrice,
    surfWastePct,
    useVehicleOverride,
    currentSurfacePreset,
  ]);

  return (
    <section id="calculadora-vinilo" className="scroll-mt-20 py-14 sm:py-20">
      <div className="wrap">
        <div className="mx-auto max-w-3xl text-center">
          <span className="font-script-note text-2xl font-bold text-[#c45535]">
            herramienta gratuita en tiempo real
          </span>
          <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
            Calculadora Exacta de Metros, Rollos y Costo de Vinilo
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#5c4239]">
            Elige si vas a cortar múltiples diseños en plotter (camisetas, tazas, stickers) o forrar superficies completas (coches, muebles de cocina, ventanas y paredes).
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex flex-wrap justify-center gap-2 rounded-full border border-[#e6d3c2] bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setMode("nesting")}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                mode === "nesting"
                  ? "bg-[#231917] text-[#faf4ee] shadow-sm"
                  : "text-[#5c4239] hover:text-[#231917]"
              }`}
            >
              👕 Camisetas, Tazas y Stickers (Nesting)
            </button>
            <button
              type="button"
              onClick={() => setMode("surfaces")}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                mode === "surfaces"
                  ? "bg-[#231917] text-[#faf4ee] shadow-sm"
                  : "text-[#5c4239] hover:text-[#231917]"
              }`}
            >
              🚗 Coches, Muebles, Ventanas y Paredes
            </button>
          </div>
        </div>

        {/* Calculator Body */}
        <div className="mt-8 rounded-[2.25rem] border border-[#e6d3c2] bg-white p-5 sm:p-8 shadow-lg">
          {mode === "nesting" ? (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Inputs */}
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <label className="block font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#7a5d52]">
                    1. Plantilla rápida de objeto a personalizar
                  </label>
                  <select
                    value={nestingPresetId}
                    onChange={(e) => applyNestingPreset(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] px-4 py-3 text-sm font-bold text-[#231917] focus:border-[#231917] focus:outline-none"
                  >
                    {NESTING_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.category}] {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#7a5d52]">
                    2. Plotter / Ancho de rollo (descuenta márgenes de rodillo)
                  </label>
                  <select
                    value={rollId}
                    onChange={(e) => applyRollOption(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] px-4 py-3 text-sm font-bold text-[#231917] focus:border-[#231917] focus:outline-none"
                  >
                    {ROLL_OPTIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-[11px] text-[#7a5d52]">{currentRoll.note}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Ancho diseño (cm)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={150}
                      step={0.5}
                      value={designW}
                      onChange={(e) => setDesignW(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2.5 text-sm font-extrabold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Alto diseño (cm)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      step={0.5}
                      value={designH}
                      onChange={(e) => setDesignH(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2.5 text-sm font-extrabold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Nº de diseños
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2.5 text-sm font-extrabold text-[#231917]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Separación (mm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={gapMm}
                      onChange={(e) => setGapMm(Number(e.target.value) || 0)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3 py-2 text-sm font-bold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Merma (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={wastePct}
                      onChange={(e) => setWastePct(Number(e.target.value) || 0)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3 py-2 text-sm font-bold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Largo rollo (m)
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      max={50}
                      step={0.5}
                      value={rollLengthM}
                      onChange={(e) => setRollLengthM(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3 py-2 text-sm font-bold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Precio rollo (€/$)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      step={0.5}
                      value={rollPrice}
                      onChange={(e) => setRollPrice(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3 py-2 text-sm font-bold text-[#231917]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs font-bold text-[#3a2824] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRotate}
                    onChange={(e) => setAutoRotate(e.target.checked)}
                    className="h-4 w-4 accent-[#c45535]"
                  />
                  Optimizar automáticamente rotación a 90° para ahorrar metros de bobina
                </label>

                <div className="rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] p-4 text-xs leading-relaxed text-[#5c4239]">
                  <strong className="text-[#1d7872]">Consejo de taller:</strong> {currentNestingPreset.tip}
                </div>
              </div>

              {/* Output Panel */}
              <div className="flex flex-col justify-between rounded-[1.75rem] bg-[#231917] p-6 text-[#faf4ee] lg:col-span-5">
                {nestingResult.fits ? (
                  <>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#e5a98c]">
                          Resultado de Nesting Real
                        </span>
                        <span className="rounded-full bg-[#1d7872] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          {nestingResult.efficiencyPct}% aprovechamiento
                        </span>
                      </div>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="font-display text-5xl font-black text-white">
                          {nestingResult.totalMeters.toFixed(2)} m
                        </span>
                        <span className="font-mono text-xs text-[#e5a98c]">
                          ({(nestingResult.totalMeters * 3.28084).toFixed(1)} pies)
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#e6d3c2]/85">
                        Neto: {nestingResult.netMeters.toFixed(2)} m + {wastePct}% merma ·{" "}
                        {nestingResult.perRow} diseños/fila × {nestingResult.rows} filas
                        {nestingResult.isRotated ? " (rotado 90° para ahorrar)" : ""}
                      </p>

                      {/* Mini Visual Roll Preview */}
                      <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-3">
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#e5a98c]">
                          <span>Ancho útil: {nestingResult.usableW} cm</span>
                          <span>{nestingResult.perRow} por fila</span>
                        </div>
                        <div className="mt-2 flex gap-1.5">
                          {Array.from({ length: Math.min(nestingResult.perRow, 8) }).map((_, i) => (
                            <div
                              key={i}
                              className="h-7 flex-1 rounded-md bg-[#e5a98c]/85 border border-white/40 flex items-center justify-center font-mono text-[9px] font-black text-[#231917]"
                            >
                              #{i + 1}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/8 p-3.5">
                          <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                            Rollos a comprar
                          </span>
                          <span className="mt-1 block font-display text-2xl font-black text-white">
                            {nestingResult.rollsNeeded}{" "}
                            <span className="text-xs font-semibold text-[#e6d3c2]">
                              × {rollLengthM} m
                            </span>
                          </span>
                        </div>
                        <div className="rounded-2xl bg-white/8 p-3.5">
                          <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                            Costo por unidad
                          </span>
                          <span className="mt-1 block font-display text-2xl font-black text-[#efc76b]">
                            {nestingResult.costPerUnit.toFixed(2)} €/$
                          </span>
                        </div>
                        <div className="rounded-2xl bg-white/8 p-3.5">
                          <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                            Material consumido
                          </span>
                          <span className="mt-1 block font-display text-lg font-black text-white">
                            {nestingResult.materialCost.toFixed(2)} €/$
                          </span>
                        </div>
                        <div className="rounded-2xl bg-white/8 p-3.5">
                          <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                            Inversión en rollos
                          </span>
                          <span className="mt-1 block font-display text-lg font-black text-white">
                            {nestingResult.purchaseCost.toFixed(2)} €/$
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 space-y-2.5 border-t border-white/15 pt-4">
                      <AmazonButton
                        queryES={currentNestingPreset.amazonQueryES}
                        queryUS={currentNestingPreset.amazonQueryUS}
                        label="Ver rollos recomendados en Amazon"
                        className="w-full !bg-[#e5a98c] !text-[#231917] hover:!bg-white"
                      />
                      {pubSet.has(currentNestingPreset.guideSlug) && (
                        <Link
                          href={`/${currentNestingPreset.guideSlug}/`}
                          className="block text-center text-xs font-bold text-[#e5a98c] underline underline-offset-4 hover:text-white"
                        >
                          Leer guía técnica paso a paso →
                        </Link>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center text-center py-6">
                    <span className="text-3xl">⚠️</span>
                    <h3 className="mt-3 font-display text-xl font-black text-white">
                      El diseño supera el ancho útil ({nestingResult.usableW} cm)
                    </h3>
                    <p className="mt-2 text-xs text-[#e6d3c2]/85">
                      Cambia a un rollo más ancho (38 cm, 50 cm o 61 cm), activa la rotación a 90° o divide el diseño en dos paños antes de cortar.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Mode 2: Surfaces / Car Wrapping / Furniture / Windows / Walls */
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <label className="block font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#7a5d52]">
                    1. Superficie o vehículo a forrar
                  </label>
                  <select
                    value={surfacePresetId}
                    onChange={(e) => applySurfacePreset(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] px-4 py-3 text-sm font-bold text-[#231917] focus:border-[#231917] focus:outline-none"
                  >
                    {SURFACE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {currentSurfacePreset.recommendedMetersOverride && (
                  <label className="flex items-center gap-2.5 rounded-2xl border border-[#1d7872]/25 bg-[#1d7872]/8 px-4 py-3 text-xs font-bold text-[#231917] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useVehicleOverride}
                      onChange={(e) => setUseVehicleOverride(e.target.checked)}
                      className="h-4 w-4 accent-[#1d7872]"
                    />
                    Usar metraje de taller verificado para carrocería completa ({currentSurfacePreset.recommendedMetersOverride} m netos en bobina de 152 cm)
                  </label>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Ancho pieza (cm)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={1000}
                      disabled={Boolean(useVehicleOverride && currentSurfacePreset.recommendedMetersOverride)}
                      value={surfW}
                      onChange={(e) => setSurfW(Number(e.target.value) || 10)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2.5 text-sm font-extrabold text-[#231917] disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Alto / Largo (cm)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={3000}
                      disabled={Boolean(useVehicleOverride && currentSurfacePreset.recommendedMetersOverride)}
                      value={surfH}
                      onChange={(e) => setSurfH(Number(e.target.value) || 10)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2.5 text-sm font-extrabold text-[#231917] disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                      Nº piezas / puertas
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={pieces}
                      onChange={(e) => setPieces(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-3.5 py-2.5 text-sm font-extrabold text-[#231917]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-5">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#5c4239]">
                      Ancho bobina
                    </label>
                    <select
                      value={surfRollWidthCm}
                      onChange={(e) => setSurfRollWidthCm(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-2.5 py-2 text-xs font-bold text-[#231917]"
                    >
                      {[45, 60, 67.5, 90, 122, 152].map((w) => (
                        <option key={w} value={w}>
                          {w} cm
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#5c4239]">
                      Remate (cm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      step={0.5}
                      value={bleedCm}
                      onChange={(e) => setBleedCm(Number(e.target.value) || 0)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-2.5 py-2 text-xs font-bold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#5c4239]">
                      Solape (cm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      step={0.5}
                      value={overlapCm}
                      onChange={(e) => setOverlapCm(Number(e.target.value) || 0)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-2.5 py-2 text-xs font-bold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#5c4239]">
                      Largo rollo (m)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      step={0.5}
                      value={surfRollLengthM}
                      onChange={(e) => setSurfRollLengthM(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-2.5 py-2 text-xs font-bold text-[#231917]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#5c4239]">
                      Precio (€/$)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={2000}
                      value={surfRollPrice}
                      onChange={(e) => setSurfRollPrice(Number(e.target.value) || 1)}
                      className="mt-1 w-full rounded-xl border border-[#e6d3c2] bg-[#faf4ee] px-2.5 py-2 text-xs font-bold text-[#231917]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#5c4239]">
                    Desperdicio / Merma de instalación: {surfWastePct}%
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={surfWastePct}
                    onChange={(e) => setSurfWastePct(Number(e.target.value))}
                    className="mt-1 w-full accent-[#c45535]"
                  />
                </div>

                <div className="rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] p-4 text-xs leading-relaxed text-[#5c4239]">
                  <strong className="text-[#1d7872]">Recomendación técnica:</strong> {currentSurfacePreset.tip}
                </div>
              </div>

              {/* Output Panel */}
              <div className="flex flex-col justify-between rounded-[1.75rem] bg-[#231917] p-6 text-[#faf4ee] lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#e5a98c]">
                      Metraje en Bobina de {surfRollWidthCm} cm
                    </span>
                    <span className="rounded-full bg-[#c45535] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      {surfaceResult.areaM2.toFixed(1)} m²
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-black text-white">
                      {surfaceResult.totalMeters.toFixed(2)} m
                    </span>
                    <span className="font-mono text-xs text-[#e5a98c]">
                      ({(surfaceResult.totalMeters * 3.28084).toFixed(1)} ft)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#e6d3c2]/85">
                    Neto: {surfaceResult.netMeters.toFixed(2)} m + {surfaceResult.wasteMeters.toFixed(2)} m de merma ({surfWastePct}%)
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/8 p-3.5">
                      <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                        Rollos a comprar
                      </span>
                      <span className="mt-1 block font-display text-2xl font-black text-white">
                        {surfaceResult.rollsNeeded}{" "}
                        <span className="text-xs font-semibold text-[#e6d3c2]">
                          × {surfRollLengthM} m
                        </span>
                      </span>
                    </div>
                    <div className="rounded-2xl bg-white/8 p-3.5">
                      <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                        Presupuesto total
                      </span>
                      <span className="mt-1 block font-display text-2xl font-black text-[#efc76b]">
                        {surfaceResult.purchaseCost.toFixed(0)} €/$
                      </span>
                    </div>
                    <div className="rounded-2xl bg-white/8 p-3.5">
                      <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                        Paños por pieza
                      </span>
                      <span className="mt-1 block font-display text-lg font-black text-white">
                        {surfaceResult.stripsPerPiece} {surfaceResult.stripsPerPiece === 1 ? "paño sin junta" : "paños"}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-white/8 p-3.5">
                      <span className="block font-mono text-[10px] uppercase text-[#e5a98c]">
                        Costo neto usado
                      </span>
                      <span className="mt-1 block font-display text-lg font-black text-white">
                        {surfaceResult.materialCost.toFixed(2)} €/$
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-white/15 pt-4">
                  <AmazonButton
                    queryES={currentSurfacePreset.amazonQueryES}
                    queryUS={currentSurfacePreset.amazonQueryUS}
                    label="Ver vinilo recomendado en Amazon"
                    className="w-full !bg-[#e5a98c] !text-[#231917] hover:!bg-white"
                  />
                  {pubSet.has(currentSurfacePreset.guideSlug) && (
                    <Link
                      href={`/${currentSurfacePreset.guideSlug}/`}
                      className="block text-center text-xs font-bold text-[#e5a98c] underline underline-offset-4 hover:text-white"
                    >
                      Ver tabla de metraje y trucos de instalación →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
