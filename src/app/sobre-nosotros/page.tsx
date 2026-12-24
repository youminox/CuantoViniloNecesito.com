import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Conoce quién está detrás de ${SITE_DOMAIN} y cómo investigamos, calculamos metraje y evaluamos plotters de corte, prensas térmicas y vinilos en Amazon.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] bg-[#e5a98c] p-7 sm:p-10">
          <h1 className="font-display text-3xl font-black tracking-tight text-[#231917] sm:text-5xl">
            Sobre {SITE_NAME} y Nuestra Metodología
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#3a2824]">
            Guía técnica independiente en español perteneciente a{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-extrabold underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}).
          </p>
        </header>

        <div className="rounded-3xl border border-[#e6d3c2] bg-white p-7 space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#3d2a24]">
          <h2 className="font-display text-2xl font-black text-[#231917]">
            Nuestra misión
          </h2>
          <p>
            <strong>{SITE_DOMAIN}</strong> nace para ayudar a emprendedores textiles, rotulistas, decoradores DIY y aficionados a la personalización a responder con datos exactos dos preguntas clave: <strong>cuánto vinilo comprar sin quedarse corto ni desperdiciar presupuesto</strong> y <strong>qué máquina, prensa térmica o rollo de vinilo rinde mejor según cada superficie</strong>.
          </p>

          <h2 className="pt-4 font-display text-2xl font-black text-[#231917]">
            Cómo Investigamos y Evaluamos los Productos
          </h2>
          <ul className="space-y-2.5 list-disc pl-5">
            <li>
              <strong>Verificación de hojas técnicas oficiales:</strong> Comprobamos grosor en micras/milésimas, composición (poliuretano PU vs PVC, fundido <em>cast</em> vs calandrado polimérico o monomérico), fuerza de corte en gramos-fuerza (gf), anchos útiles reales y rangos de temperatura/tiempo de planchado.
            </li>
            <li>
              <strong>Contraste con pruebas reales y opiniones verificadas:</strong> Analizamos patrones repetidos en cientos de valoraciones de compradores en Amazon España y Amazon USA/Latinoamérica para detectar fallos recurrentes (despegado tras lavados, burbujas, problemas de software o disponibilidad de repuestos).
            </li>
            <li>
              <strong>Transparencia comercial total:</strong> Participamos en el Programa de Afiliados de Amazon (`charlielingan-21` y `charlielingan-20`), pero nunca alteramos un veredicto técnico por comisión; señalamos siempre tanto los puntos fuertes como las limitaciones de cada modelo.
            </li>
          </ul>

          <h2 className="pt-4 font-display text-2xl font-black text-[#231917]">
            Responsable Editorial y Contacto
          </h2>
          <p>
            Titular: <strong>{LEGAL_OWNER.name}</strong> · Domicilio: {LEGAL_OWNER.address} · Correo electrónico:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline text-[#c45535]">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
