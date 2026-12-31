import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import HeroVinylJunoStage from "@/components/home/HeroVinylJunoStage";
import CurvedMarqueeDivider from "@/components/home/CurvedMarqueeDivider";
import VinylMeterageCalculator from "@/components/VinylMeterageCalculator";
import AmazonHomeShowcase from "@/components/AmazonHomeShowcase";
import StickyVinylScrollSection from "@/components/home/StickyVinylScrollSection";
import VinylFormatsLineupShowcase from "@/components/home/VinylFormatsLineupShowcase";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — ¿Cuánto Vinilo Necesito? Calculadora de Metros y Comparativas`,
  description:
    "Calcula cuántos metros y rollos de vinilo necesitas para camisetas, vehículos, muebles de cocina, ventanas, paredes, tazas y stickers. Compara plotters Cricut, Silhouette, prensas y vinilos en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Calculadora de Metros de Vinilo y Comparativas`,
    description:
      "Guía en español para emprendedores y decoradores: calculadora real de metraje, nesting, car wrapping y comparativas de plotters, prensas y vinilos.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuántos metros de vinilo textil necesito para 20 o 50 camisetas?",
    a: "Depende del tamaño del diseño y del ancho útil del rollo. En un rollo estándar de 30.5 cm (ancho útil 29.2 cm), un diseño de pecho grande (26 × 22 cm) entra 1 por fila: 20 camisetas consumen ~5.1 metros incluyendo 12% de merma y 50 camisetas ~12.6 metros. Si usas bobina textil profesional de 50 cm y giras el diseño 90°, caben 2 por fila y el gasto baja casi a la mitad.",
  },
  {
    q: "¿Cuánto vinilo necesito para forrar un coche completo en bobina de 152 cm?",
    a: "Como referencia de taller en bobina automotriz de 152 cm (60 pulgadas): una moto o scooter lleva entre 3 y 5 metros; un coche utilitario o compacto entre 15 y 18 metros; una berlina o SUV entre 18 y 23 metros; y una furgoneta comercial o camper entre 22 y 26 metros. Elige siempre vinilo fundido (cast) con canales Air-Release como 3M Serie 2080, Avery SW900 u Oracal 970RA.",
  },
  {
    q: "¿Cuál es la diferencia real entre vinilo adhesivo permanente (Oracal 651) y vinilo textil (HTV)?",
    a: "El vinilo adhesivo permanente lleva pegamento sensible a la presión en la cara trasera y se aplica con papel transportador (transfer tape) sobre superficies rígidas como tazas, cristales, coches o madera. El vinilo textil (HTV como Siser EasyWeed o HTVRONT PU) lleva un adhesivo termofusible que solo se activa con calor y presión mediante prensa térmica sobre algodón, poliéster o mezclas.",
  },
  {
    q: "¿Qué plotter de corte conviene más para empezar un negocio: Cricut Maker 4 o Silhouette Cameo 5?",
    a: "Cricut Maker 4 destaca por su curva de aprendizaje rapidísima en Cricut Design Space, gran fuerza de corte y ecosistema de accesorios; Silhouette Cameo 5 sobresale en diseño vectorial libre sin depender de suscripción mensual, precisión en stickers Print & Cut y posibilidad de cama electrostática. Si solo vas a cortar bobinas largas de rotulación de 60 cm, un plotter de rollo como Vevor 720mm o Cricut Venture es más rentable.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: "Charlie Lingan",
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Hero Juno ("Protein Iced Tea") Adapted to Vinyl Atelier */}
      <HeroVinylJunoStage
        activeCount={published.length}
        imagesCount={featuredWithPhotos.length}
      />

      {/* 2. Curved Arched Espresso Marquee Divider */}
      <CurvedMarqueeDivider />

      {/* 3. Interactive Vinyl Meterage, Nesting, Wrapping & Cost Calculator */}
      <VinylMeterageCalculator publishedSlugs={publishedSlugs} />

      {/* 3b. Live Amazon Creators ES Flagship Showcase */}
      <AmazonHomeShowcase />

      {/* 4. Juno Sticky Vinyl Roll + Flowing White Wave + 4 Alternating Tilted Cards */}
      <StickyVinylScrollSection />

      {/* 5. Juno 3-Vertical Lineup Showcase */}
      <VinylFormatsLineupShowcase />

      {/* 6. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="scroll-mt-20 border-y border-[#e6d3c2] bg-white py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="font-script-note text-2xl font-bold text-[#c45535]">
                  selección editorial con análisis real
                </span>
                <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
                  Rankings y Análisis Destacados en Amazon
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#5c4239]">
                  Comparativas técnicas y reseñas a fondo de los equipos y vinilos mejor valorados en Amazon España y USA/Latinoamérica: plotters Cricut y Silhouette, prensas térmicas, Siser EasyWeed, Oracal 651, 3M 2080, d-c-fix y kits de herramientas.
                </p>
              </div>
              <Link
                href="/guias/"
                className="inline-flex items-center gap-2 rounded-full bg-[#231917] px-5 py-2.5 text-xs font-extrabold text-[#faf4ee] hover:bg-[#3a2824] self-start"
              >
                Ver todas las guías →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="cvn-card group flex flex-col overflow-hidden rounded-3xl border border-[#e6d3c2] bg-[#faf4ee]/55"
                >
                  <div className="relative overflow-hidden bg-[#e5a98c]/30">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.transactionalSubtype && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#231917]/90 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase text-[#e5a98c]">
                        {SUBTYPE_LABELS[item.transactionalSubtype]}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-base font-black leading-snug text-[#231917] group-hover:text-[#c45535] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#5c4239] line-clamp-2">
                        {item.metaDescription}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#e6d3c2] pt-3 text-[11px] font-bold text-[#231917]">
                      <span>{item.readTime}</span>
                      <span className="group-hover:translate-x-0.5 transition-transform">
                        Ver análisis →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. 8 Thematic Cluster Hubs Bento Grid (<= 2 clicks from Home) */}
      <section id="categorias" className="scroll-mt-20 py-16 sm:py-24">
        <div className="wrap">
          <div className="reveal max-w-2xl">
            <span className="font-script-note text-2xl font-bold text-[#c45535]">
              arquitectura por silos técnicos
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
              Explora las 8 Categorías Especializadas
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                className="cvn-card group flex flex-col justify-between rounded-3xl border border-[#e6d3c2] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5a98c]/50 text-xl">
                      {c.icon}
                    </span>
                    <span className="rounded-full bg-[#faf4ee] px-3 py-1 font-mono text-[11px] font-bold text-[#5c4239]">
                      {countByCluster.get(c.id) || 0} activas
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-black leading-snug text-[#231917] group-hover:text-[#c45535] transition-colors">
                    {c.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c4239]">
                    {c.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#f0e2d5] pt-3 font-mono text-[10px] font-bold text-[#1d7872]">
                  {c.badge}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Featured Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section id="guias" className="scroll-mt-20 border-t border-[#e6d3c2] bg-[#f6ebe0]/70 py-16 sm:py-24">
          <div className="wrap">
            <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="font-script-note text-2xl font-bold text-[#c45535]">
                  tendencias más buscadas en Google
                </span>
                <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
                  Guías de Metraje, Técnicas y Solución de Fallos
                </h2>
              </div>
              <Link
                href="/guias/"
                className="rounded-full border border-[#231917]/20 bg-white px-5 py-2.5 text-xs font-extrabold text-[#231917] hover:border-[#231917] self-start"
              >
                Explorar índice completo →
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="cvn-card group flex flex-col justify-between rounded-3xl border border-[#e6d3c2] bg-white p-5"
                >
                  <div>
                    <span className="rounded-full bg-[#faf4ee] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#1d7872]">
                      Guía Técnica · {info.readTime}
                    </span>
                    <h3 className="mt-3 font-display text-base font-black leading-snug text-[#231917] group-hover:text-[#c45535] transition-colors">
                      {info.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5c4239] line-clamp-3">
                      {info.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#231917]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Home FAQs Accordion */}
      <section className="py-16 sm:py-24">
        <div className="wrap max-w-4xl">
          <div className="text-center">
            <span className="font-script-note text-2xl font-bold text-[#c45535]">
              resuelve tus dudas en 30 segundos
            </span>
            <h2 className="mt-1 font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
              Preguntas Frecuentes sobre Metraje y Vinilo
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {HOME_FAQS.map((f) => (
              <details
                key={f.q}
                className="group rounded-3xl border border-[#e6d3c2] bg-white p-6 open:border-[#231917]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base sm:text-lg font-extrabold text-[#231917]">
                  <span>{f.q}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#faf4ee] font-mono text-sm font-black text-[#231917] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#5c4239]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
