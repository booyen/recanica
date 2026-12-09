#!/usr/bin/env node
/**
 * Recanica v3 Canonical Mockup Frame Generator (zero dependencies, Node 20+).
 * Generates a low-distraction Next.js-style floating preview wrapper (index.html)
 * for multi-mockup directories with Desktop & 375px Mobile icons.
 *
 * Usage:
 *   node scripts/mockup-frame.mjs <mockups-dir> [--title "Mockup Preview"] [--out <path>] [--single] [--help]
 */
import { chmodSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";

function printHelp() {
  console.log(`Usage: node mockup-frame.mjs <mockups-dir> [options]

Options:
  --title <text>   Title shown inside the floating preview popover (default: "Mockup Preview")
  --out <path>     Output HTML file path (default: <mockups-dir>/index.html)
  --single         Embed every page inside index.html, for previews that cannot load side files (sandboxed viewers)
  --help           Show this help message`);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.length === 0) {
  printHelp();
  process.exit(args.includes("--help") ? 0 : 1);
}

const readFlag = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("-") ? args[idx + 1] : fallback;
};

const dirArg = args.find((a, idx) => !a.startsWith("-") && args[idx - 1] !== "--title" && args[idx - 1] !== "--out");
if (!dirArg) {
  console.error("mockup-frame: missing <mockups-dir>. Pass --help for usage.");
  process.exit(1);
}

