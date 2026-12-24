const ITEMS = [
  "VINILO TEXTIL HTV",
  "CRICUT & SILHOUETTE",
  "CAR WRAPPING 152 CM",
  "MUEBLES Y COCINAS",
  "ORACAL 651 PERMANENTE",
  "PRENSAS TÉRMICAS",
  "VENTANAS ESMERILADAS",
  "CÁLCULO DE MERMA Y COSTO",
  "SISER EASYWEED & PUFF 3D",
  "3M SERIE 2080 & AVERY SW900",
];

export default function CurvedMarqueeDivider() {
  return (
    <div className="relative -mt-3 overflow-hidden bg-[#faf4ee] pb-4">
      <div
        className="relative -mx-8 rotate-[-1.1deg] border-y border-[#e5a98c]/35 bg-[#231917] py-3.5 shadow-md"
        aria-hidden="true"
      >
        <div className="juno-marquee-track items-center gap-8 text-[#faf4ee]">
          {[...ITEMS, ...ITEMS].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="inline-flex items-center gap-8 font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase whitespace-nowrap"
            >
              <span>{label}</span>
              <span className="text-[#e5a98c]">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
