import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-24">
      <div className="wrap max-w-2xl text-center">
        <span className="font-script-note text-3xl font-bold text-[#c45535]">
          página no encontrada
        </span>
        <h1 className="mt-2 font-display text-4xl font-black tracking-tight text-[#231917] sm:text-5xl">
          Error 404 — Este rollo se agotó
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#5c4239]">
          La ruta que buscas no existe o fue movida. Puedes calcular cuántos metros de vinilo necesitas desde la portada o explorar nuestras categorías activas.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[#231917] px-6 py-3 text-xs font-extrabold text-[#faf4ee] hover:bg-[#3a2824]"
          >
            Ir a la Portada
          </Link>
          <Link
            href="/calculadora/"
            className="rounded-full border border-[#231917]/20 bg-white px-6 py-3 text-xs font-extrabold text-[#231917] hover:border-[#231917]"
          >
            Abrir Calculadora de Vinilo
          </Link>
        </div>
      </div>
    </section>
  );
}