const targetDir = resolve(process.cwd(), dirArg);
const frameTitle = readFlag("--title", "Mockup Preview");
const outPath = resolve(process.cwd(), readFlag("--out", join(targetDir, "index.html")));
const outName = basename(outPath);

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "’")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractMetadata(filePath, fileName) {
  const html = readFileSync(filePath, "utf8");
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch =
    html.match(/<meta\b[^>]*name\s*=\s*["']description["'][^>]*content\s*=\s*["']([^"']*)["'][^>]*>/i) ||
    html.match(/<meta\b[^>]*content\s*=\s*["']([^"']*)["'][^>]*name\s*=\s*["']description["'][^>]*>/i);

  const fallbackName = fileName
    .replace(/\.html$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const rawTitle = titleMatch ? decodeEntities(titleMatch[1]) : fallbackName;
  const rawDesc = descMatch ? decodeEntities(descMatch[1]) : "";
  const fidMatch =
    html.match(/<meta\b[^>]*name\s*=\s*["']recanica-fidelity["'][^>]*content\s*=\s*["']([^"']*)["'][^>]*>/i) ||
    html.match(/<meta\b[^>]*content\s*=\s*["']([^"']*)["'][^>]*name\s*=\s*["']recanica-fidelity["'][^>]*>/i);
  const fidRaw = fidMatch ? fidMatch[1].trim().toLowerCase() : "";
  const fidelity = ["wireframe", "midfi", "hifi"].includes(fidRaw) ? fidRaw : "";

  let base;
  if (rawDesc) {
    base = { file: fileName, title: rawTitle, subtitle: rawDesc };
  } else if (rawTitle.includes("|")) {
    const [left, ...rest] = rawTitle.split("|");
    base = { file: fileName, title: left.trim(), subtitle: rest.join("|").trim() };
  } else if (rawTitle.includes("—")) {
    const [left, ...rest] = rawTitle.split("—");
    base = { file: fileName, title: left.trim(), subtitle: rest.join("—").trim() };
  } else {
    base = { file: fileName, title: rawTitle, subtitle: fileName };
  }
  return { ...base, fidelity };
}

// One preview menu per project: a folder inside a framed folder is already in that folder's menu.
const framed = (dir) => {
  try {
    return readFileSync(join(dir, "index.html"), "utf8").includes('id="dock-launcher"');
  } catch {
    return false;
  }
};
const parent = dirname(targetDir);
if (framed(parent)) {
  console.error(`mockup-frame: "${basename(targetDir)}" belongs in the one preview menu. Run this on "${parent}" instead.`);
  process.exit(1);
}

let files = [];
try {
  const entries = readdirSync(targetDir, { withFileTypes: true });
  const pagesIn = (list) =>
    list
      .filter((entry) => entry.isFile() && extname(entry.name).toLowerCase() === ".html")
      .map((entry) => entry.name)
      .filter((name) => name !== "index.html" && name !== outName)
      .sort((a, b) => a.localeCompare(b));
  // Mockups one folder down join the same menu, after the top-level ones.
  const folders = entries.filter((e) => e.isDirectory() && !/^[._]|^node_modules$/.test(e.name)).map((e) => e.name).sort();
  files = [
    ...pagesIn(entries),
    ...folders.flatMap((f) => pagesIn(readdirSync(join(targetDir, f), { withFileTypes: true })).map((name) => `${f}/${name}`)),
  ];
} catch (err) {
  console.error(`mockup-frame: cannot read "${dirArg}" (${err.message})`);
  process.exit(1);
}

if (files.length === 0) {
  console.error(`mockup-frame: no mockup *.html files found in "${dirArg}".`);
  process.exit(1);
}

const items = files.map((name) => extractMetadata(join(targetDir, name), name));
const FID_LABELS = { wireframe: "Lo-Fi", midfi: "Mid-Fi", hifi: "Hi-Fi" };
const presentFids = ["wireframe", "midfi", "hifi"].filter((f) => items.some((i) => i.fidelity === f));
const showFidFilter = presentFids.length >= 2;
const fidFilterHtml = showFidFilter
  ? `<div class="fid-filter" id="fid-filter" role="group" aria-label="Filter by fidelity">
        <button type="button" class="fid-chip" data-fid="all" aria-pressed="true">All</button>
        ${presentFids.map((f) => `<button type="button" class="fid-chip" data-fid="${f}" aria-pressed="false">${FID_LABELS[f]}</button>`).join("\n        ")}
      </div>`
  : "";
const itemsJson = JSON.stringify(items).replace(/</g, "\\u003c");
const single = args.includes("--single");
const docsJson = single
  ? JSON.stringify(Object.fromEntries(items.map((i) => [i.file, readFileSync(join(targetDir, i.file), "utf8")]))).replace(/</g, "\\u003c")
  : "null";
const firstFile = escapeHtml(items[0].file);
const safeFrameTitle = escapeHtml(frameTitle);

const outputHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeFrameTitle}</title>
  <style>
    :root {
      --stage-bg: #eef1f7;
      --pill-bg: rgba(15, 19, 32, 0.9);
      --pill-hover: rgba(24, 30, 50, 0.96);
      --pill-border: rgba(255, 255, 255, 0.16);
      --ink-light: #fafafa;
      --ink-muted: #c4c4cc;
      --accent: #52525b;
      --device-border: rgba(15, 19, 32, 0.14);
    }

    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--stage-bg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    :focus-visible {
      outline: 2px solid #d4d4d8;
      outline-offset: 2px;
    }

    .preview-stage {
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: padding 0.22s ease;
    }
    .preview-stage.is-mobile {
      padding: 20px;
    }

    .preview-frame {
      width: 100%;
      height: 100%;
      border: 0;
      border-radius: 0;
      background: #ffffff;
      flex: 1 1 auto;
      min-height: 0;
      display: block;
    }

    /* Realistic hardware phone frame (active only in Mobile mode) */
    .device-shell {
      width: 100%;
      height: 100%;
      position: relative;
      padding: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      transition: width 0.24s ease, height 0.24s ease, padding 0.24s ease, border-radius 0.24s ease, box-shadow 0.24s ease;
    }
    .device-screen {
      width: 100%;
      height: 100%;
      border-radius: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      position: relative;
      background: #ffffff;
    }
    .phone-status-bar,
    .phone-home-bar,
    .phone-btn {
      display: none;
    }

    .preview-stage.is-mobile .device-shell {
      width: min(399px, calc(100vw - 24px));
      height: min(836px, calc(100vh - 32px));
      padding: 12px;
      border-radius: 52px;
      background: linear-gradient(145deg, #2d313d 0%, #15171f 50%, #272b36 100%);
      box-shadow:
        inset 0 0 0 1.5px rgba(255, 255, 255, 0.16),
        inset 0 0 0 3px rgba(10, 12, 20, 0.72),
        0 36px 88px rgba(10, 14, 28, 0.28),
        0 10px 24px rgba(10, 14, 28, 0.16);
    }
    .preview-stage.is-mobile .device-screen {
      border-radius: 40px;
      box-shadow: inset 0 0 0 1px rgba(15, 19, 32, 0.14);
    }
    .preview-stage.is-mobile .phone-btn {
      display: block;
      position: absolute;
      width: 3px;
      border-radius: 3px;
      background: linear-gradient(180deg, #3b404f, #1c1f28);
      pointer-events: none;
    }
    .phone-btn-mute { left: -3px; top: 112px; height: 26px; }
    .phone-btn-vol1 { left: -3px; top: 158px; height: 48px; }
    .phone-btn-vol2 { left: -3px; top: 218px; height: 48px; }
    .phone-btn-power { right: -3px; top: 176px; height: 72px; }

    .preview-stage.is-mobile .phone-status-bar {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      flex: 0 0 42px;
      height: 42px;
      padding: 6px 22px 0;
      background: #ffffff;
      color: #0f1320;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.01em;
      user-select: none;
      transition: background-color 0.2s ease, color 0.2s ease;
    }
    .dynamic-island {
      width: 96px;
      height: 24px;
      border-radius: 999px;
      background: #11131a;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding-right: 9px;
    }
    .island-lens {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #2b3f75, #0c101d 70%);
    }
    .status-icons {
      justify-self: end;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .preview-stage.is-mobile .phone-home-bar {
      display: block;
      position: absolute;
      left: 50%;
      bottom: 8px;
      transform: translateX(-50%);
      width: 132px;
      height: 5px;
      border-radius: 999px;
      background: rgba(120, 130, 156, 0.55);
      pointer-events: none;
    }

    /* Next.js-inspired low-distraction floating launcher */
    .dock-anchor {
      position: fixed;
      left: 18px;
      bottom: 18px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .dock-launcher {
      min-height: 44px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--pill-border);
      background: var(--pill-bg);
      backdrop-filter: blur(18px) saturate(140%);
      -webkit-backdrop-filter: blur(18px) saturate(140%);
      color: var(--ink-light);
      box-shadow: 0 12px 32px rgba(10, 14, 28, 0.28);
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: inherit;
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.16s ease, transform 0.16s ease;
    }
    .dock-launcher:hover {
      background: var(--pill-hover);
      transform: translateY(-1px);
    }
    .dock-counter {
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
    }
    .dock-sep {
      width: 1px;
      height: 14px;
      background: rgba(255, 255, 255, 0.18);
    }

    .dock-popover {
      width: min(340px, calc(100vw - 36px));
      background: rgba(15, 19, 32, 0.94);
      backdrop-filter: blur(22px) saturate(145%);
      -webkit-backdrop-filter: blur(22px) saturate(145%);
      border: 1px solid var(--pill-border);
      border-radius: 18px;
      padding: 14px;
      color: var(--ink-light);
      box-shadow: 0 28px 64px rgba(8, 12, 24, 0.42);
      display: none;
      gap: 12px;
    }
    .dock-popover.is-open {
      display: grid;
    }

    .popover-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-left: 4px;
    }
    .popover-title {
      margin: 0;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--ink-light);
    }
    .popover-close {
      width: 44px;
      height: 44px;
      margin: -6px -6px -6px 0;
      border-radius: 12px;
      border: 0;
      background: transparent;
      color: var(--ink-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .popover-close:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }

    .viewport-bar {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 6px;
      padding: 4px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
    }
    .vp-btn, .open-tab-link {
      min-height: 40px;
      padding: 0 10px;
      border-radius: 9px;
      border: 0;
      background: transparent;
      color: var(--ink-muted);
      font-family: inherit;
      font-size: 0.8125rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      text-decoration: none;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .vp-btn:hover, .open-tab-link:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.08);
    }
    .vp-btn[aria-pressed="true"] {
      background: var(--accent);
      color: #ffffff;
    }

    .mockup-list {
      display: grid;
      gap: 4px;
      max-height: 290px;
      overflow-y: auto;
    }
    .mockup-option {
      width: 100%;
      min-height: 44px;
      padding: 9px 10px;
      border-radius: 11px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--ink-light);
      font-family: inherit;
      text-align: left;
      display: grid;
      grid-template-columns: 18px minmax(0, 1fr);
      gap: 10px;
      align-items: start;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .mockup-option:hover {
      background: rgba(255, 255, 255, 0.07);
    }
    .mockup-option[aria-pressed="true"] {
      background: rgba(59, 102, 255, 0.22);
      border-color: rgba(122, 162, 255, 0.45);
    }
    .option-dot {
      width: 8px;
      height: 8px;
      margin-top: 6px;
      border-radius: 50%;
      border: 1.5px solid var(--ink-muted);
    }
    .mockup-option[aria-pressed="true"] .option-dot {
      background: #d4d4d8;
      border-color: #d4d4d8;
    }
    .option-title {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--ink-light);
    }
    .option-sub {
      display: block;
      font-size: 0.76rem;
      color: var(--ink-muted);
      line-height: 1.35;
      margin-top: 2px;
    }

    .mockup-option[hidden] { display: none; }
    .mockup-option { flex: none; height: auto; }
    #mockup-list, .mockup-list { grid-auto-rows: max-content; scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.25) transparent; color-scheme: dark; }
    .fid-filter {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .fid-chip {
      min-height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: transparent;
      color: var(--ink-muted);
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 500;
      cursor: pointer;
    }
    .fid-chip:hover { color: #ffffff; background: rgba(255, 255, 255, 0.08); }
    .fid-chip[aria-pressed="true"] {
      background: rgba(255, 255, 255, 0.92);
      border-color: transparent;
      color: #0f1320;
    }
    .fid-badge {
      display: inline-block;
      margin-left: 6px;
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 0.66rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      vertical-align: 1px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: var(--ink-muted);
    }
    .fid-badge.is-wireframe { color: #d6dbe6; border-style: dashed; }
    .fid-badge.is-midfi { color: #c9ced8; background: rgba(255, 255, 255, 0.08); }
    .fid-badge.is-hifi { color: #e4e4e7; border-color: rgba(212, 212, 216, 0.5); }

    .mockup-list[hidden], .fid-filter[hidden], .save-panel[hidden], .save-panel [hidden] { display: none; }
    .save-toggle, .save-go {
      min-height: 44px;
      border-radius: 11px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.06);
      color: var(--ink-light);
      font: 500 0.8125rem/1 inherit;
      font-family: inherit;
      cursor: pointer;
    }
    .save-toggle:hover { background: rgba(255, 255, 255, 0.12); }
    .save-go { width: 100%; background: var(--accent); border-color: transparent; }
    .save-go:hover { background: #3f3f46; }
    .save-go:disabled { opacity: 0.65; cursor: progress; }
    .save-panel { display: grid; gap: 10px; }
    .save-panel fieldset { border: 0; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .save-panel legend { padding: 0 0 5px 2px; font-size: 0.75rem; color: var(--ink-muted); }
    .save-panel label { position: relative; min-height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.14); font-size: 0.8125rem; cursor: pointer; }
    .save-panel label:hover { background: rgba(255, 255, 255, 0.08); }
    .save-panel input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
    .save-panel label:has(:checked) { background: rgba(212, 212, 216, 0.18); border-color: #d4d4d8; }
    .save-panel label:has(:focus-visible) { outline: 2px solid #d4d4d8; outline-offset: 2px; }
    .save-status { margin: 0; font-size: 0.76rem; line-height: 1.45; color: var(--ink-muted); overflow-wrap: anywhere; }
    .save-status:empty { display: none; }

    .popover-hint {
      margin: 0;
      padding: 6px 4px 0;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      font-size: 0.72rem;
      color: var(--ink-muted);
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <div class="preview-stage" id="preview-stage">
    <div class="device-shell" id="device-shell">
      <span class="phone-btn phone-btn-mute" aria-hidden="true"></span>
      <span class="phone-btn phone-btn-vol1" aria-hidden="true"></span>
      <span class="phone-btn phone-btn-vol2" aria-hidden="true"></span>
      <span class="phone-btn phone-btn-power" aria-hidden="true"></span>
      <div class="device-screen">
        <div class="phone-status-bar" id="phone-status-bar" aria-hidden="true">
          <span>9:41</span>
          <div class="dynamic-island"><span class="island-lens"></span></div>
          <span class="status-icons">
            <svg width="14" height="10" viewBox="0 0 16 12" fill="currentColor"><rect x="1" y="7" width="2.5" height="4" rx="0.8"/><rect x="5" y="5" width="2.5" height="6" rx="0.8"/><rect x="9" y="3" width="2.5" height="8" rx="0.8"/><rect x="13" y="1" width="2.5" height="10" rx="0.8"/></svg>
            <svg width="20" height="10" viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="1.5" width="19" height="9" rx="2.5"/><rect x="3" y="3.5" width="14" height="5" rx="1" fill="currentColor" stroke="none"/><path d="M22 4.5v3" stroke-linecap="round"/></svg>
          </span>
        </div>
        <iframe class="preview-frame" id="preview-frame" ${single ? "" : `src="${firstFile}"`} title="${safeFrameTitle}"></iframe>
        <div class="phone-home-bar" id="phone-home-bar" aria-hidden="true"></div>
      </div>
    </div>
  </div>

  <div class="dock-anchor">
    <div class="dock-popover" id="dock-popover" role="dialog" aria-modal="false" aria-labelledby="popover-title">
      <div class="popover-head">
        <p class="popover-title" id="popover-title">${safeFrameTitle}</p>
        <button type="button" class="popover-close" id="close-popover" aria-label="Close preview switcher">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18"/>
          </svg>
        </button>
      </div>

      <div class="viewport-bar" role="group" aria-label="Preview viewport">
        <button type="button" class="vp-btn" id="vp-desktop" aria-pressed="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="12" rx="2"/>
            <path d="M8 20h8M12 16v4"/>
          </svg>
          <span>Desktop</span>
        </button>
        <button type="button" class="vp-btn" id="vp-mobile" aria-pressed="false">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="7" y="2" width="10" height="20" rx="2"/>
            <path d="M11 18h2"/>
          </svg>
          <span>375px</span>
        </button>
        <a href="${firstFile}" target="_blank" rel="noopener noreferrer" class="open-tab-link" id="open-tab-link" aria-label="Open active mockup in new tab" title="Open in new tab">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 4h6v6M20 4l-9 9M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>
          </svg>
        </a>
      </div>

      ${fidFilterHtml}

      <div class="mockup-list" id="mockup-list" role="group" aria-label="Mockup options"></div>

      <button type="button" class="save-toggle" id="save-toggle" aria-expanded="false" aria-controls="save-panel">Save as PDF or PNG</button>
      <form class="save-panel" id="save-panel" hidden>
        <fieldset><legend>File</legend><label><input type="radio" name="format" value="pdf" checked><span>PDF</span></label><label><input type="radio" name="format" value="png"><span>PNG</span></label></fieldset>
        <fieldset><legend>Mockups</legend><label><input type="radio" name="pages" value="one" checked><span>This one</span></label><label><input type="radio" name="pages" value="all"><span>All shown</span></label></fieldset>
        <fieldset><legend>Capture</legend><label><input type="radio" name="area" value="full" checked><span>Full page</span></label><label><input type="radio" name="area" value="screen"><span>Screenshot</span></label></fieldset>
        <fieldset id="save-layout"><legend>PDF pages</legend><label><input type="radio" name="layout" value="long" checked><span>One long page</span></label><label><input type="radio" name="layout" value="a4"><span>Split to A4</span></label></fieldset>
        <button type="submit" class="save-go" id="save-go">Save</button>
        <p class="save-status" id="save-status" role="status"></p>
      </form>

      <p class="popover-hint">
        <span>&larr; / &rarr; switch &middot; M mobile</span>
        <span>Esc close</span>
      </p>
    </div>

    <button type="button" class="dock-launcher" id="dock-launcher" aria-expanded="false" aria-controls="dock-popover" aria-label="Toggle mockup preview switcher">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
      <span class="dock-counter" id="dock-counter">1 / ${items.length}</span>
      <span class="dock-sep" aria-hidden="true"></span>
      <span id="dock-vp-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="12" rx="2"/>
          <path d="M8 20h8M12 16v4"/>
        </svg>
      </span>
    </button>
  </div>

  <script>
    (function () {
      const items = ${itemsJson};
      const docs = ${docsJson};
      const stage = document.getElementById('preview-stage');
      const frame = document.getElementById('preview-frame');
      const launcher = document.getElementById('dock-launcher');
      const popover = document.getElementById('dock-popover');
      const closeBtn = document.getElementById('close-popover');
      const counter = document.getElementById('dock-counter');
      const vpIcon = document.getElementById('dock-vp-icon');
      const vpDesktop = document.getElementById('vp-desktop');
      const vpMobile = document.getElementById('vp-mobile');
      const openTab = document.getElementById('open-tab-link');
      const listEl = document.getElementById('mockup-list');
      const statusBar = document.getElementById('phone-status-bar');
      const homeBar = document.getElementById('phone-home-bar');

      let activeIdx = 0;
      let viewport = 'desktop';
      let fidFilter = 'all';
      const FID_LABELS = { wireframe: 'Lo-Fi', midfi: 'Mid-Fi', hifi: 'Hi-Fi' };

      const parseRgb = (str) => {
        if (!str) return null;
        const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
        if (!m) return null;
        return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
      };

      const findOpaqueBg = (el) => {
        if (!el) return null;
        const cs = getComputedStyle(el);
        const bg = parseRgb(cs.backgroundColor);
        if (bg && bg.a >= 0.85) return bg;
        if (cs.backgroundImage && cs.backgroundImage !== 'none') {
          const matches = cs.backgroundImage.match(/rgba?\\([^)]+\\)/g) || [];
          for (const token of matches) {
            const c = parseRgb(token);
            if (c && c.a >= 0.85) return c;
          }
        }
        return null;
      };

      const luminance = ({ r, g, b }) => {
        const c = [r, g, b].map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      };

      const syncPhoneChrome = () => {
        const isMobile = viewport === 'mobile';
        try {
          const doc = frame.contentDocument;
          if (!doc || !doc.head) return;
          let hideStyle = doc.getElementById('recanica-hide-scrollbar');
          if (isMobile) {
            if (!hideStyle) {
              hideStyle = doc.createElement('style');
              hideStyle.id = 'recanica-hide-scrollbar';
              hideStyle.textContent = 'html, body { scrollbar-width: none !important; -ms-overflow-style: none !important; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }';
              doc.head.appendChild(hideStyle);
            }
            const topSection = doc.querySelector('main section, section');
            const bg = findOpaqueBg(topSection) || findOpaqueBg(doc.body) || { r: 255, g: 255, b: 255, a: 1 };
            statusBar.style.backgroundColor = 'rgb(' + bg.r + ', ' + bg.g + ', ' + bg.b + ')';
            const isDark = luminance(bg) < 0.42;
            statusBar.style.color = isDark ? '#ffffff' : '#0f1320';
            homeBar.style.background = isDark ? 'rgba(255, 255, 255, 0.42)' : 'rgba(15, 19, 32, 0.28)';
          } else if (hideStyle) {
            hideStyle.remove();
          }
        } catch {
          // Cross-origin fallback keeps default light status bar
        }
      };

      frame.addEventListener('load', syncPhoneChrome);

      const desktopIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
      const mobileIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>';

      const syncHash = () => {
        const nextHash = '#file=' + encodeURIComponent(items[activeIdx].file) + '&vp=' + viewport;
        if (window.location.hash !== nextHash) {
          // Sandboxed previews (srcdoc iframes) refuse history changes; remembering the page is optional.
          try { history.replaceState(null, '', nextHash); } catch (e) {}
        }
      };

      const render = () => {
        const current = items[activeIdx];
        if (docs) {
          if (frame.dataset.cur !== current.file) { frame.dataset.cur = current.file; frame.srcdoc = docs[current.file]; }
        } else if (frame.getAttribute('src') !== current.file) {
          frame.setAttribute('src', current.file);
        }
        openTab.setAttribute('href', current.file);
        counter.textContent = (activeIdx + 1) + ' / ' + items.length;

        const isMobile = viewport === 'mobile';
        stage.classList.toggle('is-mobile', isMobile);
        vpDesktop.setAttribute('aria-pressed', String(!isMobile));
        vpMobile.setAttribute('aria-pressed', String(isMobile));
        vpIcon.innerHTML = isMobile ? mobileIconSvg : desktopIconSvg;

        const buttons = listEl.querySelectorAll('.mockup-option');
        buttons.forEach((btn, idx) => btn.setAttribute('aria-pressed', String(idx === activeIdx)));
        syncPhoneChrome();
        syncHash();
      };

      const buildList = () => {
        listEl.innerHTML = '';
        items.forEach((item, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mockup-option';
          btn.setAttribute('aria-pressed', String(idx === activeIdx));

          const dot = document.createElement('span');
          dot.className = 'option-dot';
          dot.setAttribute('aria-hidden', 'true');

          const copy = document.createElement('span');
          const title = document.createElement('span');
          title.className = 'option-title';
          title.textContent = item.title;
          const sub = document.createElement('span');
          sub.className = 'option-sub';
          sub.textContent = item.subtitle;

          if (item.fidelity) {
            const badge = document.createElement('span');
            badge.className = 'fid-badge is-' + item.fidelity;
            badge.textContent = FID_LABELS[item.fidelity];
            title.appendChild(badge);
          }
          copy.appendChild(title);
          if (item.subtitle && item.subtitle !== item.title) copy.appendChild(sub);
          if (fidFilter !== 'all' && item.fidelity !== fidFilter) btn.hidden = true;
          btn.appendChild(dot);
          btn.appendChild(copy);
          btn.addEventListener('click', () => {
            activeIdx = idx;
            render();
          });
          listEl.appendChild(btn);
        });
      };

      const fidFilterEl = document.getElementById('fid-filter');
      if (fidFilterEl) {
        fidFilterEl.querySelectorAll('.fid-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            fidFilter = chip.dataset.fid;
            fidFilterEl.querySelectorAll('.fid-chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
            buildList();
            if (fidFilter !== 'all' && items[activeIdx].fidelity !== fidFilter) {
              const first = items.findIndex((i) => i.fidelity === fidFilter);
              if (first !== -1) activeIdx = first;
            }
            render();
          });
        });
      }

      // Saving: mockup-export.mjs --serve does the rendering. Without it, PDF falls back to the print dialog.
      const saveToggle = document.getElementById('save-toggle');
      const savePanel = document.getElementById('save-panel');
      const saveGo = document.getElementById('save-go');
      const saveStatus = document.getElementById('save-status');
      const saveLayout = document.getElementById('save-layout');
      const choice = (name) => savePanel.elements[name].value;
      const syncSave = () => { saveLayout.hidden = choice('format') !== 'pdf' || choice('area') !== 'full'; };
      savePanel.addEventListener('change', syncSave);
      saveToggle.addEventListener('click', () => {
        const open = savePanel.hidden;
        savePanel.hidden = !open;
        listEl.hidden = open;
        if (fidFilterEl) fidFilterEl.hidden = open;
        saveToggle.setAttribute('aria-expanded', String(open));
        saveToggle.textContent = open ? 'Back to mockups' : 'Save as PDF or PNG';
        saveStatus.textContent = '';
      });
      savePanel.addEventListener('submit', async (e) => {
        e.preventDefault();
        saveGo.disabled = true;
        saveGo.textContent = 'Saving…';
        saveStatus.textContent = '';
        try {
          const ready = location.protocol !== 'file:' && await fetch('__export?ping').then((r) => r.ok && r.json()).catch(() => null);
          if (!ready) {
            saveStatus.textContent = 'To save from here, start the preview with mockup-export.mjs --serve.';
            if (choice('format') === 'pdf' && choice('pages') === 'one') {
              saveStatus.textContent += ' Opening your browser’s print window instead.';
              frame.contentWindow.print();
            }
            return;
          }
          if (!ready.ready) throw new Error('No Chrome, Edge or Brave browser found to make the file.');
          const layout = choice('area') === 'screen' ? 'long' : choice('layout');
          const q = new URLSearchParams({ format: choice('format'), area: choice('area'), layout: layout, device: viewport });
          const shown = choice('pages') === 'one' ? [items[activeIdx]] : items.filter((i) => fidFilter === 'all' || i.fidelity === fidFilter);
          shown.forEach((i) => q.append('page', i.file));
          if (choice('area') === 'screen') {
            q.set('width', frame.clientWidth);
            q.set('height', frame.clientHeight);
            if (shown.length === 1) q.set('y', Math.round(frame.contentWindow.scrollY));
          }
          const res = await fetch('__export?' + q, { method: 'POST' });
          if (!res.ok) throw new Error(await res.text());
          const link = document.createElement('a');
          link.href = URL.createObjectURL(await res.blob());
          link.download = decodeURIComponent(res.headers.get('X-Filename'));
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 60000);
          saveStatus.textContent = 'Saved ' + link.download;
        } catch (err) {
          saveStatus.textContent = 'Could not save. ' + err.message;
        } finally {
          saveGo.disabled = false;
          saveGo.textContent = 'Save';
        }
      });

      const step = (dir) => {
        do {
          activeIdx = (activeIdx + dir + items.length) % items.length;
        } while (fidFilter !== 'all' && items[activeIdx].fidelity !== fidFilter);
      };

      const setPopover = (open) => {
        popover.classList.toggle('is-open', open);
        launcher.setAttribute('aria-expanded', String(open));
        if (open) closeBtn.focus();
      };

      launcher.addEventListener('click', () => setPopover(!popover.classList.contains('is-open')));
      closeBtn.addEventListener('click', () => {
        setPopover(false);
        launcher.focus();
      });
      vpDesktop.addEventListener('click', () => { viewport = 'desktop'; render(); });
      vpMobile.addEventListener('click', () => { viewport = 'mobile'; render(); });

      document.addEventListener('click', (e) => {
        if (popover.classList.contains('is-open') && !popover.contains(e.target) && !launcher.contains(e.target)) {
          setPopover(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.key === 'Escape' && popover.classList.contains('is-open')) {
          setPopover(false);
          launcher.focus();
        } else if (e.key === 'ArrowRight') {
          step(1);
          render();
        } else if (e.key === 'ArrowLeft') {
          step(-1);
          render();
        } else if (e.key === 'm' || e.key === 'M') {
          viewport = viewport === 'desktop' ? 'mobile' : 'desktop';
          render();
        }
      });

      const applyHash = () => {
        const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const fileParam = params.get('file');
        const vpParam = params.get('vp');
        if (fileParam) {
          const found = items.findIndex((i) => i.file === fileParam);
          if (found !== -1) activeIdx = found;
        }
        if (vpParam === 'mobile' || vpParam === 'desktop') {
          viewport = vpParam;
        }
      };

      applyHash();
      buildList();
      render();
      window.addEventListener('hashchange', () => { applyHash(); render(); });
    })();
  </script>
</body>
</html>
`;

writeFileSync(outPath, outputHtml, "utf8");
try {
  chmodSync(resolve(import.meta.dirname ?? ".", "mockup-frame.mjs"), 0o755);
} catch {
  // ignore permission error on read-only fs
}
console.log(`mockup-frame · wrote ${outPath} (${items.length} mockup(s))`);
