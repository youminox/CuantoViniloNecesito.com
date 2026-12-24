import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon`,
  description: `Declaración de transparencia y cumplimiento del Programa de Afiliados de Amazon en ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl font-black text-[#231917] sm:text-4xl">
          Aviso de Afiliados de Amazon
        </h1>
        <div className="rounded-3xl border border-[#e6d3c2] bg-white p-7 space-y-4 text-sm leading-relaxed text-[#3d2a24]">
          <p>
            <strong>En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            El sitio web <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> (domiciliado en {LEGAL_OWNER.address}, correo electrónico{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline font-bold">
              {LEGAL_OWNER.email}
            </a>
            ), participa en el Programa de Afiliados de Amazon EU (Amazon.es, identificador <code>charlielingan-21</code>) y en el Programa de Afiliados de Amazon Services LLC (Amazon.com, identificador <code>charlielingan-20</code>).
          </p>
          <p>
            Todos los enlaces comerciales hacia Amazon se identifican de forma transparente y utilizan los atributos <code>rel=&quot;nofollow sponsored&quot;</code>. Comprar a través de estos enlaces no supone ningún incremento de precio para el usuario y nos permite financiar el mantenimiento gratuito de nuestra calculadora de metraje y guías técnicas.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus sociedades afiliadas. Los precios y la disponibilidad de los productos pueden variar en Amazon respecto al momento de publicación de cada análisis.
          </p>
        </div>
      </div>
    </section>
  );
}
