#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json from src/content/articles/*.json
 * and synchronizes status: "completed" in data/seo-plan.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(ARTICLES_DIR, { recursive: true });

function countWords(article) {
  const parts = [
    article.title || "",
    article.metaDescription || "",
    article.directAnswer || "",
    ...(article.verdictBullets || []),
  ];
  if (article.comparisonTable) {
    parts.push(article.comparisonTable.caption || "");
    for (const r of article.comparisonTable.rows || []) parts.push(...r);
  }
  for (const p of article.products || []) {
    parts.push(p.name || "", p.bestFor || "", p.analysis || "");
    parts.push(...(p.keySpecs || []), ...(p.pros || []), ...(p.cons || []));
  }
  for (const s of article.sections || []) {
    parts.push(s.heading || "");
    parts.push(...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label || "", s.callout.text || "");
    if (s.table) {
      parts.push(s.table.caption || "");
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  for (const f of article.faqs || []) {
    parts.push(f.question || "", f.answer || "");
  }
  return parts
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;
}

const files = fs
  .readdirSync(ARTICLES_DIR)
  .filter((f) => f.endsWith(".json"))
  .sort();

const index = [];
const completedSlugs = new Set();

for (const f of files) {
  const fp = path.join(ARTICLES_DIR, f);
  const art = JSON.parse(fs.readFileSync(fp, "utf8"));
  const wc = countWords(art);
  if (art.wordCount !== wc) {
    art.wordCount = wc;
    art.readTime = `${Math.max(4, Math.ceil(wc / 210))} min de lectura`;
    fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
  }
  completedSlugs.add(art.slug);
  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.transactionalSubtype ?? null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: wc,
    requiresImage: Boolean(art.requiresImage),
    image: art.requiresImage ? art.image : null,
    imageWidth: art.requiresImage ? art.imageWidth || 840 : null,
    imageHeight: art.requiresImage ? art.imageHeight || 560 : null,
    imageAlt: art.requiresImage ? art.imageAlt || art.title : null,
    readTime: art.readTime,
    seoStatus: art.seoStatus || "indexed",
    releaseAt: art.releaseAt,
    publishedAt: art.publishedAt || art.releaseAt,
    updatedAt: art.updatedAt || art.releaseAt,
  });
}

fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");

if (fs.existsSync(PLAN_PATH)) {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  for (const item of plan) {
    if (completedSlugs.has(item.slug)) {
      item.status = "completed";
    }
  }
  fs.writeFileSync(
    PLAN_PATH,
    "[\n" + plan.map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n]\n",
    "utf8"
  );
}

console.log(`Rebuilt article-index.json with ${index.length} articles.`);
