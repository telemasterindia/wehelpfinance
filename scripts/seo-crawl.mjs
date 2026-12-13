#!/usr/bin/env node
// scripts/seo-crawl.mjs
//
// Sprint C — lightweight, dependency-free technical SEO regression check.
// Run against a running production server:
//
//   npm run build && npm run start -- -p 3100 &
//   node scripts/seo-crawl.mjs http://localhost:3100
//
// What it does (no new testing framework, no external deps — just fetch
// + regex against the app/ route tree, which is all a fully-static
// Next.js App Router site needs):
//
//   1. Walks app/ to build the REAL route inventory (every page.tsx),
//      so this script can never drift from what actually exists.
//   2. Fetches /sitemap.xml and compares it against that inventory:
//      flags sitemap URLs pointing at routes that don't exist, wrong
//      hostname, duplicates, and real routes missing from the sitemap
//      (excluding routes the page itself marks noindex).
//   3. Requests every real route, records its HTTP status, canonical
//      tag, and robots meta tag.
//   4. Extracts every internal href from each page's rendered HTML and
//      checks it resolves — this is the "broken internal link" check
//      that caught the Sprint C /debt-relief/arizona-style 404s.
//   5. Flags any real, indexable route that was never linked from
//      anywhere else on the site (orphaned route).
//   6. Prints the Phase 19-style summary block.
//
// Exit code is non-zero if anything in category 2/4/6 (phantom sitemap
// URL, broken internal link, canonical hostname mismatch) is found, so
// this can be wired into CI later without extra tooling.

import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const APP_DIR = join(ROOT, "app");
const BASE = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const CANONICAL_HOST = "https://www.wehelpfinance.com";

// ─── 1. Real route inventory from the filesystem ──────────────────────────
function walkRoutes(dir, prefix = "") {
  const routes = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      routes.push(...walkRoutes(full, `${prefix}/${entry}`));
    } else if (entry === "page.tsx" || entry === "page.ts") {
      routes.push(prefix === "" ? "/" : prefix);
    }
  }
  return routes;
}
const ACTUAL_ROUTES = new Set(walkRoutes(APP_DIR));

// ─── helpers ────────────────────────────────────────────────────────────
async function get(path) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  const body = res.status >= 200 && res.status < 400 ? await res.text() : "";
  return { status: res.status, body, location: res.headers.get("location") };
}

function extractInternalHrefs(html) {
  const hrefs = new Set();
  const re = /href="(\/[^"#?]*)[^"]*"/g;
  let m;
  while ((m = re.exec(html))) {
    const path = m[1].replace(/\/$/, "") || "/";
    hrefs.add(path);
  }
  return hrefs;
}

function extractCanonical(html) {
  const m = html.match(/<link rel="canonical" href="([^"]*)"/);
  return m ? m[1] : null;
}

function extractRobotsMeta(html) {
  const m = html.match(/<meta name="robots" content="([^"]*)"/);
  return m ? m[1] : null;
}

// ─── 2. Sitemap check ───────────────────────────────────────────────────
const sitemapRes = await get("/sitemap.xml");
const sitemapUrls = [...sitemapRes.body.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
const sitemapWrongHost = sitemapUrls.filter((u) => !u.startsWith(CANONICAL_HOST));
const sitemapPaths = sitemapUrls.map((u) => u.replace(CANONICAL_HOST, "") || "/");
const sitemapDuplicates = sitemapPaths.filter((p, i) => sitemapPaths.indexOf(p) !== i);

// Dec 2026 audit: dynamic segments like /financial-tools/letter-generator/[slug]
// are not real URLs. Replace each with the concrete sitemap URLs that match
// its pattern (those pages come from generateStaticParams), so the crawl
// checks the real pages instead of reporting "[slug]" as a 404/orphan and
// the real letter pages as phantom sitemap URLs.
for (const route of [...ACTUAL_ROUTES]) {
  if (!route.includes("[")) continue;
  ACTUAL_ROUTES.delete(route);
  const pattern = new RegExp(
    "^" + route.replace(/\[[^\]]+\]/g, "[^/]+") + "$",
  );
  for (const p of sitemapPaths) if (pattern.test(p)) ACTUAL_ROUTES.add(p);
}
const sitemapPhantom = sitemapPaths.filter((p) => !ACTUAL_ROUTES.has(p));

// ─── 3+4. Crawl every real route (fetched once, body reused) ───────────
const statusByRoute = {};
const canonicalByRoute = {};
const robotsByRoute = {};
const hrefsByRoute = {};
const linkedTargets = new Set(["/"]); // homepage is never "orphaned"
const brokenLinks = []; // { from, to, status }

for (const route of ACTUAL_ROUTES) {
  const { status, body } = await get(route);
  statusByRoute[route] = status;
  if (status >= 200 && status < 300) {
    canonicalByRoute[route] = extractCanonical(body);
    robotsByRoute[route] = extractRobotsMeta(body);
    const hrefs = extractInternalHrefs(body);
    hrefsByRoute[route] = hrefs;
    for (const href of hrefs) linkedTargets.add(href);
  }
}

