import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto`,
  description: `Información legal, titularidad y contacto oficial de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl font-black text-[#231917] sm:text-4xl">
          Aviso Legal y Contacto
        </h1>
        <div className="rounded-3xl border border-[#e6d3c2] bg-white p-7 space-y-4 text-sm leading-relaxed text-[#3d2a24]">
          <p>
            En cumplimiento de los principios de transparencia digital, se informa que el dominio <strong>{SITE_DOMAIN}</strong> es titularidad de:
          </p>
          <ul className="space-y-1.5 list-disc pl-5">
            <li><strong>Titular y Propietario Legal:</strong> {LEGAL_OWNER.name}</li>
            <li><strong>Domicilio:</strong> {LEGAL_OWNER.address}</li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline text-[#c45535]">
                {LEGAL_OWNER.email}
              </a>
            </li>
            <li>
              <strong>Página oficial del propietario:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
                /carlos-eden-lingan-borja/
              </Link>
            </li>
          </ul>
          <p>
            Para consultas editoriales, correcciones técnicas, solicitudes de privacidad o asuntos legales relacionados con {SITE_DOMAIN}, escribe directamente a{" "}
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
