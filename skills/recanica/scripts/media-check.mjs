#!/usr/bin/env node
/**
 * Recanica v3 Media & Composition Check (zero dependencies, uses the installed Chrome/Edge/Brave).
 * Opens each page at six widths, phone to very wide, and reports what source code cannot show:
 *   FAIL art-cut-off     a drawing sliced by its own box while there is still empty room beside it
 *   FAIL art-behind-text a drawing running underneath words
 *   FAIL control-covered a button or link hidden under something else on the first screen
 *   FAIL image-broken    an image that did not load
 *   FAIL join-mismatch   two blocks that touch one above the other but are different widths (an inset photo sitting on a full-width bar)
 *   FAIL edge-flush      text touching the top or bottom edge of a coloured band (heading with no padding above it)
 *   WARN spacing-lopsided a coloured band with far more room above its content than below, or the reverse
 *   WARN image-stretched / image-blurry   wrong proportions, or too small for its slot
 *   WARN text-misaligned cards in one row whose headings sit at different heights
 *   WARN text-busy       a card using more than three text styles
 *   WARN text-orphan     a last line holding one lonely word
 *   WARN cta-adrift      a small button alone under a wide group of cards, lined up with nothing that balances it
 * It only reports on geometry. It cannot tell whether a layout is good: look at it (references/critique.md).
 * Usage: node scripts/media-check.mjs <dir|file.html|http url> [--json]
 */
