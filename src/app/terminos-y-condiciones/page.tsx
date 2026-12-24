import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones`,
  description: `Condiciones de uso de ${SITE_DOMAIN}, calculadora de metraje y contenidos editoriales propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl font-black text-[#231917] sm:text-4xl">
          Términos y Condiciones de Uso
        </h1>
        <div className="rounded-3xl border border-[#e6d3c2] bg-white p-7 space-y-4 text-sm leading-relaxed text-[#3d2a24]">
          <p>
            El acceso y uso del portal <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> (domiciliado en {LEGAL_OWNER.address}, correo{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline font-bold">
              {LEGAL_OWNER.email}
            </a>
            ), implica la aceptación de los presentes términos de uso.
          </p>
          <h2 className="font-display text-xl font-black text-[#231917] pt-2">
            1. Carácter orientativo de cálculos y guías
          </h2>
          <p>
            Los resultados de la calculadora interactiva de metros, rollos, desperdicio y costo de vinilo, así como las tablas de temperatura, presión y duración, se elaboran con rigor técnico pero tienen carácter orientativo. Recomendamos realizar siempre una prueba de corte y adhesión en un recorte antes de iniciar producciones en serie o instalaciones en vehículos y muebles.
          </p>
          <h2 className="font-display text-xl font-black text-[#231917] pt-2">
            2. Propiedad intelectual y enlaces externos
          </h2>
          <p>
            Los textos, herramientas y diseños originales de {SITE_DOMAIN} pertenecen a {LEGAL_OWNER.name}. Las marcas comerciales mencionadas (Cricut, Silhouette, Brother, Siser, Oracal, 3M, Avery Dennison, VViViD, d-c-fix, Rabbitgoo, HTVRONT, Vevor, entre otras) pertenecen a sus respectivos propietarios y se citan únicamente con fines informativos y comparativos.
          </p>
        </div>
      </div>
    </section>
  );
}
