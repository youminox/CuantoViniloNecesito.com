#!/usr/bin/env node
/**
 * Validates every generated article JSON in src/content/articles/
 * Checks: word count minimums (1100 trans / 850 info), forbidden AI clichés,
 * required products, FAQs, dates, image compliance, and 0 forward vault links.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const FORBIDDEN_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "ya seas un experto o un principiante",
  "en conclusión",
  "es crucial destacar que",
];

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planMap = new Map(plan.map((p) => [p.slug, p]));

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const errors = [];
let minTrans = Infinity;
let minInfo = Infinity;

for (const f of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
  const p = planMap.get(art.slug);
  if (!p) {
    errors.push(`Article not in seo-plan.json: ${art.slug}`);
    continue;
  }

  const minWords = art.type === "transactional" ? 1100 : 850;
  if ((art.wordCount || 0) < minWords) {
    errors.push(`Under minWords (${art.wordCount} < ${minWords}): ${art.slug}`);
  }
  if (art.type === "transactional") minTrans = Math.min(minTrans, art.wordCount || 0);
  else minInfo = Math.min(minInfo, art.wordCount || 0);

  if (!Array.isArray(art.products) || art.products.length < 1) {
    errors.push(`Missing Amazon product card(s): ${art.slug}`);
  }
  if (!Array.isArray(art.faqs) || art.faqs.length < 3) {
    errors.push(`Fewer than 3 FAQs: ${art.slug}`);
  }
  if (!Array.isArray(art.sections) || art.sections.length < 3) {
    errors.push(`Fewer than 3 H2/H3 sections: ${art.slug}`);
  }
  if (art.releaseAt !== p.releaseAt || art.seoStatus !== p.seoStatus) {
    errors.push(`Vault metadata mismatch on ${art.slug}`);
  }
  if (p.requiresImage && (!art.requiresImage || !art.image)) {
    errors.push(`Expected requiresImage=true + image path on ${art.slug}`);
  }
  if (!p.requiresImage && (art.requiresImage || art.image)) {
    errors.push(`Unexpected image on non-image article: ${art.slug}`);
  }

  for (const rel of art.relatedSlugs || []) {
    const target = planMap.get(rel);
    if (!target) errors.push(`Broken relatedSlug "${rel}" in ${art.slug}`);
    else if (target.releaseAt > art.releaseAt) {
      errors.push(`Forward vault link in ${art.slug} -> ${rel}`);
    }
  }

  const fullText = JSON.stringify(art).toLowerCase();
  for (const cliche of FORBIDDEN_CLICHES) {
    if (fullText.includes(cliche)) {
      errors.push(`Forbidden AI cliché "${cliche}" found in ${art.slug}`);
    }
  }
}

console.log(`=== ARTICLE VALIDATION (${files.length}/${plan.length} files on disk) ===`);
console.log(`Min transactional words: ${minTrans === Infinity ? "-" : minTrans} | Min informational words: ${minInfo === Infinity ? "-" : minInfo}`);
if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 50)) console.error("  -", e);
  process.exit(1);
}
console.log(`ALL ${files.length} ARTICLES VALID (0 errors).`);
