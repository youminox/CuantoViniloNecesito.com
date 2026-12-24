import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad`,
  description: `Política de privacidad y tratamiento de datos de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacidadPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl font-black text-[#231917] sm:text-4xl">
          Política de Privacidad
        </h1>
        <div className="rounded-3xl border border-[#e6d3c2] bg-white p-7 space-y-4 text-sm leading-relaxed text-[#3d2a24]">
          <p>
            <strong>Titular responsable:</strong> {LEGAL_OWNER.name}, domiciliado en {LEGAL_OWNER.address}, correo de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline font-bold">
              {LEGAL_OWNER.email}
            </a>
            , propietario del dominio <strong>{SITE_DOMAIN}</strong>.
          </p>
          <h2 className="font-display text-xl font-black text-[#231917] pt-2">
            1. Datos recopilados y finalidad
          </h2>
          <p>
            Navegar por {SITE_DOMAIN} y usar la calculadora de metros de vinilo no requiere registro ni entrega de datos personales. Si utilizas voluntariamente nuestro chat de asistencia técnica, se registra un identificador anónimo de sesión y el historial de la consulta únicamente para responder tus dudas y mejorar el servicio.
          </p>
          <h2 className="font-display text-xl font-black text-[#231917] pt-2">
            2. Cookies, Google AdSense y enlaces de Amazon Afiliados
          </h2>
          <p>
            Este sitio utiliza Google AdSense para mostrar anuncios y enlaces hacia Amazon (Amazon.es / Amazon.com). Terceros como Google pueden emplear cookies para publicar anuncios basados en visitas anteriores del usuario a este u otros sitios web. Puedes gestionar tus preferencias de anuncios personalizados desde la configuración de tu cuenta de Google o de tu navegador.
          </p>
          <h2 className="font-display text-xl font-black text-[#231917] pt-2">
            3. Derechos del usuario
          </h2>
          <p>
            Puedes solicitar acceso, rectificación o eliminación de cualquier consulta enviada escribiendo a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline font-bold">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
