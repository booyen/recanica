#!/usr/bin/env node
/**
 * Recanica v3.1 Browser Visual Gate Helper (zero repo dependencies).
 * Dynamically imports playwright / playwright-core from the user's environment when run.
 * Usage:
 *   node scripts/visual-gate.mjs <url> [--out <dir>] [--drawer-selector <css>] [--theme-selector <css>] [--json] [--help]
 */
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

function printHelp() {
  console.log(`Usage: node visual-gate.mjs <url> [options]

Options:
  --out <dir>               Directory for captured screenshots (default: ./visual-gate-out)
  --drawer-selector <css>   CSS selector for the mobile navigation drawer trigger
  --theme-selector <css>    CSS selector for Light/Dark theme toggle button
  --json                    Emit structured JSON summary
  --help                    Show this help message

Exit codes:
  0  Visual gate passed (0 console errors, 0 failed HTTP >=400 requests, 0 overflow, drawer/targets clean)
  1  Visual defects detected or invalid arguments
  2  Playwright unavailable in current environment (Honesty Rule: no visual inspection performed)`);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.length === 0) {
  printHelp();
  process.exit(args.includes("--help") ? 0 : 1);
}

const jsonMode = args.includes("--json");
const readFlag = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("-") ? args[idx + 1] : fallback;
};

const url = args.find((a, idx) => !a.startsWith("-") && args[idx - 1] !== "--out" && args[idx - 1] !== "--drawer-selector" && args[idx - 1] !== "--theme-selector");
const outDir = resolve(process.cwd(), readFlag("--out", "visual-gate-out"));
const drawerSelector = readFlag("--drawer-selector", '[aria-label*="menu" i], [data-mobile-menu-trigger]');
const themeSelector = readFlag("--theme-selector", '[aria-label*="theme" i], [data-theme-toggle]');

if (!url) {
  console.error("visual-gate: missing target <url>. Pass --help for usage.");
  process.exit(1);
}

async function loadPlaywright() {
  for (const pkg of ["playwright", "playwright-core"]) {
    try {
      const mod = await import(pkg);
      if (mod?.chromium) return mod.chromium;
    } catch {
      // try next package
    }
  }
  return null;
}

const chromium = await loadPlaywright();
if (!chromium) {
  const msg = "Playwright is not installed in this environment — visual inspection was NOT performed (Honesty Rule). Install playwright in your project to run visual-gate.mjs.";
  if (jsonMode) {
    console.log(JSON.stringify({ status: "unavailable", url, message: msg }, null, 2));
  } else {
    console.error(`visual-gate · UNAVAILABLE\n  ${msg}`);
  }
  process.exit(2);
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });

const issues = [];
const screenshots = [];

