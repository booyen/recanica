#!/usr/bin/env node
/**
 * Recanica v3 Flow Check (zero dependencies, uses the installed Chrome/Edge/Brave).
 *   FAIL section-lost       a section approved at one fidelity level is missing from the next
 *   FAIL cta-dead           a link to a place on the page that does not exist
 *   WARN section-new        a section that was never in the earlier level
 *   WARN section-no-job     a section without a data-section name and data-job question
 *   WARN section-repeat     two sections answering the same question
 *   WARN cta-many-names     one destination under several button names
 *   WARN cta-same-name      one button name leading to several destinations
 *   WARN cta-echo         a middle section repeating the button that is already in the header
 *   WARN cta-crowded        more than two buttons, or more than one primary, in a section
 * It checks consistency. Whether a section or CTA is the right one is a judgement: references/content.md.
 * Usage: node scripts/flow-check.mjs <dir> [--json]
 */
import { readdirSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { open, withBrowser } from "./mockup-export.mjs";

/* Runs inside the page. */
function collect() {
  const shown = (el) => el.checkVisibility({ visibilityProperty: true });
  const label = (el) => (el.getAttribute("aria-label") || el.textContent).replace(/\s+/g, " ").trim();
  const isButton = (el) => /(^|[\s_-])(btn|button|cta)([\s_-]|$)/i.test(el.getAttribute("class") ?? "");
  const sections = [...document.querySelectorAll("main section")].filter((s) => !s.parentElement.closest("section") && !s.hasAttribute("data-note"));
  return {
    fidelity: document.querySelector('meta[name="recanica-fidelity"]')?.content.trim().toLowerCase() ?? "",
    sections: sections.map((s) => ({
      name: s.dataset.section ?? "",
      job: s.dataset.job ?? "",
      from: (s.dataset.from ?? "").split(/\s+/).filter(Boolean),
      heading: label(s.querySelector("h1,h2,h3") ?? s).slice(0, 40),
      labels: [...s.querySelectorAll("a[href]")].filter((a) => isButton(a) && shown(a) && !("topic" in a.dataset)).map((a) => label(a) + " " + a.getAttribute("href")),
      buttons: [...s.querySelectorAll("a")].filter((a) => isButton(a) && shown(a)).length,
      primaries: [...s.querySelectorAll("a,button")].filter((a) => isButton(a) && /primary/i.test(a.className) && shown(a)).length,
    })),
    header: [...document.querySelectorAll("header a[href]")].filter((a) => isButton(a) && shown(a)).map((a) => label(a) + " " + a.getAttribute("href")),
    ctas: [...document.querySelectorAll("a[href]")].filter((a) => isButton(a) && !("topic" in a.dataset)).map((a) => ({ label: label(a), href: a.getAttribute("href") })),
    dead: [...document.querySelectorAll('a[href^="#"]')].filter((a) => a.getAttribute("href").length > 1 && !document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)))).map((a) => label(a) + " → " + a.getAttribute("href")),
  };
}

const groupBy = (list, key, value) => {
  const map = new Map();
  for (const x of list) map.set(x[key], (map.get(x[key]) ?? new Set()).add(x[value]));
  return [...map].filter(([, set]) => set.size > 1);
};

export function judge(pages) {
  const out = [];
  const add = (level, rule, page, msg) => out.push({ level, rule, page, msg });
  for (const p of pages) {
    for (const d of p.dead) add("FAIL", "cta-dead", p.page, `“${d}” goes nowhere.`);
    for (const [href, names] of groupBy(p.ctas, "href", "label")) add("WARN", "cta-many-names", p.page, `${href} is called ${[...names].map((n) => `“${n}”`).join(", ")}. Pick one name.`);
    for (const [name, hrefs] of groupBy(p.ctas, "label", "href")) add("WARN", "cta-same-name", p.page, `“${name}” leads to ${[...hrefs].join(" and ")}. Name each for where it goes.`);
    for (const s of p.sections.slice(1, -1)) {
      const echo = (s.labels ?? []).find((l) => p.header?.includes(l));
      if (echo) add("WARN", "cta-echo", p.page, `“${s.heading}” repeats “${echo.replace(/ \S+$/, "")}” from the header. Offer something specific to this section, or no button.`);
    }
    const jobs = new Map();
    for (const s of p.sections) {
      if (s.buttons > 2 || s.primaries > 1) add("WARN", "cta-crowded", p.page, `“${s.heading}” shows ${s.buttons} buttons (${s.primaries} primary). Use one primary and two at most.`);
      if (!p.fidelity) continue;
      if (!s.name || !s.job) add("WARN", "section-no-job", p.page, `“${s.heading}” has no data-section name and data-job question.`);
      const job = s.job.toLowerCase();
      if (job && jobs.has(job)) add("WARN", "section-repeat", p.page, `“${s.heading}” answers the same question as “${jobs.get(job)}”. Merge them.`);
      jobs.set(job, s.heading);
    }
  }
  const levels = ["wireframe", "midfi", "hifi"].map((f) => pages.filter((p) => p.fidelity === f && p.sections.some((s) => s.name))).filter((l) => l.length);
  for (let i = 1; i < levels.length; i++) {
    for (const page of levels[i]) {
      // With several directions at the earlier level, follow the closest one.
      const kept = new Set(page.sections.flatMap((s) => [s.name, ...s.from]));
      const names = (p) => p.sections.map((s) => s.name).filter(Boolean);
      const [before] = [...levels[i - 1]].sort((a, b) => names(b).filter((n) => kept.has(n)).length - names(a).filter((n) => kept.has(n)).length);
      for (const n of names(before)) if (!kept.has(n)) add("FAIL", "section-lost", page.page, `“${n}” was in ${before.page} but is gone. Bring it back, or say where it went with data-from="${n}".`);
      for (const s of page.sections) if (s.name && !names(before).includes(s.name) && !s.from.some((f) => names(before).includes(f))) add("WARN", "section-new", page.page, `“${s.name}” was not in ${before.page}. Confirm it is wanted.`);
    }
  }
  return out.sort((a, b) => a.level.localeCompare(b.level));
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a) => !a.startsWith("-"));
  if (!target) {
    console.log("Usage: node flow-check.mjs <dir> [--json]");
    process.exit(args.includes("--help") ? 0 : 1);
  }
  const dir = resolve(target);
  const all = readdirSync(dir).filter((n) => /\.html$/i.test(n)).sort();
  const files = all.length > 1 ? all.filter((n) => n !== "index.html") : all;
  if (!files.length) throw new Error("No .html files found.");
  const pages = await withBrowser(async (browser) => {
    const out = [];
    await browser.cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    for (const f of files) {
      await open(browser, pathToFileURL(join(dir, f)).href);
      out.push({ page: f, ...(await browser.evaluate(`(${collect})()`)) });
    }
    return out;
  });
  const found = judge(pages);
  const fails = found.filter((f) => f.level === "FAIL").length;
  if (args.includes("--json")) console.log(JSON.stringify({ failCount: fails, warnCount: found.length - fails, findings: found }, null, 2));
  else {
    for (const f of found) console.log(`${f.level}  ${f.rule}  ${f.page}\n      ${f.msg}`);
    console.log(`recanica flow-check · ${files.length} page(s) · ${fails} FAIL · ${found.length - fails} WARN`);
  }
  process.exitCode = fails ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`flow-check: ${err.message}`);
    process.exit(2);
  });
}
