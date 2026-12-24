# CuantoViniloNecesito.com

Guía técnica en español para emprendedores, decoradores y aficionados a la personalización con vinilo textil (HTV), adhesivo permanente/removible, car wrapping automotriz y decoración de muebles, paredes y ventanas. Incluye una **Calculadora Interactiva de Metros, Rollos, Nesting, Desperdicio y Costo** y comparativas de plotters de corte, prensas térmicas, vinilos y herramientas en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis SmoothScroll + Vercel ISR (`revalidate = 86400`).
- **Artículos totales:** **240** (`130` transaccionales + `110` informativos, 0% canibalización).
- **Imágenes WebP:** Exactamente **20** fotografías realistas `< 100 KB` (`gpt-image-2.5-flare`, `quality: "low"`, compresión `sharp`) en los 20 artículos transaccionales destacados de la Ola Inicial.
- **Bóveda ISR (`revalidate = 86400`, costo $0):** 48 artículos activos Día 1 (20%) + 192 artículos en bóveda (80%) liberados progresivamente día a día (20% mensual entre `2026-12-25` y `2027-04-23`, con soporte `VAULT_PAUSE_UNTIL`).
- **Comandos útiles:**
  - `node scripts/manage_vault.mjs status` — Ver estado de artículos activos vs bóveda.
  - `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda.
  - `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de bóveda.
  - `node scripts/validate-articles.mjs` — Validación de palabras mínimas, FAQs, productos y enlaces internos.
  - `node scripts/audit-site.mjs` — Auditoría integral SEO, imágenes `< 100 KB`, AdSense, Amazon y página del propietario.

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Perú — `info@charlielingan.com`).