import { readdirSync, realpathSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { open, withBrowser } from "./mockup-export.mjs";

export const WIDTHS = [375, 768, 1024, 1280, 1728, 2560];

/* Runs inside the page. */
async function inspect(width) {
  const found = [];
  // Taste warnings can be waived where the choice is deliberate: data-allow="cta-adrift". Defects cannot.
  const add = (level, rule, el, msg) => (level === "WARN" && el.closest(`[data-allow~="${rule}"]`)) || found.push({ level, rule, msg, where: el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : "") });
  const root = document.scrollingElement;
  root.style.scrollBehavior = "auto";
  const tick = () => new Promise((r) => setTimeout(r, 60));
  for (let y = 0; y < Math.min(root.scrollHeight, 60000); y += innerHeight) { scrollTo(0, y); await tick(); }
  scrollTo(0, 0);
  await tick();
  const vw = root.clientWidth;
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const faded = (cs) => (cs.maskImage || cs.webkitMaskImage || "none") !== "none";
  // Where the empty room ends: the nearest ancestor that clips, else the viewport.
  const room = (el) => {
    let box = { left: 0, right: vw, top: -Infinity, bottom: Infinity };
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      if (getComputedStyle(p).overflowX === "visible") continue;
      const r = p.getBoundingClientRect();
      box = { left: Math.max(box.left, r.left), right: Math.min(box.right, r.right), top: Math.max(box.top, r.top), bottom: Math.min(box.bottom, r.bottom) };
    }
    return box;
  };
  const shapes = "path,circle,ellipse,rect,line,polyline,polygon,use,image";
  const drawings = [...document.querySelectorAll("svg")].filter((s) => shown(s) && s.getBoundingClientRect().width > 120 && s.getBoundingClientRect().height > 120);

  for (const svg of drawings) {
    const cs = getComputedStyle(svg);
    if (cs.overflowX === "visible" || faded(cs)) continue;
    const box = svg.getBoundingClientRect();
    const limit = room(svg);
    const sides = new Set();
    for (const el of svg.querySelectorAll(shapes)) {
      if (el.closest("defs,mask,clipPath,symbol,pattern") || el.getAttribute("filter") || faded(getComputedStyle(el))) continue;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      if (r.left < box.left - 3 && box.left > limit.left + 3) sides.add("left");
      if (r.right > box.right + 3 && box.right < limit.right - 3) sides.add("right");
      if (r.top < box.top - 3 && box.top > limit.top + 3 && box.top > 3) sides.add("top");
      if (r.bottom > box.bottom + 3 && box.bottom < limit.bottom - 3) sides.add("bottom");
    }
    // A box flush with its section's edge is a deliberate bleed.
    const section = svg.closest("section,header,footer,[data-art-stage]")?.getBoundingClientRect();
    if (section) {
      if (Math.abs(section.top - box.top) < 4) sides.delete("top");
      if (Math.abs(section.bottom - box.bottom) < 4) sides.delete("bottom");
    }
    if (sides.size) add("FAIL", "art-cut-off", svg, "Drawing sliced on the " + [...sides].join(" and ") + " with empty room beyond it. Extend it to the edge, fade it out with mask-image, or keep it fully inside its box.");
  }

  const blamed = new Set();
  const texts = [...document.querySelectorAll("h1,h2,h3,p,li,a,button,dt,dd,label,th,td")].filter((el) => shown(el) && !el.closest("svg,dialog") && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
  for (let y = 0; drawings.length && y < Math.min(root.scrollHeight, 20000); y += innerHeight * 0.8) {
    scrollTo(0, y);
    await tick();
    for (const el of texts) {
      if (blamed.has(el)) continue;
      if (y > 0 && el.closest("header")) continue; // a floating header passes over everything
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) {
        if (r.width < 4 || r.top < 0 || r.bottom > innerHeight) continue;
        const hit = [0.02, 0.25, 0.5, 0.75, 0.98].some((f) => {
          const stack = document.elementsFromPoint(r.left + r.width * f, r.top + r.height / 2);
          for (const layer of stack) {
            const owner = layer.ownerSVGElement;
            if (owner && drawings.includes(owner)) return true;
            const cs = getComputedStyle(layer);
            const bg = cs.backgroundColor.match(/[\d.]+/g) ?? [];
            if (cs.backgroundImage !== "none" || bg.length === 3 || Number(bg[3]) > 0.9) return false; // an opaque panel sits between
          }
          return false;
        });
        if (hit) {
          blamed.add(el);
          add("FAIL", "art-behind-text", el, "Drawing runs under “" + el.textContent.trim().slice(0, 40) + "”. Move the art, or stack it below the copy at this width.");
          break;
        }
      }
    }
  }
  scrollTo(0, 0);

  // First screen: what you would tap must be what is on top.
  if (!document.querySelector("dialog[open]")) {
    for (const el of document.querySelectorAll("a[href],button")) {
      const r = el.getBoundingClientRect();
      if (!shown(el) || r.width < 8 || r.left < 0 || r.right > vw || r.top < 0 || r.bottom > innerHeight) continue;
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!top || el.contains(top) || top.contains(el) || top.closest("label")?.contains(el)) continue;
      // A bar floating over content that scrolls is normal; a bar covering another bar is not.
      const fixed = (n) => { for (let p = n; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
      if (fixed(top) && !fixed(el)) continue;
      add("FAIL", "control-covered", el, "“" + (el.textContent.trim() || el.getAttribute("aria-label") || "Control").slice(0, 30) + "” is covered by something else and cannot be tapped.");
    }
  }

  for (const img of document.images) {
    if (!shown(img) && img.complete && img.naturalWidth) continue;
    if (img.complete && !img.naturalWidth && img.getAttribute("src")) { add("FAIL", "image-broken", img, "Image did not load: " + img.getAttribute("src").slice(0, 60)); continue; }
    if (/\.svg($|\?)|^data:image\/svg/i.test(img.currentSrc)) continue;
    const r = img.getBoundingClientRect();
    if (r.width < 40) continue;
    const ratio = r.width / r.height / (img.naturalWidth / img.naturalHeight);
    if (getComputedStyle(img).objectFit === "fill" && (ratio > 1.04 || ratio < 0.96)) add("WARN", "image-stretched", img, "Image is stretched out of proportion. Use object-fit: cover or fix the aspect ratio.");
    if (img.naturalWidth < r.width * 0.95) add("WARN", "image-blurry", img, "Image is " + img.naturalWidth + "px wide in a " + Math.round(r.width) + "px slot. Supply a larger source with srcset.");
  }

  // Text neatness: cards are boxes with their own surface that hold a heading.
  const surface = (el) => {
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor.match(/[\d.]+/g) ?? [];
    return cs.backgroundImage !== "none" || cs.boxShadow !== "none" || parseFloat(cs.borderTopWidth) > 0 || bg.length === 3 || Number(bg[3]) > 0.05;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  const cards = [...document.querySelectorAll("article,li,div,a")].filter((el) => {
    if (!shown(el) || el.closest("dialog,header,footer,form") || el.querySelector("form,section,article,h1,h2")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 180 && r.width < 900 && r.height > 120 && el.querySelectorAll("h3,h4").length === 1 && surface(el);
  });
  const flagged = new Set();
  for (const a of cards) {
    const row = cards.filter((b) => b.parentElement === a.parentElement && Math.abs(b.getBoundingClientRect().top - a.getBoundingClientRect().top) < 4);
    const tops = row.map((b) => b.querySelector("h3,h4").getBoundingClientRect().top);
    if (row.length > 1 && !flagged.has(row[0]) && Math.max(...tops) - Math.min(...tops) > 6) {
      flagged.add(row[0]);
      add("WARN", "text-misaligned", a, "Headings in one row of cards are " + Math.round(Math.max(...tops) - Math.min(...tops)) + "px apart. Anchor every card’s text to the same edge.");
    }
    if (width === 1280) {
      const styles = new Set([...a.querySelectorAll("*")].filter((el) => shown(el) && ownText(el) && !el.closest("button,svg,[class*=btn]")).map((el) => { const c = getComputedStyle(el); return c.fontSize + c.fontWeight + c.color; }));
      if (styles.size > 3) add("WARN", "text-busy", a, "“" + a.querySelector("h3,h4").textContent.trim().slice(0, 30) + "” uses " + styles.size + " text styles. Keep a card to three: title, text, and one detail or link.");
    }
  }
  if (width === 375 || width === 1280) {
    for (const el of document.querySelectorAll("main h1,main h2,main h3,main p,main dd")) {
      if (!shown(el) || !ownText(el)) continue;
      if (el.children.length) continue; // mixed content has no simple line shape
      const range = document.createRange();
      range.selectNodeContents(el);
      const w = [...range.getClientRects()].map((r) => r.width);
      if (w.length > 1 && w.at(-1) < Math.max(...w) * 0.2) add("WARN", "text-orphan", el, "“" + el.textContent.trim().slice(0, 40) + "” ends on a lonely word. Use text-wrap: balance or pretty, or trim the copy.");
    }
  }

  // Blocks stacked flush must share their edges. A narrower block resting on a full-width one leaves gaps at the corners.
  for (const parent of [document.body, document.querySelector("main")].filter(Boolean)) {
    const kids = [...parent.children].filter((c) => shown(c) && !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(c.tagName) && getComputedStyle(c).position !== "fixed" && getComputedStyle(c).position !== "absolute");
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1].getBoundingClientRect(), b = kids[i].getBoundingClientRect();
      const painted = (el) => { const c = getComputedStyle(el); return !/rgba?\([^)]*,\s*0\)$|^transparent$/.test(c.backgroundColor) || c.backgroundImage !== "none" || parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderBottomWidth) > 0; };
      if (!painted(kids[i - 1]) || !painted(kids[i])) continue; // an unpainted block has no visible edge
      if (a.height < 24 || b.height < 24 || a.width < vw * 0.5 || b.width < vw * 0.5) continue;
      if (Math.abs(b.top - a.bottom) > 2) continue;
      if (Math.abs(a.left - b.left) > 2 || Math.abs(a.right - b.right) > 2) add("FAIL", "join-mismatch", kids[i], "Touches the block above it but is " + Math.round(Math.abs(a.width - b.width)) + "px different in width, so the edges and corners do not meet. Give both the same width and radius, or leave a gap between them.");
    }
  }

  // A coloured band is a box the reader sees the edge of. Words touching that edge, or far more room on one side than the other, look like a mistake.
  {
    const bgOf = (el) => { for (let p = el; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (!/rgba?\([^)]*,\s*0\)$|^transparent$/.test(c)) return c; } return "rgb(255, 255, 255)"; };
    const bands = new Set(document.querySelectorAll("body > *, main > *, section, header, footer"));
    for (const band of bands) {
      if (!shown(band) || /^(SCRIPT|STYLE|LINK|TEMPLATE|NAV)$/.test(band.tagName) || getComputedStyle(band).position === "fixed") continue;
      const r = band.getBoundingClientRect();
      if (r.height < 80 || r.width < vw * 0.5) continue;
      const own = getComputedStyle(band).backgroundColor;
      const coloured = !/rgba?\([^)]*,\s*0\)$|^transparent$/.test(own) && own !== bgOf(band.parentElement);
      if (!coloured) continue;
      let top = Infinity, bottom = -Infinity;
      const walker = document.createTreeWalker(band, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode()); ) {
        if (!n.textContent.trim() || !n.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || n.parentElement.closest("script,style,svg,[aria-hidden=true]")) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const q of range.getClientRects()) if (q.width > 0 && q.height > 0) { top = Math.min(top, q.top); bottom = Math.max(bottom, q.bottom); }
      }
      if (top === Infinity) continue;
      const above = top - r.top, below = r.bottom - bottom;
      if (above < 12 || below < 12) add("FAIL", "edge-flush", band, "Text sits " + Math.round(Math.min(above, below)) + "px from the " + (above < below ? "top" : "bottom") + " edge of its coloured band. Give the band padding so the words have room before the colour ends.");
      else if (Math.max(above, below) > 2.5 * Math.min(above, below) && Math.max(above, below) - Math.min(above, below) > 48) add("WARN", "spacing-lopsided", band, "Room inside the band is " + Math.round(above) + "px above its content and " + Math.round(below) + "px below. Use the same padding on both sides, or say why not.");
    }
  }

  // A lone button under side-by-side cards leaves the rest of its row empty.
  if (width >= 1024) for (const btn of [...document.querySelectorAll("main a, main button")].filter((b) => shown(b) && !b.closest("form,dialog") && /(^|[\s_-])(btn|button|cta)([\s_-]|$)/i.test(b.getAttribute("class") ?? ""))) {
    const alone = (el) => [...el.parentElement.children].every((c) => c === el || !shown(c));
    let row = btn;
    while (row.parentElement.tagName !== "MAIN" && alone(row)) row = row.parentElement;
    let above = row.previousElementSibling;
    while (above && !shown(above)) above = above.previousElementSibling;
    if (!above || [...row.parentElement.children].some((c) => c.offsetTop > row.offsetTop && shown(c))) continue;
    const b = btn.getBoundingClientRect(), a = above.getBoundingClientRect();
    const cols = new Set([...above.children].filter(shown).map((c) => Math.round(c.getBoundingClientRect().left))).size;
    const centred = Math.abs(b.left + b.right - a.left - a.right) < 32;
    if (cols > 1 && b.top >= a.bottom && a.width > b.width * 3 && !centred) add("WARN", "cta-adrift", btn, "“" + btn.textContent.trim() + "” sits alone under a wide group with the rest of its row empty. Does it say anything new? If not, remove it. If so, move it beside the heading, into the card it belongs to, or centre it.");
  }
  return found;
}

