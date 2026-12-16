#!/usr/bin/env node
/**
 * Recanica marketing check (zero dependencies, Node 20+). Warnings only, exit 0.
 * Easy-to-verify basics for a marketing page. Taste is never checked.
 *   WARN seo-title / seo-description / seo-h1 / seo-lang / seo-viewport / seo-share / seo-local-data
 *   WARN cta-untracked   a primary action with no data-track
 *   WARN cta-not-repeated the single action appears once on a long page
 * Skip with <!-- recanica-allow: seo (reason) --> or <!-- recanica-allow: tracking (reason) -->.
 * Usage: node scripts/marketing-check.mjs <dir|file.html> [--json]
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const target = args.find((a) => !a.startsWith("-"));
if (!target) {
  console.log("Usage: node marketing-check.mjs <dir|file.html> [--json]");
  process.exit(args.includes("--help") ? 0 : 1);
}
const root = resolve(target);
const files = (function walk(p) {
  if (statSync(p).isFile()) return extname(p) === ".html" ? [p] : [];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" || e.name === ".git" ? [] : walk(join(p, e.name))));
})(root);

const warns = [];
for (const file of files) {
  const src = readFileSync(file, "utf8");
  if (!/<html[\s>]/i.test(src)) continue; // a fragment has no head to check
  const rel = relative(process.cwd(), file) || file;
  const allowed = (k) => new RegExp(`recanica-allow:\\s*${k}\\s*\\(`, "i").test(src);
  const add = (rule, msg) => warns.push({ file: rel, rule, msg });
  const visible = src.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ");
  const text = (s) => s.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

  if (!allowed("seo")) {
    const title = text(visible.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    if (!title) add("seo-title", "No <title>. Name the page in the words a visitor would search.");
    else if (title.length < 15 || title.length > 65) add("seo-title", `Title is ${title.length} characters; 15–65 reads fully in search results.`);
    const desc = src.match(/<meta[^>]+name\s*=\s*["']description["'][^>]*>/i)?.[0].match(/content\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
    if (!desc) add("seo-description", "No meta description. One plain sentence on what the page offers and to whom.");
    else if (desc.length < 50 || desc.length > 170) add("seo-description", `Meta description is ${desc.length} characters; 50–170 is shown whole.`);
    const h1 = (visible.match(/<h1\b/gi) ?? []).length;
    if (h1 !== 1) add("seo-h1", `${h1} <h1> elements; use exactly one that says what the page is.`);
    if (!/<html[^>]+\blang\s*=\s*["'][a-z-]+["']/i.test(src)) add("seo-lang", "<html> has no lang attribute.");
    if (!/<meta[^>]+name\s*=\s*["']viewport["']/i.test(src)) add("seo-viewport", "No viewport meta tag, so phones show it zoomed out.");
    const og = (p) => new RegExp(`<meta[^>]+property\\s*=\\s*["']og:${p}["']`, "i").test(src);
    if (!og("title") || !og("image")) add("seo-share", "Missing og:title or og:image, so shared links show no preview. A marked placeholder image is fine for a mockup.");
    const place = /<address\b|\b(?:jalan|jln\.?|street|road|avenue)\b/i.test(text(visible));
    if (place && !/application\/ld\+json/i.test(src)) add("seo-local-data", "The page shows an address but has no JSON-LD (LocalBusiness) data for search engines.");
  }

  if (!allowed("tracking")) {
    const primaries = [...visible.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)].filter((m) => /(?:class|data-cta)\s*=\s*["'][^"']*(?:\bbtn-primary\b|\bprimary\b|\bcta\b|data-cta)/i.test(m[2]) || /\bdata-cta\b/i.test(m[2]));
    const untracked = primaries.filter((m) => !/\bdata-track\s*=/.test(m[2]));
    if (untracked.length) add("cta-untracked", `${untracked.length} primary action(s) without data-track (e.g. “${text(untracked[0][3]).slice(0, 30)}”). Add data-track="event_name" so a developer knows what to measure.`);
    const hrefs = primaries.map((m) => m[2].match(/href\s*=\s*["']([^"']+)["']/i)?.[1]).filter(Boolean);
    const sections = (visible.match(/<section\b/gi) ?? []).length;
    if (primaries.length && sections >= 5 && new Set(hrefs).size === 1 && hrefs.length === 1) add("cta-not-repeated", "The one primary action appears once on a page of " + sections + " sections. Repeat it after the proof and at the end.");
  }
}
if (json) console.log(JSON.stringify({ warnCount: warns.length, warns }, null, 2));
else {
  for (const w of warns) console.log(`WARN  ${w.file}  [${w.rule}] ${w.msg}`);
  console.log(`recanica marketing-check · ${files.length} file(s) · ${warns.length} WARN (basics, never a failure)`);
}
