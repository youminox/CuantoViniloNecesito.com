import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} — Propietario y Responsable Editorial de ${SITE_DOMAIN}`,
  description: `Página oficial de ${LEGAL_OWNER.name} (Charlie Lingan), fundador, propietario legal y director editorial de ${SITE_DOMAIN}. Transparencia editorial, trayectoria y contacto directo.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function OwnerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    name: `${LEGAL_OWNER.name} — Propietario Editorial de ${SITE_DOMAIN}`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: "Charlie Lingan",
      jobTitle: "Fundador y Director Editorial",
      email: `mailto:${LEGAL_OWNER.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="pb-20">
        {/* Hero Header inspired by prunex1.com & Juno */}
        <header className="border-b border-[#231917]/10 bg-[#e5a98c]/65 py-12 sm:py-16">
          <div className="wrap max-w-4xl">
            <span className="inline-flex rounded-full bg-[#231917] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#e5a98c]">
              Transparencia Editorial · E-E-A-T Verificado
            </span>
            <h1 className="mt-4 font-display text-3xl font-black leading-tight tracking-tight text-[#231917] sm:text-5xl">
              {LEGAL_OWNER.name}
            </h1>
            <p className="mt-3 text-base sm:text-lg font-medium leading-relaxed text-[#3a2824]">
              Propietario legal, fundador y responsable editorial de <strong>{SITE_DOMAIN}</strong>. Domiciliado en {LEGAL_OWNER.address}.
            </p>
          </div>
        </header>

        <div className="wrap max-w-4xl mt-10 space-y-8">
          {/* Card 1: Why we built this site */}
          <section className="cvn-card rounded-[2rem] border border-[#e6d3c2] bg-white p-7 sm:p-9 shadow-sm">
            <h2 className="font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
              Por qué creamos {SITE_DOMAIN}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3d2a24]">
              Cuando emprendes un proyecto de personalización de camisetas, rotulación de vehículos, forrado de muebles de cocina o elaboración de pegatinas con plotter de corte, el primer obstáculo casi siempre es el mismo: comprar rollos de menos y quedarte a mitad de un encargo, o comprar bobinas de más que terminan perdiendo adhesivo en una estantería.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#3d2a24]">
              Creamos <strong>{SITE_DOMAIN}</strong> con un propósito práctico y honesto: poner en manos de emprendedores, decoradores y aficionados de España y Latinoamérica una calculadora real de metraje —que tenga en cuenta el ancho útil real de cada máquina, la orientación de los diseños, los remates y la merma— junto con guías técnicas claras y comparativas transparentes de plotters Cricut y Silhouette, prensas térmicas, vinilos textiles HTV, adhesivos y películas automotrices disponibles en Amazon.
            </p>
          </section>

          {/* Card 2: Charlie Lingan H2 + Professional Background */}
          <section className="cvn-card rounded-[2rem] border border-[#e6d3c2] bg-white p-7 sm:p-9 shadow-sm">
            <h2 className="font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
              Trayectoria y respaldo empresarial de Charlie Lingan
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3d2a24]">
              Mi nombre completo es <strong>{LEGAL_OWNER.name}</strong>, aunque en el entorno digital y empresarial muchos lectores y colaboradores me conocen como <strong>Charlie Lingan</strong>. Desde Lima, Perú, desarrollo proyectos digitales especializados, comercio electrónico y herramientas útiles enfocadas en resolver decisiones técnicas y de compra de forma clara y verificable.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] p-5">
                <span className="font-mono text-[11px] font-extrabold uppercase text-[#c45535]">
                  E-commerce &amp; Marca
                </span>
                <h3 className="mt-1 font-display text-lg font-black text-[#231917]">You Minox</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5c4239]">
                  Iniciativa comercial enfocada en productos de cuidado personal, experiencia de cliente directa y operación digital sostenible.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] p-5">
                <span className="font-mono text-[11px] font-extrabold uppercase text-[#1d7872]">
                  Retail &amp; Producto
                </span>
                <h3 className="mt-1 font-display text-lg font-black text-[#231917]">Venzzio</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5c4239]">
                  Proyecto de comercio electrónico y selección de producto orientado a estándares de calidad, logística y atención postventa.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e6d3c2] bg-[#faf4ee] p-5">
                <span className="font-mono text-[11px] font-extrabold uppercase text-[#8a5a3b]">
                  Servicios &amp; Operación
                </span>
                <h3 className="mt-1 font-display text-lg font-black text-[#231917]">Proflimsa</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5c4239]">
                  Respaldo empresarial en soluciones operativas y gestión profesional de servicios, aportando rigor práctico a cada proyecto.
                </p>
              </div>
            </div>

            <p className="mt-6 text-[15px] leading-relaxed text-[#3d2a24]">
              Si deseas conocer más sobre mi trabajo editorial, proyectos digitales y trayectoria profesional, puedes visitar mi sitio web oficial en{" "}
              <a
                href="https://charlielingan.com"
                className="font-extrabold text-[#c45535] underline decoration-[#c45535]/50 underline-offset-4 hover:text-[#231917]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </section>

          {/* Card 3: Direct Contact & Editorial Accountability */}
          <section className="rounded-[2rem] bg-[#231917] p-7 sm:p-9 text-[#faf4ee] shadow-md">
            <h2 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
              Contacto directo y compromiso con el lector
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#e6d3c2]/90">
              Todas las comparativas de {SITE_DOMAIN} siguen criterios objetivos de especificaciones reales (micras, presión de corte, durabilidad exterior y coste por metro). Si tienes dudas sobre un cálculo de vinilo, detectas alguna ficha desactualizada o deseas escribirme directamente por consultas editoriales o legales, puedes contactarme en:
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#e5a98c] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#231917] hover:bg-white transition-colors"
              >
                ✉️ {LEGAL_OWNER.email}
              </a>
              <Link
                href="/sobre-nosotros/"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-xs font-extrabold text-white hover:border-[#e5a98c]"
              >
                Ver Metodología Editorial →
              </Link>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
