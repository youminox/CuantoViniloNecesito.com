"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonLinkSpec,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import { applyAmazonPartnerTag } from "@/lib/amazon-creators-client";

interface AmazonButtonProps extends AmazonLinkSpec {
  label?: string;
  compact?: boolean;
  className?: string;
  liveUrl?: string | null;
  regionOverride?: AmazonStoreRegion;
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  label,
  compact = false,
  className = "",
  liveUrl,
  regionOverride,
}: AmazonButtonProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setDetectedRegion(detectUserAmazonRegion());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setDetectedRegion(detail);
    };
    window.addEventListener("cvn-region-change", onChange);
    return () => window.removeEventListener("cvn-region-change", onChange);
  }, []);

  const region = regionOverride || detectedRegion;
  const fallbackHref = buildAmazonUrl({ queryES, queryUS, asinES, asinUS }, region);
  const href =
    region === "ES" && liveUrl
      ? applyAmazonPartnerTag(liveUrl, "ES", fallbackHref)
      : fallbackHref;
  const storeName = region === "ES" ? "Amazon España" : "Amazon USA/Latam";

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#231917] font-extrabold text-[#faf4ee] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#3a2824] ${
        compact ? "px-4 py-2 text-xs" : "px-5 py-3 text-xs sm:text-sm"
      } ${className}`}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e5a98c] text-[10px] font-black text-[#231917]">
        →
      </span>
      <span>{label || `Ver en ${storeName}`}</span>
    </a>
  );
}
