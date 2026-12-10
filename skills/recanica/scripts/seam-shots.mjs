#!/usr/bin/env node
/**
 * Recanica v3 Seam Shots (zero dependencies, uses the installed Chrome/Edge/Brave).
 * Prepares the visual review. For each page at desktop (1280px) and phone (375px) width it saves
 *   full.png       the whole page, scaled down
 *   seam-NN.png    a crop around every join: header, each boundary between top-level blocks, and each inset block
 * and prints a numbered list of the seams. Look at every crop and ask "does this look deliberate?"
 * Scripts cannot answer that; you can. Write the findings (critique.md, "Seam review").
 * Usage: node scripts/seam-shots.mjs <file.html|http url> [--out <dir>] [--json]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { open, withBrowser } from "./mockup-export.mjs";

export const VIEWS = [["desktop", 1280, 800], ["phone", 375, 812]];

/* Runs inside the page: where are the joins? */
async function seams() {
  const root = document.scrollingElement;
  root.style.scrollBehavior = "auto";
  for (let y = 0; y < Math.min(root.scrollHeight, 60000); y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); }
  scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 200));
  const vw = root.clientWidth;
  const out = [];
  const label = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : "");
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  for (const parent of [document.body, document.querySelector("main")].filter(Boolean)) {
    const kids = [...parent.children].filter((c) => shown(c) && !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(c.tagName) && getComputedStyle(c).position !== "fixed");
    kids.forEach((k, i) => {
      const r = k.getBoundingClientRect();
      if (r.height < 8) return;
      const top = Math.round(r.top + scrollY), bottom = Math.round(r.bottom + scrollY);
      if (i > 0) out.push({ y: top, what: "between " + label(kids[i - 1]) + " and " + label(k) });
      if (i === 0 && parent === document.body && /^(HEADER|NAV)$/.test(k.tagName)) out.push({ y: bottom, what: "under " + label(k) });
      const inset = r.left > 4 || r.width < vw - 8;
      if (inset && r.height > 60) { out.push({ y: top, what: "top edge of inset " + label(k) }); out.push({ y: bottom, what: "bottom edge of inset " + label(k) }); }
    });
  }
  const last = out.at(-1);
  out.sort((a, b) => a.y - b.y);
  const kept = [];
  for (const s of out) {
    const prev = kept.at(-1);
    if (prev && s.y - prev.y < 60) prev.what += "; " + s.what;
    else kept.push({ ...s });
  }
  void last;
  return { height: root.scrollHeight, seams: kept };
}

export async function shoot(url, name, outDir) {
  const result = [];
  await withBrowser(async (browser) => {
    for (const [view, width, height] of VIEWS) {
      await browser.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: view === "phone" });
      await browser.cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      await open(browser, url);
      const { height: pageHeight, seams: list } = await browser.evaluate(`(${seams})()`);
      const dir = join(outDir, name.replace(/\W+/g, "_"), view);
      mkdirSync(dir, { recursive: true });
      const full = await browser.cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(pageHeight, 16000), scale: width > 600 ? 0.5 : 0.6 } });
      writeFileSync(join(dir, "full.png"), Buffer.from(full.data, "base64"));
      const files = [];
      for (const [i, s] of list.entries()) {
        const y = Math.max(0, s.y - 160);
        const shot = await browser.cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y, width, height: Math.min(320, pageHeight - y), scale: 1 } });
        const f = join(dir, `seam-${String(i + 1).padStart(2, "0")}.png`);
        writeFileSync(f, Buffer.from(shot.data, "base64"));
        files.push({ n: i + 1, y: s.y, what: s.what, file: f });
      }
      result.push({ page: name, view, width, full: join(dir, "full.png"), seams: files });
    }
  });
  return result;
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--out");
  if (!target) {
    console.log("Usage: node seam-shots.mjs <file.html|http url> [--out <dir>] [--json]");
    process.exit(args.includes("--help") ? 0 : 1);
  }
  const out = resolve(args.includes("--out") ? args[args.indexOf("--out") + 1] : "seam-shots-out");
  const isUrl = /^https?:/.test(target);
  const name = isUrl ? target.replace(/^https?:\/\//, "") : basename(target);
  const res = await shoot(isUrl ? target : pathToFileURL(resolve(target)).href, name, out);
  if (args.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    for (const r of res) {
      console.log(`${r.page} · ${r.view} (${r.width}px) · full page: ${r.full}`);
      for (const s of r.seams) console.log(`  seam ${String(s.n).padStart(2, "0")}  y=${s.y}  ${s.what}\n      ${s.file}`);
    }
    console.log(`recanica seam-shots · ${res.reduce((n, r) => n + r.seams.length, 0)} seam(s) across ${res.length} view(s). Look at every crop and write the findings.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => { console.error(`seam-shots: ${err.message}`); process.exit(2); });
}
