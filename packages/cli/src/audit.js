/**
 * recanica audit — run Recanica's layout and UX audit against any running site.
 *
 *   npx recanica audit http://localhost:3000 [more urls…] [--paths /,/pricing,/dashboard] [--widths 375,900,1280] [--crawl] [--json]
 *
 * Same rules as the Recanica repo's own CI (see audit-browser.js). Needs Playwright in the project:
 *   npm i -D playwright && npx playwright install chromium
 * Exit code 1 when anything is found, so it can gate CI.
 */
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { auditPage, auditSpec, levelOf } from "./audit-browser.js";
import { classify, loadConfig } from "./config.js";
import { COPY_RULES_SOURCE } from "./copy-rules.js";

// Resolve Playwright from the project being audited (cwd), not from this package.
async function loadPlaywright() {
  // The project first; then wherever this CLI is installed (a monorepo, a global install).
  for (const req of [createRequire(join(process.cwd(), "package.json")), createRequire(import.meta.url)]) {
    for (const name of ["playwright", "@playwright/test"]) {
      try { return await import(pathToFileURL(req.resolve(name)).href); } catch {}
    }
  }
  return null;
}

/**
 * Audit pages in a real browser. Returns null when Playwright isn't installed in the project.
 * urls: full URLs. Results are classified must / should / accepted against recanica.config.json.
 */
export async function auditPages(urls, { widths = [375, 900, 1280], crawl = false, maxPages = 200 } = {}) {
  const pw = await loadPlaywright();
  if (!pw) return null;
  const chromium = pw.chromium ?? pw.default?.chromium;
  const browser = await chromium.launch();
  const results = [];
  const pages = new Set();
  try {
    for (const width of widths) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width < 768, isMobile: width < 768 });
      const page = await ctx.newPage();
      const queue = [...urls];
      const seen = new Set();
      while (queue.length && seen.size < maxPages) {
        const url = queue.shift();
        if (seen.has(url)) continue;
        seen.add(url);
        pages.add(url);
        const errors = [];
        page.removeAllListeners("pageerror");
        page.on("pageerror", (e) => errors.push(e.message));
        const res = await page.goto(url, { waitUntil: "networkidle" }).catch(() => null);
        const status = res ? res.status() : 0;
        // Runs the audit function inside the page (Playwright API; no string code is executed).
        const issues = status >= 400 || status === 0 ? [{ rule: "broken-page", detail: `HTTP ${status}` }] : [...(await page.evaluate(auditPage)), ...(await page.evaluate(auditSpec, COPY_RULES_SOURCE))];
        for (const e of errors) issues.push({ rule: "runtime-error", detail: e.slice(0, 160) });
        if (issues.length) results.push({ url, width, issues });
        if (crawl && status && status < 400) {
          const origin = new URL(url).origin;
          const links = await page.$$eval("a[href]", (as) => as.map((a) => a.href));
          for (const l of links) { const u = new URL(l); u.hash = ""; if (u.origin === origin && !seen.has(u.href) && !/\.(png|jpe?g|gif|webp|avif|svg|ico|mp4|webm|mov|zip|pdf|json|xml|txt|css|js|woff2?)$/i.test(u.pathname)) queue.push(u.href); }  // pages only, not images or files
        }
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  // Must-rules fail. Should-rules are reported (deviate with a reason in recanica.config.json "allow").
  const config = loadConfig();
  for (const r of results) Object.assign(r, classify(r.issues, new URL(r.url).pathname, config, levelOf));
  const must = results.reduce((n, r) => n + r.must.length, 0);
  const should = results.reduce((n, r) => n + r.should.length, 0);
  const accepted = results.reduce((n, r) => n + r.accepted.length, 0);
  return { must, should, accepted, results, pages: pages.size };
}

export async function runAudit(args, flags, log) {
  if (!args.length) { log("Usage: npx recanica audit <url> [--no-crawl] [--paths /,/pricing] [--widths 375,900,1280] [--json]\nCrawls the site by default; --no-crawl audits only the URL you give."); return 2; }
  const widths = String(flags.widths ?? "375,900,1280").split(",").map(Number).filter(Boolean);
  const paths = flags.paths ? String(flags.paths).split(",") : [""];
  const urls = args.flatMap((base) => paths.map((p) => new URL(p || "/", base).href));
  const r = await auditPages(urls, { widths, crawl: !flags["no-crawl"] });
  if (!r) {
    log("recanica audit needs Playwright in this project:\n  npm i -D playwright && npx playwright install chromium");
    return 2;
  }
  const { must, should, accepted, results } = r;
  if (flags.json) process.stdout.write(JSON.stringify({ must, should, accepted, results }, null, 2) + "\n");
  else {
    for (const r of results) {
      if (!r.must.length && !r.should.length) continue;
      log(`\n${r.url} @ ${r.width}px`);
      for (const i of r.must) log(`  ✗ must    ${i.rule}  ${i.detail}`);
      for (const i of r.should) log(`  ! should  ${i.rule}  ${i.detail}`);
    }
    log(`\nrecanica audit: ${must} must-fix · ${should} should (deviation needs a reason) · ${accepted} accepted deviations · ${widths.join("/")}px`);
  }
  return must || (flags.strict && should) ? 1 : 0;
}
