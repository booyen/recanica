#!/usr/bin/env node
/**
 * Recanica v3 Reason Check (zero dependencies, uses the installed Chrome/Edge/Brave).
 * Everything on screen must earn its place: "If I remove this, what can't the visitor understand or do?"
 *   WARN said-twice     the same sentence shown twice on one page
 *   WARN label-repeat   one short label repeated on three or more neighbours
 *   WARN icon-filler    an icon above every heading in a row of cards
 *   WARN badge          a pill or tag that cannot be clicked
 *   WARN picture        a large picture with no stated reason
 *   WARN motion         something that moves forever with no stated reason
 * State a reason on the element or a parent: data-why="Shows which part of the bridge each product is".
 * It finds things with NO reason. Whether a reason is GOOD is a judgement: --list prints everything on
 * the page, section by section, so each item can be kept or cut (references/content.md).
 * Usage: node scripts/reason-check.mjs <dir|file.html> [--list] [--json]
 */
import { readdirSync, realpathSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { open, withBrowser } from "./mockup-export.mjs";

/* Runs inside the page. */
function inspect() {
  const found = [];
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const text = (el) => (el.innerText ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
  const excused = (el) => (el.closest("[data-why]")?.dataset.why.trim().split(/\s+/).length ?? 0) >= 4;
  const add = (rule, el, msg) => !excused(el) && found.push({ level: "WARN", rule, msg });
  const root = document.querySelector("main") ?? document.body;
  const hifi = document.querySelector('meta[name="recanica-fidelity"]')?.content.trim().toLowerCase() === "hifi";
  const all = [...root.querySelectorAll("*")].filter((el) => !el.closest("dialog,[data-note]") && shown(el));
  const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  const interactive = "a,button,input,select,label,summary,[role=button],[role=tab],[role=status]";

  const said = new Map();
  for (const el of all.filter((e) => own(e) && /^(P|H1|H2|H3|H4|LI|DD|BLOCKQUOTE|FIGCAPTION)$/.test(e.tagName))) {
    const t = text(el);
    if (t.split(" ").length < 5) continue;
    if (said.has(t)) add("said-twice", el, `“${t.slice(0, 60)}” appears twice.`);
    said.set(t, el);
  }

  for (const group of all) {
    const kids = [...group.children].filter(shown);
    if (kids.length < 3 || group.closest("svg,table,form,nav,select") || /^(TR|TBODY|THEAD)$/.test(group.tagName)) continue;
    const labels = kids.map((k) => new Set([...k.querySelectorAll("*")].filter((e) => !e.children.length && own(e) && !e.closest(interactive) && shown(e)).map(text).filter((t) => t && t.length < 24 && !/\d/.test(t))));
    for (const t of labels[0]) if (labels.every((l) => l.has(t))) add("label-repeat", group, `“${t}” is repeated on all ${kids.length} items. Say it once, above them.`);
    const iconTop = (k) => {
      const svg = k.querySelector("svg,img"), h = k.querySelector("h2,h3,h4");
      if (!svg || !h) return false;
      const s = svg.getBoundingClientRect(), r = h.getBoundingClientRect();
      return s.width > 0 && s.width <= 72 && s.bottom <= r.top + 4;
    };
    if (kids.every(iconTop)) add("icon-filler", group, `An icon sits above every heading in a row of ${kids.length}. Do the icons tell the reader anything the headings do not?`);
  }

  for (const el of all) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), t = text(el);
    if (t && t.length < 28 && own(el) && !el.closest(interactive) && !el.closest("svg") && !el.querySelector("*") && r.height > 14 && r.height < 40 && r.width < 260 && parseFloat(cs.borderTopLeftRadius) >= 4 && (cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.borderTopWidth !== "0px"))
      add("badge", el, `“${t}” is a tag nobody can click. Make it plain text, or cut it.`);
    const picture = /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName) || el.tagName.toLowerCase() === "svg";
    if (hifi && picture && r.width > 160 && r.height > 120) add("picture", el, `“${(el.getAttribute("aria-label") || el.getAttribute("alt") || "A large picture").slice(0, 60)}” has no data-why. Without it, what would the visitor not understand?`);
  }

  const moving = new Set();
  for (const a of document.getAnimations()) {
    const el = a.effect?.target;
    if (!el || a.effect.getTiming().iterations !== Infinity || !root.contains(el)) continue;
    const name = a.animationName || "animation";
    if (!moving.has(name)) add("motion", el, `“${name}” moves forever. What does the movement tell the visitor?`);
    moving.add(name);
  }

  const sections = [...root.querySelectorAll("section")].filter((s) => !s.parentElement.closest("section") && shown(s) && !s.hasAttribute("data-note"));
  const list = sections.map((s) => {
    const inside = all.filter((e) => s.contains(e));
    const item = (kind, e) => kind + ": " + ((e.getAttribute("aria-label") || text(e) || e.getAttribute("alt") || "(unnamed)").slice(0, 70)) + (e.closest("[data-why]") ? "  [why: " + e.closest("[data-why]").dataset.why + "]" : "");
    return {
      section: s.dataset.section || text(s.querySelector("h1,h2,h3") ?? s).slice(0, 40),
      job: s.dataset.job ?? "",
      items: inside.flatMap((e) => {
        const tag = e.tagName.toLowerCase(), r = e.getBoundingClientRect();
        if (/^h[1-4]$/.test(tag)) return [item("heading", e)];
        if (/^(a|button)$/.test(tag)) return [item("action", e)];
        if (/^(input|select|textarea)$/.test(tag)) return [item("field", e.labels?.[0] ?? e)];
        if (/^(img|canvas|video|svg)$/.test(tag)) return [item(r.width > 72 ? "picture" : "icon", e)];
        if (/^(p|dt|dd|li|span|strong|small|figcaption|td|th)$/.test(tag) && own(e) && !e.closest("a,button,label") ) return [item("text", e)];
        return [];
      }),
    };
  });
  return { found, list };
}

