import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";

const STATIC_PRICE_HEADER_RE =
  /^(?:precio(?:\s+(?:aprox\.?|aproximado|orientativo|estimado|medio))?|rango\s+de\s+precio|price(?:\s+range)?)$/i;

function sanitizeEditorialTable(table: ArticleTable): ArticleTable {
  const keepIndices: number[] = [];
  table.headers.forEach((header, idx) => {
    if (!STATIC_PRICE_HEADER_RE.test(header.trim())) {
      keepIndices.push(idx);
    }
  });
  if (keepIndices.length === table.headers.length || keepIndices.length === 0) {
    return table;
  }
  return {
    ...table,
    headers: keepIndices.map((i) => table.headers[i]),
    rows: table.rows.map((row) => keepIndices.map((i) => row[i] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const showImage = Boolean(article.type === "transactional" && article.requiresImage && article.image);

  const tocItems: { id: string; label: string }[] = [];
  if (article.comparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis del modelo y alternativas"
            : "Modelos recomendados en Amazon"
          : "Materiales y equipos recomendados",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: "Charlie Lingan",
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length > 1 &&
    (article.transactionalSubtype === "top-ranking" ||
      article.transactionalSubtype === "product-type" ||
      article.transactionalSubtype === "brand" ||
      article.transactionalSubtype === "vs-comparison")
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": schemaGraph }),
        }}
      />

      <article className="pb-16">
        <header className="border-b border-[#231917]/10 bg-[#e5a98c]/55 pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="wrap">
            <nav aria-label="Migas de pan" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5c4239]">
              <Link href="/" className="hover:text-[#231917]">
                Inicio
              </Link>
              <span>/</span>
              {cluster && (
                <>
                  <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#231917]">
                    {cluster.shortName}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="text-[#231917] line-clamp-1">{article.title}</span>
            </nav>

            <div className={`mt-6 grid gap-8 ${showImage ? "lg:grid-cols-12 lg:items-center" : "max-w-4xl"}`}>
              <div className={showImage ? "min-w-0 lg:col-span-7" : ""}>
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="rounded-full bg-[#231917] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#e5a98c]"
                    >
                      {cluster.icon} {cluster.shortName}
                    </Link>
                  )}
                  {article.type === "transactional" && article.transactionalSubtype ? (
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#231917]">
                      {SUBTYPE_LABELS[article.transactionalSubtype]}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#231917]">
                      Guía Técnica
                    </span>
                  )}
                  <span className="font-mono text-[11px] font-bold text-[#5c4239]">
                    {article.readTime} · {article.releaseAt}
                  </span>
                  {!isPublished && (
                    <span className="rounded-full bg-amber-900 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-100">
                      Programado ({article.releaseAt})
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-display text-3xl font-black leading-[1.08] tracking-tight text-[#231917] sm:text-5xl">
                  {article.title}
                </h1>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4f362e]">
                  {article.metaDescription}
                </p>

                {article.vinylSpecBadge && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {article.vinylSpecBadge.materialType && (
                      <span className="rounded-full border border-[#231917]/15 bg-white/80 px-3 py-1 font-mono text-[11px] font-bold text-[#231917]">
                        Material: {article.vinylSpecBadge.materialType}
                      </span>
                    )}
                    {article.vinylSpecBadge.rollWidthsCm && (
                      <span className="rounded-full border border-[#231917]/15 bg-white/80 px-3 py-1 font-mono text-[11px] font-bold text-[#231917]">
                        Anchos: {article.vinylSpecBadge.rollWidthsCm}
                      </span>
                    )}
                    {article.vinylSpecBadge.tempOrDurability && (
                      <span className="rounded-full border border-[#231917]/15 bg-white/80 px-3 py-1 font-mono text-[11px] font-bold text-[#231917]">
                        Temp/Duración: {article.vinylSpecBadge.tempOrDurability}
                      </span>
                    )}
                    {article.vinylSpecBadge.compatibleSurfaces && (
                      <span className="rounded-full border border-[#231917]/15 bg-white/80 px-3 py-1 font-mono text-[11px] font-bold text-[#231917]">
                        Uso: {article.vinylSpecBadge.compatibleSurfaces}
                      </span>
                    )}
                  </div>
                )}

                <p className="mt-5 rounded-2xl border border-[#231917]/10 bg-white/65 px-4 py-2.5 text-[11px] leading-relaxed text-[#5c4239]">
                  <strong>Transparencia editorial:</strong> Como Afiliado de Amazon, CuantoViniloNecesito.com puede percibir una comisión por compras cualificadas realizadas a través de enlaces verificados hacia Amazon España y Amazon USA/Latam, sin coste adicional para ti.{" "}
                  <Link href="/aviso-afiliados-amazon/" className="underline font-bold text-[#231917]">
                    Ver aviso
                  </Link>
                  .
                </p>
              </div>

              {showImage && article.image && (
                <div className="min-w-0 lg:col-span-5">
                  <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-xl">
                    <img
                      src={article.image}
                      alt={article.imageAlt || article.title}
                      width={article.imageWidth || 840}
                      height={article.imageHeight || 560}
                      className="h-auto w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="wrap mt-10 grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 space-y-10 lg:col-span-8">
            <section className="rounded-[2rem] border-2 border-[#231917] bg-white p-6 sm:p-7 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e5a98c] text-sm font-black text-[#231917]">
                  ✂️
                </span>
                <p className="font-display text-xs font-black uppercase tracking-wider text-[#231917]">
                  {article.type === "transactional" ? "Veredicto Rápido y Puntos Clave" : "Respuesta Directa Verificada"}
                </p>
              </div>
              <p className="mt-3 text-base font-medium leading-relaxed text-[#231917]">
                {article.directAnswer}
              </p>
              {article.verdictBullets && article.verdictBullets.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-[#f0e2d5] pt-4 text-sm text-[#3a2824]">
                  {article.verdictBullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="font-black text-[#1d7872]">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {article.vinylSpecBadge?.keyAlert && (
                <div className="mt-4 rounded-2xl bg-[#faf4ee] px-4 py-3 text-xs font-semibold text-[#5c4239]">
                  <strong className="text-[#231917]">Atención técnica:</strong> {article.vinylSpecBadge.keyAlert}
                </div>
              )}
            </section>

            {tocItems.length > 0 && (
              <details className="rounded-3xl border border-[#e6d3c2] bg-white p-5 lg:hidden">
                <summary className="cursor-pointer font-display text-sm font-black text-[#231917]">
                  Índice de contenidos ({tocItems.length} secciones)
                </summary>
                <ol className="mt-3 space-y-2 text-xs font-semibold text-[#5c4239]">
                  {tocItems.map((item, idx) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-[#231917] hover:underline">
                        {idx + 1}. {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}

            {article.comparisonTable && article.comparisonTable.rows.length > 0 && (() => {
              const safeTable = sanitizeEditorialTable(article.comparisonTable);
              return (
                <section id="tabla-comparativa" className="scroll-mt-24">
                  <h2 className="font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
                    {safeTable.caption || "Tabla Comparativa Técnica"}
                  </h2>
                  <div className="mt-4 cvn-table-wrap">
                    <table className="cvn-table">
                      <thead>
                        <tr>
                          {safeTable.headers.map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {safeTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className={cIdx === 0 ? "font-bold text-[#231917]" : ""}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })()}

            {article.products && article.products.length > 0 && (
              <AmazonLiveComparisonBlock
                products={article.products}
                heading={
                  article.type === "transactional"
                    ? article.transactionalSubtype === "single-product"
                      ? "Análisis Detallado del Producto y Alternativas Reales"
                      : "Modelos Analizados y Recomendados en Amazon"
                    : "Materiales y Equipos Verificados Recomendados"
                }
              />
            )}

            {article.sections.map((sec, idx) => {
              const secId = sec.id || slugifyId(sec.heading, idx);
              return (
                <section key={secId} id={secId} className="scroll-mt-24 space-y-4">
                  {sec.level === 3 ? (
                    <h3 className="font-display text-xl font-black tracking-tight text-[#231917] sm:text-2xl">
                      {sec.heading}
                    </h3>
                  ) : (
                    <h2 className="font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
                      {sec.heading}
                    </h2>
                  )}

                  {sec.paragraphs?.map((para, pIdx) => (
                    <p key={pIdx} className="text-[15px] leading-relaxed text-[#3d2a24]">
                      {para}
                    </p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2.5 rounded-2xl border border-[#e6d3c2] bg-white p-5 text-sm text-[#3a2824]">
                      {sec.bullets.map((b) => (
                        <li key={b} className="flex gap-2.5">
                          <span className="font-black text-[#c45535]">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.callout && (
                    <div className="rounded-2xl border-l-4 border-[#1d7872] bg-[#f6ebe0] p-4 sm:p-5">
                      <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#1d7872]">
                        {sec.callout.label}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#231917]">
                        {sec.callout.text}
                      </p>
                    </div>
                  )}

                  {sec.table && sec.table.rows.length > 0 && (() => {
                    const safeSecTable = sanitizeEditorialTable(sec.table);
                    return (
                      <div className="cvn-table-wrap">
                        <table className="cvn-table">
                          {safeSecTable.caption && (
                            <caption className="px-4 py-2 text-left text-xs font-bold text-[#5c4239]">
                              {safeSecTable.caption}
                            </caption>
                          )}
                          <thead>
                            <tr>
                              {safeSecTable.headers.map((h) => (
                                <th key={h}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {safeSecTable.rows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={cIdx === 0 ? "font-bold text-[#231917]" : ""}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </section>
              );
            })}

            {article.faqs && article.faqs.length > 0 && (
              <section id="preguntas-frecuentes" className="scroll-mt-24">
                <h2 className="font-display text-2xl font-black tracking-tight text-[#231917] sm:text-3xl">
                  Preguntas Frecuentes
                </h2>
                <div className="mt-4 space-y-3">
                  {article.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="group rounded-2xl border border-[#e6d3c2] bg-white p-5 open:border-[#231917]"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-extrabold text-[#231917]">
                        <span>{faq.question}</span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#faf4ee] font-mono text-sm font-black text-[#231917] transition-transform group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[#4f362e]">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-3xl border border-[#e6d3c2] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#c45535]">
                    Revisión Editorial y Metodología
                  </p>
                  <p className="mt-1 font-display text-lg font-black text-[#231917]">
                    Equipo Técnico de {SITE_NAME} · Dirigido por{" "}
                    <Link href="/carlos-eden-lingan-borja/" className="underline hover:text-[#c45535]">
                      {LEGAL_OWNER.name}
                    </Link>
                  </p>
                </div>
                <Link
                  href="/calculadora/"
                  className="rounded-full bg-[#231917] px-4 py-2 text-xs font-extrabold text-[#faf4ee] hover:bg-[#3a2824]"
                >
                  Abrir Calculadora de Metros →
                </Link>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#5c4239]">
                Contrastamos fichas técnicas oficiales de fabricantes (micras, presión en gramos-fuerza, temperaturas de aplicación y anchos útiles reales de bobina), pruebas de taller y valoraciones verificadas de compradores en Amazon España y Amazon USA/Latinoamérica.{" "}
                <Link href="/sobre-nosotros/" className="font-bold underline text-[#231917]">
                  Consulta nuestra metodología completa
                </Link>
                .
              </p>
            </section>
          </div>

          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {tocItems.length > 0 && (
                <div className="hidden rounded-3xl border border-[#e6d3c2] bg-white p-5 lg:block">
                  <p className="font-display text-xs font-black uppercase tracking-wider text-[#c45535]">
                    En esta guía
                  </p>
                  <ol className="mt-3 space-y-2 text-xs font-semibold text-[#5c4239]">
                    {tocItems.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block rounded-lg px-2 py-1 hover:bg-[#faf4ee] hover:text-[#231917] transition-colors"
                        >
                          {idx + 1}. {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="rounded-3xl bg-[#231917] p-6 text-[#faf4ee]">
                <span className="font-script-note text-2xl font-bold text-[#e5a98c]">
                  ahorra en cada rollo
                </span>
                <h3 className="mt-1 font-display text-xl font-black text-white">
                  Calcula cuántos metros de vinilo necesitas
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#e6d3c2]/90">
                  Introduce el ancho útil de tu plotter o bobina, cantidad de diseños, superficie a forrar y porcentaje de merma para obtener rollos exactos y costo por unidad.
                </p>
                <Link
                  href="/calculadora/"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#e5a98c] px-4 py-2.5 text-xs font-extrabold text-[#231917] hover:bg-white transition-colors"
                >
                  Ir a la Calculadora Interactiva →
                </Link>
              </div>

              {related.length > 0 && (
                <div className="rounded-3xl border border-[#e6d3c2] bg-white p-5">
                  <p className="font-display text-xs font-black uppercase tracking-wider text-[#231917]">
                    Guías y Rankings Relacionados
                  </p>
                  <ul className="mt-3 space-y-3">
                    {related.map((rel) => (
                      <li key={rel.slug} className="border-t border-[#f0e2d5] pt-3 first:border-0 first:pt-0">
                        <Link href={`/${rel.slug}/`} className="group block">
                          <span className="font-mono text-[10px] font-bold uppercase text-[#c45535]">
                            {rel.type === "transactional" && rel.transactionalSubtype
                              ? SUBTYPE_LABELS[rel.transactionalSubtype]
                              : "Guía Informativa"}
                          </span>
                          <p className="mt-0.5 font-display text-sm font-extrabold leading-snug text-[#231917] group-hover:text-[#c45535] transition-colors">
                            {rel.title}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
