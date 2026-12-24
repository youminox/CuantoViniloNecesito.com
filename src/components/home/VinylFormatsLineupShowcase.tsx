import Link from "next/link";

const LINEUP = [
  {
    id: "textil-plotters",
    scriptLabel: "Textil & Plotters 12\"",
    badge: "HTV · Puff 3D · Glitter · Cricut / Cameo",
    title: "Camisetas, Tazas y Stickers",
    desc: "Siser EasyWeed, HTVRONT PU, Cricut Maker 4, Silhouette Cameo 5 y prensas térmicas automáticas para emprender sin desperdicio.",
    href: "/categoria/vinilo-textil-htv/",
    bg: "bg-[#f3d485]",
    scale: "lg:scale-95",
    code: "30.5 CM",
  },
  {
    id: "car-wrapping",
    scriptLabel: "Car Wrapping Pro",
    badge: "Fundido Cast · Air-Release · PPF",
    title: "Vehículos y Motos 152 cm",
    desc: "Comparativas reales de 3M Serie 2080, Avery Dennison SW900, VViViD+, Oracal 970RA, cinta 3M Knifeless y metraje exacto por segmento.",
    href: "/categoria/vinilo-coches-wrapping/",
    bg: "bg-[#e5a98c]",
    scale: "lg:scale-105 lg:-translate-y-3",
    code: "152 CM",
  },
  {
    id: "interiorismo-diy",
    scriptLabel: "Reforma sin Obras",
    badge: "Muebles · Encimeras · Cristales",
    title: "Muebles, Paredes y Ventanas",
    desc: "Vinilos gruesos impermeables d-c-fix y Livelynine para cocinas y armarios, más láminas estáticas Rabbitgoo y Coavas para ventanas.",
    href: "/categoria/vinilo-muebles-paredes-cristales/",
    bg: "bg-[#9ecfc9]",
    scale: "lg:scale-95",
    code: "45–90 CM",
  },
];

export default function VinylFormatsLineupShowcase() {
  return (
    <section
      id="verticales-vinilo"
      className="relative overflow-hidden bg-[#faf4ee] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-6 top-12 hidden h-16 w-16 items-center justify-center rounded-full bg-[#e5a98c]/50 font-mono text-xs font-black text-[#231917]/45 blur-[1px] lg:flex"
      >
        HTV
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-20 hidden h-20 w-20 items-center justify-center rounded-full bg-[#9ecfc9]/55 font-mono text-xs font-black text-[#231917]/45 blur-[1px] lg:flex"
      >
        152cm
      </div>

      <div className="wrap relative z-10">
        <div className="mx-auto max-w-3xl text-center reveal">
          <h2 className="font-display text-4xl font-black leading-[1.02] tracking-[-0.03em] text-[#231917] sm:text-6xl">
            Cada proyecto exige su bobina y su tecnología.
            <span className="mt-1 block text-[#c45535]">
              ¿Qué vas a vinilar hoy?
            </span>
          </h2>
        </div>

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3 lg:gap-8">
          {LINEUP.map((item, idx) => (
            <div key={item.id} className="flex flex-col items-center">
              <div className="mb-3 flex flex-col items-center">
                <span className="font-script-note text-2xl font-bold text-[#231917]">
                  {item.scriptLabel}
                </span>
                <svg
                  width="36"
                  height="26"
                  viewBox="0 0 36 26"
                  fill="none"
                  className="text-[#231917]"
                  aria-hidden="true"
                >
                  <path
                    d={
                      idx === 0
                        ? "M6 2C12 10 18 16 24 22M24 22L16 21M24 22L23 14"
                        : idx === 2
                          ? "M30 2C24 10 18 16 12 22M12 22L20 21M12 22L13 14"
                          : "M18 2V22M18 22L12 16M18 22L24 16"
                    }
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <Link
                href={item.href}
                className={`cvn-card group flex h-full w-full flex-col justify-between rounded-[2.25rem] ${item.bg} p-7 text-left shadow-md ${item.scale}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/85 px-3 py-1 font-mono text-[11px] font-black text-[#231917]">
                      {item.code}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#231917]/75">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-[#3a2824]">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-7 inline-flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-[#231917]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#231917] text-[#faf4ee] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                  <span>Explorar comparativas</span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