export async function check(targets, widths = WIDTHS) {
  return withBrowser(async (browser) => {
    const out = new Map();
    for (const [name, url] of targets) {
      for (const width of widths) {
        await browser.cdp("Emulation.setDeviceMetricsOverride", { width, height: width < 600 ? 812 : Math.max(800, Math.round(width * 0.58)), deviceScaleFactor: 1, mobile: width < 600 });
        await browser.cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
        await open(browser, url);
        for (const f of await browser.evaluate(`(${inspect})(${width})`)) {
          const key = [name, f.rule, f.where, f.rule === "art-cut-off" ? "" : f.msg].join("|");
          if (out.has(key)) out.get(key).widths.push(width);
          else out.set(key, { page: name, ...f, widths: [width] });
        }
      }
    }
    return [...out.values()].sort((a, b) => a.level.localeCompare(b.level));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a) => !a.startsWith("-"));
  if (!target) {
    console.log("Usage: node media-check.mjs <dir|file.html|http url> [--json]");
    process.exit(args.includes("--help") ? 0 : 1);
  }
  let targets;
  if (/^https?:/.test(target)) targets = [[target, target]];
  else {
    const path = resolve(target);
    const files = statSync(path).isDirectory() ? readdirSync(path).filter((n) => /\.html$/i.test(n) && !(n === "index.html" && readdirSync(path).filter((x) => /\.html$/i.test(x)).length > 1)).sort().map((n) => join(path, n)) : [path];
    if (!files.length) throw new Error("No .html files found.");
    targets = files.map((f) => [basename(f), pathToFileURL(f).href]);
  }
  const found = await check(targets);
  const fails = found.filter((f) => f.level === "FAIL").length;
  if (args.includes("--json")) console.log(JSON.stringify({ failCount: fails, warnCount: found.length - fails, findings: found }, null, 2));
  else {
    for (const f of found) console.log(`${f.level}  ${f.rule}  ${f.page}  ${f.where}  at ${f.widths.join(", ")}px\n      ${f.msg}`);
    console.log(`recanica media-check · ${targets.length} page(s) × ${WIDTHS.length} widths · ${fails} FAIL · ${found.length - fails} WARN`);
  }
  process.exitCode = fails ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`media-check: ${err.message}`);
    process.exit(2);
  });
}