async function checkViewport(name, viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const consoleErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    consoleErrors.push(err.message);
  });
  page.on("response", (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  await page.goto(url, { waitUntil: "networkidle" });
  const shotPath = resolve(outDir, `${name}.png`);
  await page.screenshot({ path: shotPath, fullPage: true });
  screenshots.push(shotPath);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  if (overflow.scrollWidth > overflow.innerWidth + 1) {
    issues.push({ viewport: name, rule: "horizontal-overflow", detail: `scrollWidth (${overflow.scrollWidth}) > innerWidth (${overflow.innerWidth})` });
  }
  for (const e of consoleErrors) issues.push({ viewport: name, rule: "console-error", detail: e });
  for (const r of failedRequests) issues.push({ viewport: name, rule: "http-error", detail: r });

  const headerMismatch = await page.evaluate(() => {
    const vw = window.innerWidth;
    const brandEl = document.querySelector("header a, header .brand-link, header [class*='brand']");
    const h1 = document.querySelector("main h1, h1");
    if (!brandEl || !h1) return null;
    const br = brandEl.getBoundingClientRect();
    const hr = h1.getBoundingClientRect();
    if (br.width === 0 || hr.width === 0) return null;
    const centered = Math.abs(hr.left - (vw - hr.right)) <= 24;
    const anchoredOffset = Boolean(h1.closest("[data-offset-rail]"));
    const drift = Math.abs(br.left - hr.left);
    if (drift > 4 && !centered && !anchoredOffset) {
      return `Unscrolled header brand left=${Math.round(br.left)}px vs hero <h1> left=${Math.round(hr.left)}px (drift ${Math.round(drift)}px > 4px)`;
    }
    return null;
  });
  if (headerMismatch) issues.push({ viewport: name, rule: "header-rail-mismatch", detail: headerMismatch });

  if (viewport.width >= 1024) {
    const geometryIssues = await page.evaluate(() => {
      const found = [];
      const vw = window.innerWidth;
      const brandEl = document.querySelector("header a, header .brand-link, header [class*='brand']");
      const headerInner = document.querySelector("header .header-inner, header > div, header");
      const refEl = brandEl || headerInner;
      const refLeft = refEl ? refEl.getBoundingClientRect().left : null;

      if (refLeft !== null) {
        for (const h of document.querySelectorAll("main h1, main h2")) {
          const rect = h.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const centered = Math.abs(rect.left - (vw - rect.right)) <= 24;
          const anchoredOffset = Boolean(h.closest("[data-offset-rail]"));
          const inRightSplit = rect.left >= vw * 0.42;
          if (Math.abs(rect.left - refLeft) > 16 && !centered && !anchoredOffset && !inRightSplit) {
            found.push({
              rule: "rail-drift",
              detail: `${h.tagName.toLowerCase()}("${(h.textContent || "").trim().slice(0, 36)}") left=${Math.round(rect.left)}px vs header rail=${Math.round(refLeft)}px`,
            });
          }
        }
      }

      const h1 = document.querySelector("main h1, h1");
      if (h1) {
        const rect = h1.getBoundingClientRect();
        const lh = parseFloat(getComputedStyle(h1).lineHeight);
        if (rect.height > 0 && Number.isFinite(lh) && lh > 0) {
          const lines = Math.round(rect.height / lh);
          if (lines >= 4) {
            found.push({
              rule: "stacked-headline",
              detail: `Hero <h1> wraps to ${lines} lines (target <= 3 lines on desktop)`,
            });
          }
        }
      }

      for (const row of document.querySelectorAll("main section *")) {
        const cs = getComputedStyle(row);
        if (cs.display !== "grid" && cs.display !== "flex") continue;
        const kids = [...row.children].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        if (kids.length !== 2) continue;
        const rRow = row.getBoundingClientRect();
        const rA = kids[0].getBoundingClientRect();
        const rB = kids[1].getBoundingClientRect();
        if (rB.left >= rA.right - 4) {
          const bHasTextCta = Boolean(kids[1].querySelector("p, a, button"));
          const bHasMedia = Boolean(kids[1].querySelector("svg, img, canvas"));
          if (rB.top - rRow.top > 90 && rA.top - rRow.top < 24 && bHasTextCta && !bHasMedia) {
            found.push({
              rule: "sibling-vertical-drift",
              detail: `Right text/CTA column drops ${Math.round(rB.top - rRow.top)}px below row top beside sibling`,
            });
          }
        }
      }

      return found;
    });
    for (const g of geometryIssues) issues.push({ viewport: name, rule: g.rule, detail: g.detail });
  }

  if (viewport.width <= 480) {
    // Tap targets check (>= 44px on header interactive elements)
    const smallTargets = await page.evaluate(() => {
      const bad = [];
      for (const el of document.querySelectorAll("header button, header a, nav button, nav a")) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.height < 44 || rect.width < 44) {
          bad.push(`${el.tagName.toLowerCase()}("${(el.textContent || el.getAttribute("aria-label") || "").trim()}") ${Math.round(rect.width)}x${Math.round(rect.height)}`);
        }
      }
      return bad;
    });
    for (const s of smallTargets) issues.push({ viewport: name, rule: "tap-target-too-small", detail: s });

    // Open mobile drawer + check WCAG contrast across default and toggled theme
    const drawerTrigger = page.locator(drawerSelector).first();
    if ((await drawerTrigger.count()) > 0 && (await drawerTrigger.isVisible())) {
      const inspectDrawerContrast = async (label) => {
        await drawerTrigger.click();
        await page.waitForTimeout(200);
        const drawerShot = resolve(outDir, `${name}-drawer-${label}.png`);
        await page.screenshot({ path: drawerShot });
        screenshots.push(drawerShot);

        const contrastFailures = await page.evaluate(() => {
          const parseRgb = (str) => {
            const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
          };
          const luminance = ({ r, g, b }) => {
            const c = [r, g, b].map((v) => {
              const s = v / 255;
              return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
          };
          const resolveBg = (el) => {
            let cur = el;
            while (cur) {
              const bg = parseRgb(getComputedStyle(cur).backgroundColor);
              if (bg && bg.a > 0.2) return bg;
              cur = cur.parentElement;
            }
            return { r: 255, g: 255, b: 255, a: 1 };
          };

          const root = document.querySelector('[role="dialog"], nav[aria-label*="mobile" i], .mobile-drawer.is-open');
          if (!root) return [];
          const bad = [];
          for (const el of root.querySelectorAll("a, button")) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const fg = parseRgb(getComputedStyle(el).color);
            const bg = resolveBg(el);
            if (!fg || !bg) continue;
            const l1 = luminance(fg);
            const l2 = luminance(bg);
            const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            if (ratio < 4.5) {
              bad.push(`${(el.textContent || "").trim() || "button"} contrast ${ratio.toFixed(2)}:1 (< 4.5:1)`);
            }
          }
          return bad;
        });

        for (const cf of contrastFailures) {
          issues.push({ viewport: `${name}-${label}`, rule: "drawer-contrast", detail: cf });
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
      };

      await inspectDrawerContrast("default");
      const themeBtn = page.locator(themeSelector).first();
      if ((await themeBtn.count()) > 0 && (await themeBtn.isVisible())) {
        await themeBtn.click();
        await page.waitForTimeout(150);
        await inspectDrawerContrast("toggled");
      }
    }
  }

  await context.close();
}

try {
  await checkViewport("desktop-1280", { width: 1280, height: 800 });
  await checkViewport("mobile-375", { width: 375, height: 812 });
} finally {
  await browser.close();
}

if (jsonMode) {
  console.log(JSON.stringify({ status: issues.length ? "fail" : "pass", url, screenshots, issues }, null, 2));
} else {
  console.log(`visual-gate · ${url} · ${issues.length} issue(s)`);
  for (const s of screenshots) console.log(`  SHOT  ${s}`);
  for (const iss of issues) console.log(`  FAIL  [${iss.viewport}] (${iss.rule}) ${iss.detail}`);
}

process.exit(issues.length ? 1 : 0);