// Validate every discovered internal link target actually resolves —
// reuse the status already captured above where the target is itself
// one of the crawled routes, only fetching the (small) remainder.
const targetStatusCache = { ...statusByRoute };
for (const target of linkedTargets) {
  if (target in targetStatusCache) continue;
  const { status } = await get(target);
  targetStatusCache[target] = status;
}

// Attribute broken targets back to the page(s) that link to them.
for (const [route, hrefs] of Object.entries(hrefsByRoute)) {
  for (const href of hrefs) {
    const st = targetStatusCache[href];
    if (st === undefined || st < 200 || st >= 300) {
      brokenLinks.push({ from: route, to: href, status: st ?? "unknown" });
    }
  }
}

// ─── 5. Orphaned routes ─────────────────────────────────────────────────
const indexableRoutes = [...ACTUAL_ROUTES].filter((r) => {
  const robots = robotsByRoute[r];
  return !(robots && robots.includes("noindex"));
});
const orphanedRoutes = indexableRoutes.filter((r) => !linkedTargets.has(r));

// ─── 6. Canonical hostname mismatches ───────────────────────────────────
const canonicalMismatches = Object.entries(canonicalByRoute).filter(
  ([, canonical]) => canonical && !canonical.startsWith(CANONICAL_HOST),
);

// ─── Report ─────────────────────────────────────────────────────────────
const statuses = Object.values(statusByRoute);
const count2xx = statuses.filter((s) => s >= 200 && s < 300).length;
const count3xx = statuses.filter((s) => s >= 300 && s < 400).length;
const count4xx = statuses.filter((s) => s >= 400 && s < 500).length;
const count5xx = statuses.filter((s) => s >= 500).length;

console.log("=".repeat(60));
console.log("SPRINT C — SEO / ROUTING CRAWL REPORT");
console.log("=".repeat(60));
console.log(`Base URL:                  ${BASE}`);
console.log(`TOTAL PUBLIC ROUTES:       ${ACTUAL_ROUTES.size}`);
console.log(`200:                       ${count2xx}`);
console.log(`3xx:                       ${count3xx}`);
console.log(`404:                       ${count4xx}`);
console.log(`5xx:                       ${count5xx}`);
console.log(`BROKEN INTERNAL LINKS:     ${brokenLinks.length}`);
console.log(`ORPHANED ROUTES:           ${orphanedRoutes.length}`);
console.log(`SITEMAP URL COUNT:         ${sitemapUrls.length}`);
console.log(`SITEMAP INVALID URL COUNT: ${sitemapPhantom.length + sitemapWrongHost.length + sitemapDuplicates.length}`);
console.log(`CANONICAL MISMATCH COUNT:  ${canonicalMismatches.length}`);
console.log("=".repeat(60));

if (count4xx > 0) {
  console.log("\n404 routes (from the real app/ route tree):");
  for (const [r, s] of Object.entries(statusByRoute)) if (s >= 400 && s < 500) console.log(`  ${r} -> ${s}`);
}
if (brokenLinks.length > 0) {
  console.log("\nBroken internal links:");
  for (const b of brokenLinks) console.log(`  ${b.from} -> ${b.to} (${b.status})`);
}
if (orphanedRoutes.length > 0) {
  console.log("\nOrphaned routes (indexable, but not linked from any crawled page):");
  for (const r of orphanedRoutes) console.log(`  ${r}`);
}
if (sitemapPhantom.length > 0) {
  console.log("\nSitemap URLs pointing to nonexistent routes:");
  for (const p of sitemapPhantom) console.log(`  ${p}`);
}
if (sitemapWrongHost.length > 0) {
  console.log("\nSitemap URLs with wrong hostname:");
  for (const u of sitemapWrongHost) console.log(`  ${u}`);
}
if (sitemapDuplicates.length > 0) {
  console.log("\nDuplicate sitemap URLs:");
  for (const p of sitemapDuplicates) console.log(`  ${p}`);
}
if (canonicalMismatches.length > 0) {
  console.log("\nCanonical hostname mismatches:");
  for (const [r, c] of canonicalMismatches) console.log(`  ${r} -> ${c}`);
}

const missingFromSitemap = indexableRoutes.filter((r) => !sitemapPaths.includes(r));
if (missingFromSitemap.length > 0) {
  console.log("\nIndexable routes missing from sitemap:");
  for (const r of missingFromSitemap) console.log(`  ${r}`);
}

const failed =
  count4xx > 0 ||
  count5xx > 0 ||
  brokenLinks.length > 0 ||
  sitemapPhantom.length > 0 ||
  sitemapWrongHost.length > 0 ||
  sitemapDuplicates.length > 0 ||
  canonicalMismatches.length > 0;

console.log("\n" + (failed ? "RESULT: ISSUES FOUND" : "RESULT: CLEAN"));
process.exit(failed ? 1 : 0);