export async function check(targets) {
  return withBrowser(async (browser) => {
    const out = [];
    await browser.cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    for (const [page, url] of targets) {
      await open(browser, url);
      out.push({ page, ...(await browser.evaluate(`(${inspect})()`)) });
    }
    return out;
  });
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a) => !a.startsWith("-"));
  if (!target) {
    console.log("Usage: node reason-check.mjs <dir|file.html> [--list] [--json]");
    process.exit(args.includes("--help") ? 0 : 1);
  }
  const path = resolve(target);
  const all = statSync(path).isDirectory() ? readdirSync(path).filter((n) => /\.html$/i.test(n)).sort().map((n) => join(path, n)) : [path];
  const files = all.length > 1 ? all.filter((f) => basename(f) !== "index.html") : all;
  if (!files.length) throw new Error("No .html files found.");
  const pages = await check(files.map((f) => [basename(f), pathToFileURL(f).href]));
  const count = pages.reduce((n, p) => n + p.found.length, 0);
  if (args.includes("--json")) return console.log(JSON.stringify({ warnCount: count, pages }, null, 2));
  for (const p of pages) {
    if (args.includes("--list")) {
      console.log(`\n${p.page}: for each line, finish “without this, the visitor could not ___”. No ending? Cut it.`);
      for (const s of p.list) console.log(`\n  ${s.section}${s.job ? ` (${s.job})` : ""}\n${s.items.map((i) => "    [ ] " + i).join("\n")}`);
    }
    for (const f of p.found) console.log(`${f.level}  ${f.rule}  ${p.page}\n      ${f.msg}`);
  }
  console.log(`recanica reason-check · ${files.length} page(s) · ${count} WARN`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`reason-check: ${err.message}`);
    process.exit(2);
  });
}
