#!/usr/bin/env node
/**
 * Recanica Visual Gate (zero dependencies, uses the installed Chrome/Edge/Brave/Chromium, or Playwright's download).
 * REQUIRED before showing work (SKILL.md §4). Renders every page at 375px and 1280px, saves screenshots,
 * measures what source code cannot show, and writes <dir>/qc/qc-evidence.json (file hashes, screenshots, findings,
 * a critique to fill). `--verify` then refuses missing, stale or unreviewed evidence.
 *
 *   FAIL qc-not-run          no browser found: nothing was checked, and that is never a pass
 *   FAIL text-contrast       text below 4.5:1 (3:1 large) against what is really behind it, photos included
 *   FAIL logo-stretched      a logo drawn more than 4% away from its file's proportions
 *   FAIL header-too-tall     phone header over 30% of the first screen
 *   FAIL header-pushed-down  header starts more than 120px from the top
 *   FAIL heading-below-fold  phone h1 starts below 70% of the first screen
 *   FAIL heading-squeezed    a heading squeezed into under half its row (4+ lines) or one word per line
 *   FAIL image-unloaded      an image that did not load (blocked host, wrong path)
 *   FAIL overflow-x          the page scrolls sideways
 *   FAIL viewport-meta-missing  no viewport meta, so a phone shows the desktop layout shrunk
 *   FAIL console-error / http-error / tap-target-too-small / drawer-contrast
 *   FAIL header-rail-mismatch / rail-drift / stacked-headline / sibling-vertical-drift   (layout discipline, craft.md)
 *   FAIL type-sizes-too-many (>8 sizes) / type-steps-too-close (2+ near-equal pairs) / heading-ratio-weak / buttons-compete / card-flat-text   (visual hierarchy, hierarchy.md)
 *   WARN focal-crowded / spacing-flat / cta-looks-like-link / 7–8 text sizes / one near-equal pair
 *   WARN first-screen-empty  a gap over 35% of the first screen with nothing in it
 *   WARN remote-image        a picture linked from another site (run with --localize)
 * Waive one rule on one page with <!-- recanica-allow: <rule> (reason) -->.
 *
 * Usage:
 *   node scripts/visual-gate.mjs <dir|file.html|http url> [--out <dir>] [--json] [--waive "<reason the user agreed>"]
 *                                [--drawer-selector <css>] [--theme-selector <css>]
 *   node scripts/visual-gate.mjs <dir> --verify [--out <dir>]     checks the evidence; exit 1 unless it is fresh, clean and reviewed
 *   node scripts/visual-gate.mjs <dir> --localize                 downloads pictures linked from other sites into <dir>/assets/img and rewrites the links
 * Exit: 0 pass · 1 findings, missing browser or bad evidence · 2 usage error
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { inflateSync } from "node:zlib";
import { habitsFor, scanHabits, stacked } from "./habit-check.mjs";
import { findBrowser, open, withBrowser } from "./mockup-export.mjs";

export const VIEWPORTS = [
  { width: 375, height: 812, mobile: true },
  { width: 1280, height: 800, mobile: false },
];
const SKIP_DIRS = new Set(["qc", "exports", "node_modules", ".git"]);

/** sha256 of every file the page depends on (not qc/ itself). */
export function hashTree(dir) {
  const out = {};
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name.startsWith(".") || SKIP_DIRS.has(e.name)) continue;
      const full = join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (statSync(full).size < 30e6) out[relative(dir, full)] = createHash("sha256").update(readFileSync(full)).digest("hex");
    }
  })(dir);
  return out;
}

/** Minimal PNG reader: 8-bit RGB or RGBA, not interlaced (what Chrome writes). */
export function decodePng(buf) {
  let pos = 8, w = 0, h = 0, type = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), kind = buf.toString("ascii", pos + 4, pos + 8);
    if (kind === "IHDR") { w = buf.readUInt32BE(pos + 8); h = buf.readUInt32BE(pos + 12); type = buf[pos + 17]; if (buf[pos + 16] !== 8 || buf[pos + 20]) throw new Error("Unsupported PNG"); }
    if (kind === "IDAT") idat.push(buf.subarray(pos + 8, pos + 8 + len));
    pos += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0;
  if (!bpp) throw new Error("Unsupported PNG colour type " + type);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[dst + x - bpp] : 0, b = y ? px[dst - stride + x] : 0, c = x >= bpp && y ? px[dst - stride + x - bpp] : 0;
      const v = raw[src + x];
      px[dst + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + (Math.abs(b - c) < Math.abs(a - c) && Math.abs(b - c) <= Math.abs(a + b - 2 * c) ? a : Math.abs(a - c) <= Math.abs(a + b - 2 * c) ? b : c) ) & 255;
      if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[dst + x] = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255; }
    }
  }
  return { w, h, bpp, px };
}

const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** Runs inside the page. Returns findings that need no pixels, plus every piece of text to be sampled. */
async function measure(vp) {
  const found = [], texts = [];
  const add = (level, rule, el, msg) => found.push({ level, rule, msg, where: el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : "") });
  const root = document.scrollingElement;
  root.style.scrollBehavior = "auto";
  const tick = () => new Promise((r) => setTimeout(r, 60));
  for (let y = 0; y < Math.min(root.scrollHeight, 40000); y += innerHeight) { scrollTo(0, y); await tick(); }
  scrollTo(0, 0);
  await tick();
  const vw = innerWidth, vh = innerHeight;
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });

  for (const e of window.__qcErrors ?? []) found.push({ level: "FAIL", rule: "console-error", where: "console", msg: String(e).slice(0, 160) });
  for (const r of performance.getEntriesByType("resource")) if (r.responseStatus >= 400) found.push({ level: "FAIL", rule: "http-error", where: "network", msg: `${r.responseStatus} ${r.name.slice(0, 120)}` });
  if (vp.mobile && vw !== vp.width) add("FAIL", "viewport-meta-missing", document.body, `A phone shows this page ${vw}px wide, not ${vp.width}px. Add <meta name="viewport" content="width=device-width, initial-scale=1">.`);
  if (root.scrollWidth > vw + 1) add("FAIL", "overflow-x", document.body, `The page is ${root.scrollWidth}px wide in a ${vw}px window, so it scrolls sideways.`);

  const header = [...document.querySelectorAll("body > header, header, [role=banner], body > nav")].find(shown);
  if (header) {
    const r = header.getBoundingClientRect();
    if (r.top > 120) add("FAIL", "header-pushed-down", header, `The header starts ${Math.round(r.top)}px from the top of the page.`);
    if (vp.mobile && r.height > vh * 0.3) add("FAIL", "header-too-tall", header, `The phone header is ${Math.round(r.height)}px, ${Math.round((r.height / vh) * 100)}% of the first screen. Collapse the menu, keep one row.`);
  }
  const h1 = [...document.querySelectorAll("h1")].find(shown);
  if (vp.mobile && h1 && h1.getBoundingClientRect().top > vh * 0.7) add("FAIL", "heading-below-fold", h1, `The main heading starts at ${Math.round(h1.getBoundingClientRect().top)}px of a ${vh}px screen. Bring it up.`);

  for (const h of document.querySelectorAll("h1,h2")) {
    if (!shown(h)) continue;
    const r = h.getBoundingClientRect(), pr = h.parentElement.getBoundingClientRect(), cs = getComputedStyle(h);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2, lines = Math.round(r.height / lh);
    const words = h.textContent.trim().split(/\s+/).length;
    if ((lines >= 4 && r.width < pr.width * 0.5) || (words >= 3 && lines >= words)) add("FAIL", "heading-squeezed", h, `“${h.textContent.trim().slice(0, 30)}” is squeezed into ${Math.round(r.width)}px (${lines} lines). Give it the room.`);
  }

  for (const img of document.images) {
    if (!shown(img)) continue;
    const src = img.currentSrc || img.src || "";
    if (img.complete && img.naturalWidth === 0) add("FAIL", "image-unloaded", img, `Did not load: ${src.slice(0, 80)}. If the host is blocked or the path is wrong the hero renders empty.`);
    else if (/^https?:/i.test(src) && !/^https?:\/\/(localhost|127\.)/.test(src)) add("WARN", "remote-image", img, `Linked from another site: ${src.slice(0, 80)}. Download it into the project (run visual-gate.mjs <dir> --localize) so it cannot disappear.`);
    const isLogo = /logo|brand/i.test([img.className, img.id, img.alt, src.slice(0, 200)].join(" ")) || (header && img === header.querySelector("img"));
    if (isLogo && img.naturalWidth && img.naturalHeight && ["fill", ""].includes(getComputedStyle(img).objectFit)) {
      const r = img.getBoundingClientRect(), natural = img.naturalWidth / img.naturalHeight, drawn = r.width / r.height;
      if (r.width > 4 && Math.abs(drawn / natural - 1) > 0.04) add("FAIL", "logo-stretched", img, `The logo is drawn ${r.width.toFixed(0)}×${r.height.toFixed(0)} but its file is ${img.naturalWidth}×${img.naturalHeight}. Set one dimension to auto.`);
    }
  }

  // Layout discipline (references/craft.md): rails, stacked headlines, drifting columns, tap targets.
  const brandEl = document.querySelector("header a, header .brand-link, header [class*='brand']");
  const hero = document.querySelector("main h1, h1");
  if (brandEl && hero) {
    const br = brandEl.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    if (br.width && hr.width && Math.abs(br.left - hr.left) > 4 && Math.abs(hr.left - (vw - hr.right)) > 24 && !hero.closest("[data-offset-rail]")) add("FAIL", "header-rail-mismatch", hero, `Header brand left=${Math.round(br.left)}px vs h1 left=${Math.round(hr.left)}px (drift ${Math.round(Math.abs(br.left - hr.left))}px > 4px).`);
  }
  if (vw >= 1024) {
    const refLeft = (brandEl || document.querySelector("header"))?.getBoundingClientRect().left ?? null;
    if (refLeft !== null) for (const h of document.querySelectorAll("main h1, main h2")) {
      const r = h.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (Math.abs(r.left - refLeft) > 16 && Math.abs(r.left - (vw - r.right)) > 24 && !h.closest("[data-offset-rail]") && r.left < vw * 0.42) add("FAIL", "rail-drift", h, `${h.tagName.toLowerCase()}("${h.textContent.trim().slice(0, 36)}") left=${Math.round(r.left)}px vs header rail=${Math.round(refLeft)}px`);
    }
    if (hero) {
      const lh = parseFloat(getComputedStyle(hero).lineHeight), lines = Math.round(hero.getBoundingClientRect().height / lh);
      if (lh > 0 && lines >= 4) add("FAIL", "stacked-headline", hero, `Hero <h1> wraps to ${lines} lines (target <= 3 lines on desktop).`);
    }
    for (const row of document.querySelectorAll("main section *")) {
      const d = getComputedStyle(row).display;
      if (d !== "grid" && d !== "flex") continue;
      const kids = [...row.children].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
      if (kids.length !== 2) continue;
      const rr = row.getBoundingClientRect(), a = kids[0].getBoundingClientRect(), b = kids[1].getBoundingClientRect();
      if (b.left >= a.right - 4 && b.top - rr.top > 90 && a.top - rr.top < 24 && kids[1].querySelector("p, a, button") && !kids[1].querySelector("svg, img, canvas")) add("FAIL", "sibling-vertical-drift", kids[1], `Right text column drops ${Math.round(b.top - rr.top)}px below the row top beside its sibling.`);
    }
  }
  if (vw <= 480) for (const el of document.querySelectorAll("header button, header a, nav button, nav a")) {
    const r = el.getBoundingClientRect();
    if (r.width && r.height && (r.height < 44 || r.width < 44)) add("FAIL", "tap-target-too-small", el, `${el.tagName.toLowerCase()}("${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 20)}") is ${Math.round(r.width)}×${Math.round(r.height)}, under 44px.`);
  }

  // Visual hierarchy (references/hierarchy.md): a scale, a clear heading step, one primary action, cards with emphasis, rhythm.
  {
    const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
    const items = [];
    for (const el of document.querySelectorAll("body *")) {
      if (!shown(el) || el.closest("svg,script,style,[aria-hidden=true]")) continue;
      const t = ownText(el);
      if (t.length < 2) continue;
      const cs = getComputedStyle(el);
      items.push({ el, chars: t.length, size: parseFloat(cs.fontSize), weight: parseInt(cs.fontWeight), color: cs.color, tag: el.tagName });
    }
    const bySize = new Map();
    for (const i of items) bySize.set(Math.round(i.size), (bySize.get(Math.round(i.size)) ?? 0) + i.chars);
    const sizes = [...bySize].filter(([, c]) => c >= 20).map(([z]) => z).sort((a, b) => a - b);
    if (sizes.length > 8) add("FAIL", "type-sizes-too-many", document.body, `${sizes.length} different text sizes (${sizes.join(", ")}px). Keep a scale of 3 to 6 steps.`);
    else if (sizes.length > 6) add("WARN", "type-sizes-too-many", document.body, `${sizes.length} text sizes (${sizes.join(", ")}px). 3 to 6 steps read as a scale.`);
    const close = [];
    for (let k = 1; k < sizes.length; k++) if (sizes[k - 1] >= 14 && sizes[k] / sizes[k - 1] < 1.15) close.push(`${sizes[k - 1]}/${sizes[k]}`);
    if (close.length >= 2) add("FAIL", "type-steps-too-close", document.body, `Sizes ${close.join(", ")}px are almost the same, so they read as a mistake, not a step. Merge them or separate by 1.25× or more.`);
    else if (close.length === 1) add("WARN", "type-steps-too-close", document.body, `Sizes ${close[0]}px are almost the same. Merge them or separate by 1.25× or more.`);

    const bodyItems = items.filter((i) => !/^H[1-6]$/.test(i.tag) && !i.el.closest("h1,h2,h3,h4,h5,h6,button,nav,header,footer,a"));
    const bodyBySize = new Map();
    for (const i of bodyItems) bodyBySize.set(Math.round(i.size), (bodyBySize.get(Math.round(i.size)) ?? 0) + i.chars);
    const body = [...bodyBySize].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (body) {
      const hh = (tag) => items.find((i) => i.tag === tag);
      const h1i = hh("H1"), h2i = hh("H2");
      if (h1i && h1i.size / body < (vp.mobile ? 1.4 : 1.6)) add("FAIL", "heading-ratio-weak", h1i.el, `The main heading is ${h1i.size.toFixed(0)}px against ${body}px text (${(h1i.size / body).toFixed(2)}×). Make it at least ${vp.mobile ? "1.4" : "1.6"}×, so it clearly leads.`);
      if (h2i && h2i.size / body < 1.25 && h2i.weight - 400 < 200) add("FAIL", "heading-ratio-weak", h2i.el, `Section headings are ${h2i.size.toFixed(0)}px and weight ${h2i.weight} against ${body}px text. Make them larger or clearly heavier.`);
    }

    // Buttons: solid-filled, readable as a button, distinct labels in one section compete.
    const pageBg = (el) => { for (let p = el; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (!/rgba?\([^)]*,\s*0\)$|^transparent$/.test(c)) return c; } return "rgb(255, 255, 255)"; };
    const solid = [...document.querySelectorAll("a, button, [role=button]")].filter((b) => {
      if (!shown(b) || b.closest("nav,[role=navigation]") || ownText(b).length + (b.textContent || "").trim().length === 0) return false;
      const cs = getComputedStyle(b), bg = cs.backgroundColor;
      return !/rgba?\([^)]*,\s*0\)$|^transparent$/.test(bg) && bg !== pageBg(b.parentElement) && b.getBoundingClientRect().height >= 28;
    });
    const sectionOf = (b) => b.closest("section, header, main > *, footer") ?? document.body;
    // A button repeated in sibling blocks (one per branch, level or plan) is one action offered several times, not competition.
    const repeated = (b) => { for (let p = b.parentElement; p && p !== sectionOf(b); p = p.parentElement) { const sibs = [...(p.parentElement?.children ?? [])].filter((x) => x !== p && x.tagName === p.tagName && x.className === p.className); if (sibs.some((x) => solid.some((o) => x.contains(o)))) return true; } return false; };
    const groups = new Map();
    for (const b of solid.filter((x) => (x.textContent || "").trim().length >= 3 && !x.hasAttribute("aria-pressed") && !x.closest("[role=radiogroup],[role=tablist]") && !repeated(x))) { const k = sectionOf(b); groups.set(k, [...(groups.get(k) ?? []), b]); }
    for (const [sec, list] of groups) {
      const labels = new Map();
      for (const b of list) labels.set((b.textContent || "").trim().toLowerCase().replace(/\s+/g, " "), getComputedStyle(b).backgroundColor);
      const byColour = new Map();
      for (const [label, bg] of labels) byColour.set(bg, [...(byColour.get(bg) ?? []), label]);
      for (const [, names] of byColour) if (names.length >= 2 && !sec.matches("footer")) { add("FAIL", "buttons-compete", sec, `Buttons “${names.slice(0, 3).join("”, “")}” share one solid style in the same section, so nothing is the main action. Keep one filled; make the others outlined or plain.`); break; }
    }
    const cta = [...document.querySelectorAll("main a, main button, header a, header button")].find((b) => shown(b) && /(^|[\s_-])(btn|button|cta|primary)([\s_-]|$)/i.test(b.getAttribute("class") ?? ""));
    if (cta && !solid.length) { const cs = getComputedStyle(cta); if (/rgba?\([^)]*,\s*0\)$|^transparent$/.test(cs.backgroundColor) && parseFloat(cs.borderTopWidth) === 0) add("WARN", "cta-looks-like-link", cta, `The main action “${(cta.textContent || "").trim().slice(0, 24)}” has no fill or border, so it reads as a link. Give it weight.`); }

    // Cards whose text is all one style cannot be scanned.
    const cardLike = (el) => { const cs = getComputedStyle(el); return el !== document.body && (parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== "none" || (cs.backgroundColor !== pageBg(el.parentElement) && !/rgba?\([^)]*,\s*0\)$|^transparent$/.test(cs.backgroundColor))) && parseFloat(cs.borderRadius) > 0; };
    const seenCards = new Set();
    for (const el of document.querySelectorAll("main article, main li, main div, main section > *")) {
      if (!shown(el) || !cardLike(el) || [...el.querySelectorAll("*")].some((d) => d !== el && cardLike(d) && d.getBoundingClientRect().width > el.getBoundingClientRect().width * 0.5)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.width > vw * 0.7 || r.height < 60) continue;
      const parts = [...el.querySelectorAll("*")].filter((d) => shown(d) && ownText(d).length >= 2 && !d.closest("svg,button,a[class*=btn]"));
      const total = parts.reduce((n, d) => n + ownText(d).length, 0);
      const styles = new Set(parts.map((d) => { const c = getComputedStyle(d); return Math.round(parseFloat(c.fontSize)) + "|" + c.fontWeight + "|" + c.color; }));
      const lines = parts.reduce((n, d) => n + Math.max(1, Math.round(d.getBoundingClientRect().height / (parseFloat(getComputedStyle(d).lineHeight) || parseFloat(getComputedStyle(d).fontSize) * 1.3))), 0);
      if (total >= 60 && lines >= 3 && styles.size === 1) {
        const key = el.className + "|" + total;
        if (!seenCards.has(el.className)) { seenCards.add(el.className); add("FAIL", "card-flat-text", el, `A card holds ${lines} lines of text in one size, weight and colour (“${ownText(parts[0]).slice(0, 30)}…”). Give it a title and make the key fact (price, time) stand out.`); }
      }
    }
  }

  // Quality (references/quality.md): what this kind of content needs, found by shape, not by taste.
  const sections = [];
  {
    const transparent = (c) => /rgba?\([^)]*,\s*0\)$|^transparent$/.test(c);
    const bgOf = (el) => { for (let p = el; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (!transparent(c)) return c; } return "rgb(255, 255, 255)"; };
    const secEls = (() => {
      const found = [...document.querySelectorAll("main > section, main > div > section, main > article, body > section")].filter((e) => shown(e) && e.getBoundingClientRect().height >= 60);
      if (found.length) return found.slice(0, 12);
      const main = document.querySelector("main");
      return main && shown(main) ? [main] : [];
    })();
    secEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const heading = (el.querySelector("h1,h2,h3")?.textContent ?? el.getAttribute("aria-label") ?? "").trim().replace(/\s+/g, " ").slice(0, 60) || "(no heading)";
      sections.push({ heading, top: Math.round(r.top + scrollY), height: Math.round(r.height) });
    });
    const sectionOf = (el) => secEls.find((s) => s.contains(el)) ?? document.body;
    const buttonLike = (a) => {
      const cs = getComputedStyle(a), r = a.getBoundingClientRect();
      const filled = !transparent(cs.backgroundColor) && cs.backgroundColor !== bgOf(a.parentElement);
      const outlined = parseFloat(cs.borderTopWidth) >= 1 && cs.borderTopStyle !== "none";
      return (filled || outlined) && r.height >= 36;
    };
    // (2) The action a visitor came for is a plain link.
    const ACTION_HREF = /^(tel:|mailto:|sms:)|wa\.me|whatsapp|maps\.|google\.[a-z.]+\/maps|goo\.gl\/maps|\/maps/i;
    const ACTION_TEXT = /^(whatsapp|call|text us|directions|get directions|book|register|enrol|enroll|sign up|apply|buy|order|reserve|enquire|contact)\b/i;
    const actions = [...document.querySelectorAll("main a, main button")].filter((a) => {
      if (!shown(a) || a.closest("nav,header,footer")) return false;
      const t = (a.textContent || "").trim();
      if (t.length < 2 || t.length > 40) return false;
      if (!ACTION_HREF.test(a.getAttribute("href") ?? "") && !ACTION_TEXT.test(t)) return false;
      const host = a.closest("p,li,dd");
      return !(host && (host.textContent || "").trim().length > t.length + 60); // a link inside a sentence is just a link
    });
    const bySection = new Map();
    for (const a of actions) bySection.set(sectionOf(a), [...(bySection.get(sectionOf(a)) ?? []), a]);
    for (const [sec, list] of bySection) if (!list.some(buttonLike)) add("FAIL", "action-is-link", list[0], `The actions in this section (“${list.slice(0, 3).map((a) => a.textContent.trim().slice(0, 20)).join("”, “")}”) are plain links. The thing a visitor came to do needs a real button: filled for the main one, outlined for the others.`);
    // (4) A place with no map, picture or pin.
    for (const sec of secEls) {
      const text = sec.innerText ?? "";
      const head = (sec.querySelector("h1,h2,h3")?.textContent ?? "") + " " + (sec.id ?? "") + " " + (sec.className ?? "");
      const isPlace = /(find us|visit|branch|location|where (?:we|to)|our (?:address|studio|shop|clinic|school)|directions)/i.test(head) && (/\b(jalan|jln|street|road|avenue|lorong|taman|level \d|floor)\b|\b\d{5}\b/i.test(text) || sec.querySelector("a[href*='maps']"));
      if (!isPlace) continue;
      const visual = [...sec.querySelectorAll("iframe,img,video,canvas,svg,picture,[class*=map i],[style*='background-image']")].some((v) => { const r = v.getBoundingClientRect(); return shown(v) && r.width >= 120 && r.height >= 80; }) || (getComputedStyle(sec).backgroundImage !== "none");
      if (!visual) add("FAIL", "location-no-visual", sec, `“${(sec.querySelector("h1,h2,h3")?.textContent ?? "Location").trim().slice(0, 30)}” gives an address with no map, photo of the place, or pin. Parents picture a place from a picture. Add one.`);
    }
    // (4) Key information that breaks badly across lines.
    const KEY = /(\bjalan\b|\bjln\b|\bstreet\b|\broad\b|\bavenue\b|\b\d{5}\b|\bRM\s?\d|\b\d{1,2}[:.]\d{2}\s?(?:am|pm)?\b|\+?\d[\d\s-]{8,}\d)/i;
    const seenInfo = new Set();
    for (const el of document.querySelectorAll("main p, main dd, main li, main address, main div, main span")) {
      if (!shown(el) || el.children.length > 3) continue;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3);
      const text = own.map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
      if (text.length < 12 || !KEY.test(text) || seenInfo.has(text)) continue;
      const lines = [];
      for (const node of own) {
        const re = /\S+/g;
        for (let m; (m = re.exec(node.textContent)); ) {
          const range = document.createRange();
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const q = range.getClientRects()[0];
          if (!q) continue;
          const y = Math.round(q.top / 4);
          if (!lines.length || lines.at(-1).y !== y) lines.push({ y, words: [] });
          lines.at(-1).words.push(m[0]);
        }
      }
      if (lines.length < 2) continue;
      const last = lines.at(-1).words, prev = lines.at(-2).words;
      const orphan = last.length === 1;
      const splitName = /^[A-Z][a-z]+$/.test(prev.at(-1)) && /^[A-Z][a-z]+$/.test(last[0]) && !/[,.;:]$/.test(prev.at(-1)) && last.length <= 2;
      if (orphan || splitName) { seenInfo.add(text); add("FAIL", "info-orphan", el, `Key information breaks badly: “…${prev.slice(-2).join(" ")} / ${last.join(" ")}”. ${orphan ? "One word is left alone on the last line" : "A name is split across lines"}; widen the block, use text-wrap: balance, or put the parts on lines of their own.`); }
    }
    // (4) Repeated blocks side by side (branches, plans): hours scope, and text that strays off their grid.
    const columnBlocks = (sec) => [...sec.querySelectorAll("*")].filter((e) => shown(e) && e.children.length >= 2 && e.getBoundingClientRect().height > 60).flatMap((p) => { const sibs = [...p.children].filter((c) => shown(c) && c.textContent.trim().length >= 80); const cls = new Map(); sibs.forEach((c) => cls.set(c.tagName + "." + c.className, [...(cls.get(c.tagName + "." + c.className) ?? []), c])); return [...cls.values()].filter((v) => v.length >= 2); })[0];
    for (const sec of secEls) {
      const blocks = columnBlocks(sec);
      if (!blocks) continue;
      const HOURS = /\b(?:open|hours|mon|tue|wed|thu|fri|sat|sun)[a-z]*\b[^.]{0,80}\d{1,2}[:.]\d{2}/i;
      if (!blocks.some((b) => HOURS.test(b.textContent))) {
        const outside = [...sec.querySelectorAll("p,small,span,div,dd,li")].find((e) => shown(e) && e.children.length === 0 && HOURS.test(e.textContent) && !blocks.some((b) => b.contains(e)));
        if (outside) add("WARN", "hours-scope-unclear", outside, `“${outside.textContent.trim().slice(0, 40)}…” sits outside the ${blocks.length} blocks above or beside it. Do the hours apply to all of them? Say so (“Both branches:”), or put them in each.`);
      }
      // Text under side-by-side columns that crosses the gutter and stops mid-column: it follows neither column nor the full width.
      const rs = blocks.map((b) => b.getBoundingClientRect());
      const side = rs.filter((r) => Math.abs(r.top - rs[0].top) < 12);
      if (side.length < 2) continue;
      const left = Math.min(...side.map((r) => r.left)), right = Math.max(...side.map((r) => r.right));
      const firstRight = Math.min(...side.map((r) => r.right)), bottom = Math.max(...side.map((r) => r.bottom));
      for (const e of sec.querySelectorAll("p,small,span,div,dd,li")) {
        if (!shown(e) || blocks.some((b) => b.contains(e))) continue;
        const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own.length) continue;
        const range = document.createRange(), qs = [];
        for (const n of own) { range.selectNodeContents(n); for (const q of range.getClientRects()) if (q.width > 1) qs.push(q); }
        if (!qs.length) continue;
        const top = Math.min(...qs.map((q) => q.top)), l = Math.min(...qs.map((q) => q.left)), r = Math.max(...qs.map((q) => q.right));
        if (top < bottom - 2 || top > bottom + 160) continue;
        const centered = getComputedStyle(e).textAlign === "center" && Math.abs((l + r) / 2 - (left + right) / 2) < 12;
        const crosses = l < firstRight - 4 && r > firstRight + 8 && r < right - 24;
        if (crosses && !centered) add("FAIL", "grid-stray-text", e, `“${e.textContent.trim().slice(0, 40)}…” runs across the gap between the columns above and stops in the middle of the last one, so it lines up with nothing. Put it inside the column it belongs to, or make it full width, or give it a band of its own.`);
      }
    }
  }

  // Everything in the first screen, for the empty-gap test, and all text for the contrast pass.
  const boxes = [];
  for (const el of document.querySelectorAll("body *")) {
    if (!shown(el) || el.closest("svg,script,style")) continue;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own && !/^(BUTTON|INPUT|IMG|VIDEO|SELECT|TEXTAREA)$/.test(el.tagName)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.top <= vh && !(el.tagName === "IMG" && r.height > vh * 0.5)) boxes.push([Math.max(0, r.top), Math.min(vh, r.bottom)]);
    if (!own || el.closest("[aria-hidden=true],[disabled]")) continue;
    const cs = getComputedStyle(el);
    let opacity = 1;
    for (let p = el; p; p = p.parentElement) opacity *= parseFloat(getComputedStyle(p).opacity);
    const range = document.createRange(), rects = [];
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { range.selectNodeContents(n); for (const q of range.getClientRects()) if (q.width > 1 && q.height > 1) rects.push([q.left, q.top + scrollY, q.width, q.height]); }
    if (rects.length) texts.push({ rects, color: cs.color, opacity, size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight) >= 700, text: el.textContent.trim().slice(0, 40), where: el.tagName.toLowerCase() + (el.classList[0] ? "." + el.classList[0] : "") });
  }
  boxes.sort((a, b) => a[0] - b[0]);
  let edge = 0, gap = 0;
  for (const [t, b] of boxes) { gap = Math.max(gap, t - edge); edge = Math.max(edge, b); }
  gap = Math.max(gap, vh - edge);
  if (gap > vh * 0.35) add("WARN", "first-screen-empty", document.body, `A ${Math.round(gap)}px stretch of the first screen (${Math.round((gap / vh) * 100)}%) holds nothing. Is it deliberate?`);
  // Focal crowding and spacing rhythm (warnings: both need judgement).
  {
    const sizesAll = [...document.querySelectorAll("p, li, dd, span, div")].filter((e) => shown(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 40));
    const baseSize = sizesAll.length ? parseFloat(getComputedStyle(sizesAll[0]).fontSize) : 16;
    const loud = [...document.querySelectorAll("h1,h2,h3,a,button,img,video,[role=button]")].filter((e) => {
      if (!shown(e) || e.closest("nav,header,footer")) return false;
      const r = e.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0 || r.width < 2) return false;
      const cs = getComputedStyle(e);
      if (/^H[1-3]$/.test(e.tagName)) return parseFloat(cs.fontSize) >= baseSize * 1.8;
      if (/^(IMG|VIDEO)$/.test(e.tagName)) return r.width * r.height > innerWidth * vh * 0.25;
      return !/rgba?\([^)]*,\s*0\)$|^transparent$/.test(cs.backgroundColor) && r.height >= 28;
    });
    if (loud.length > 4) add("WARN", "focal-crowded", document.body, `${loud.length} loud things compete on the first screen (big headings, filled buttons, large pictures). Pick one to lead and quiet the rest.`);
    const secs = [...document.querySelectorAll("main > section, main > div > section")].filter(shown);
    const inner = [], outer = [];
    secs.forEach((sec, k) => {
      const wrap = sec.children.length === 1 ? sec.children[0] : sec;
      const kids = [...wrap.children].filter(shown);
      for (let j = 1; j < kids.length; j++) inner.push(kids[j].getBoundingClientRect().top - kids[j - 1].getBoundingClientRect().bottom);
      const next = secs[k + 1];
      if (next) outer.push(next.getBoundingClientRect().top - sec.getBoundingClientRect().bottom + parseFloat(getComputedStyle(sec).paddingBottom) + parseFloat(getComputedStyle(next).paddingTop));
    });
    const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    if (inner.length >= 3 && outer.length >= 2 && med(outer) < 1.5 * Math.max(med(inner), 8)) add("WARN", "spacing-flat", document.body, `Space between sections (~${Math.round(med(outer))}px) is barely more than space inside them (~${Math.round(med(inner))}px), so groups blur together. Make gaps between groups at least 2× the gaps within.`);
  }
  return { found, texts: texts.slice(0, 400), sections };
}

/** Collects the text of the page (drawer open, theme toggled…) so the contrast pass can run again on that state. */
async function collectTexts() {
  const texts = [];
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  for (const el of document.querySelectorAll("body *")) {
    if (!shown(el) || el.closest("svg,script,style,[aria-hidden=true],[disabled]")) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(el);
    let opacity = 1;
    for (let p = el; p; p = p.parentElement) opacity *= parseFloat(getComputedStyle(p).opacity);
    const range = document.createRange(), rects = [];
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { range.selectNodeContents(n); for (const q of range.getClientRects()) if (q.width > 1 && q.height > 1) rects.push([q.left, q.top + scrollY, q.width, q.height]); }
    if (rects.length) texts.push({ rects, color: cs.color, opacity, size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight) >= 700, text: el.textContent.trim().slice(0, 40), where: el.tagName.toLowerCase() + (el.classList[0] ? "." + el.classList[0] : "") });
  }
  return texts.slice(0, 400);
}

const TEXTLESS = "*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}svg text{fill:transparent!important}::placeholder{color:transparent!important}";
const HOOK = "window.__qcErrors=[];const ce=console.error;console.error=function(){window.__qcErrors.push([...arguments].join(' '));ce.apply(console,arguments)};addEventListener('error',e=>window.__qcErrors.push(e.message||'error'));addEventListener('unhandledrejection',e=>window.__qcErrors.push('unhandled rejection: '+(e.reason&&e.reason.message||e.reason)));";

function contrastFindings(texts, shot, rule = "text-contrast") {
  const out = [];
  const parse = (c) => { const m = c.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,/]+([\d.]+))?/); return m ? { rgb: [+m[1], +m[2], +m[3]], a: m[4] === undefined ? 1 : +m[4] } : null; };
  for (const t of texts) {
    const fg = parse(t.color);
    if (!fg) continue;
    const alpha = fg.a * t.opacity, ratios = [];
    for (const [x, y, w, h] of t.rects) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const px = Math.round(x + ((i + 0.5) / 5) * w), py = Math.round(y + ((j + 0.5) / 3) * h);
      if (px < 0 || px >= shot.w || py < 0 || py >= shot.h) continue;
      const o = (py * shot.w + px) * shot.bpp, bg = [shot.px[o], shot.px[o + 1], shot.px[o + 2]];
      ratios.push(ratio(fg.rgb.map((c, k) => Math.round(alpha * c + (1 - alpha) * bg[k])), bg));
    }
    if (ratios.length < 3) continue;
    ratios.sort((a, b) => a - b);
    const worst = ratios[Math.floor(ratios.length * 0.15)];
    const need = t.size >= 24 || (t.size >= 18.66 && t.bold) ? 3 : 4.5;
    if (worst < need - 0.05) out.push({ level: "FAIL", rule, where: t.where, msg: `“${t.text}” is ${worst.toFixed(1)}:1 against what is behind it (needs ${need}:1). Darken the text, lighten the ground, or add a scrim behind it.` });
  }
  return out;
}

/** Texts made invisible, so the pixels under them are what the reader's eye gets. */
async function pixelsBehindText(browser, width, height) {
  await browser.evaluate(`(() => { const s = document.createElement("style"); s.id = "qc-textless"; s.textContent = ${JSON.stringify(TEXTLESS)}; document.head.append(s); })()`);
  const bare = await browser.cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(height, 7000), scale: 1 } });
  await browser.evaluate(`document.getElementById("qc-textless")?.remove()`);
  return decodePng(Buffer.from(bare.data, "base64"));
}

/** Adds a finding to a page. A rule can be waived in the page with <!-- recanica-allow: rule (written reason) -->; the reason is kept in the evidence and shown to the person. */
export function addFinding(page, src, f, width) {
  const m = src.match(new RegExp(`recanica-allow:\\s*${f.rule}\\s*\\(([^)]*)\\)`, "i"));
  if (m && m[1].trim().length >= 15) {
    if (!page.waived.some((w) => w.rule === f.rule && w.where === f.where)) page.waived.push({ rule: f.rule, where: f.where, reason: m[1].trim() });
    return;
  }
  if (m) f = { ...f, msg: f.msg + " (A waiver needs a written reason of at least 15 characters.)" };
  const same = page.findings.find((p) => p.rule === f.rule && p.where === f.where && p.msg === f.msg);
  const widths = width === undefined ? [] : [width];
  if (same) { for (const w of widths) if (!same.widths.includes(w)) same.widths.push(w); } else page.findings.push({ ...f, widths });
}

export async function run(targets, outDir, { drawerSelector, themeSelector } = {}) {
  const results = [];
  await withBrowser(async (browser) => {
    await browser.cdp("Page.addScriptToEvaluateOnNewDocument", { source: HOOK });
    for (const [name, url, file] of targets) {
      const src = file ? readFileSync(file, "utf8") : "";
      const page = { page: name, shots: {}, findings: [] };
      const stem = basename(name, extname(name)).replace(/[^\w-]+/g, "_") || "page";
      page.waived = [];
      page.sections = [];
      const record = (found, width) => { for (const f of found) addFinding(page, src, f, width); };
      for (const vp of VIEWPORTS) {
        await browser.cdp("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
        await browser.cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
        await open(browser, url);
        const { found, texts, sections } = await browser.evaluate(`(${measure})(${JSON.stringify(vp)})`);
        const save = async (suffix, params) => {
          const data = await browser.cdp("Page.captureScreenshot", { format: "png", ...params });
          const path = join(outDir, `${stem}-${vp.width}-${suffix}.png`);
          writeFileSync(path, Buffer.from(data.data, "base64"));
          return relative(dirname(outDir), path);
        };
        const shots = { fold: await save("fold", {}) };
        const height = await browser.evaluate("Math.min(document.scrollingElement.scrollHeight, 16000)");
        shots.full = await save("full", { captureBeyondViewport: true, clip: { x: 0, y: 0, width: vp.width, height, scale: vp.width > 600 ? 0.5 : 0.6 } });
        found.push(...contrastFindings(texts, await pixelsBehindText(browser, vp.width, height)));
        // Phone only: open the menu, then toggle the theme and open it again; look and measure each state.
        if (vp.mobile) {
          const states = [["drawer-default", null], ["drawer-toggled", themeSelector]];
          for (const [label, toggle] of states) {
            const opened = await browser.evaluate(`(async () => {
              const q = (s) => { try { return [...document.querySelectorAll(s)].find((e) => e.checkVisibility()); } catch { return null; } };
              if (${JSON.stringify(Boolean(toggle))}) { const t = q(${JSON.stringify(toggle ?? "")}); if (!t) return false; t.click(); await new Promise((r) => setTimeout(r, 150)); }
              const d = q(${JSON.stringify(drawerSelector)}); if (!d) return false; d.click(); await new Promise((r) => setTimeout(r, 250)); return true; })()`);
            if (!opened) break;
            shots[label] = await save(label, {});
            const drawerTexts = await browser.evaluate(`(${collectTexts})()`);
            found.push(...contrastFindings(drawerTexts, await pixelsBehindText(browser, vp.width, vp.height), "drawer-contrast"));
            await browser.evaluate(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
          }
        }
        sections.forEach((sec, k) => { page.sections[k] ??= { id: `${stem}#${k + 1}`, heading: sec.heading, shots: {} }; });
        for (const [k, sec] of sections.entries()) {
          const data = await browser.cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: Math.max(0, sec.top), width: vp.width, height: Math.max(40, Math.min(sec.height, 1600)), scale: vp.width > 600 ? 0.5 : 0.6 } });
          const path = join(outDir, `${stem}-${vp.width}-sec${k + 1}.png`);
          writeFileSync(path, Buffer.from(data.data, "base64"));
          page.sections[k].shots[vp.width] = relative(dirname(outDir), path);
        }
        page.shots[vp.width] = shots;
        record(found, vp.width);
      }
      results.push(page);
    }
  });
  return results;
}

function listPages(path) {
  if (!statSync(path).isDirectory()) return [path];
  const all = readdirSync(path).filter((n) => /\.html$/i.test(n)).sort();
  return all.filter((n) => !(n === "index.html" && all.length > 1)).map((n) => join(path, n));
}

/** --localize: pictures linked from other sites become files in the project, so a blocked host cannot empty a hero. */
export async function localize(base) {
  const saved = [], failed = [];
  const dir = join(base, "assets", "img");
  const cache = new Map();
  const files = [];
  (function walk(d) { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith(".") || SKIP_DIRS.has(e.name) || e.name === "assets") continue; const f = join(d, e.name); e.isDirectory() ? walk(f) : /\.(html|css)$/i.test(e.name) && files.push(f); } })(base);
  for (const file of files) {
    let text = readFileSync(file, "utf8"), changed = false;
    for (const m of [...text.matchAll(/https?:\/\/[^\s"'()<>]+\.(?:jpe?g|png|webp|avif|gif|svg)(?:\?[^\s"'()<>]*)?|https?:\/\/images\.unsplash\.com\/[^\s"'()<>]+/gi)]) {
      const url = m[0];
      if (!cache.has(url)) {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(String(res.status));
          const type = res.headers.get("content-type") ?? "";
          const ext = ({ "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif", "image/gif": ".gif", "image/svg+xml": ".svg" })[type.split(";")[0]] ?? (extname(new URL(url).pathname) || ".jpg");
          mkdirSync(dir, { recursive: true });
          const name = createHash("sha1").update(url).digest("hex").slice(0, 10) + ext;
          writeFileSync(join(dir, name), Buffer.from(await res.arrayBuffer()));
          cache.set(url, name);
          saved.push(`${url.slice(0, 70)} → assets/img/${name}`);
        } catch (err) { cache.set(url, null); failed.push(`${url.slice(0, 80)} (${err.message})`); }
      }
      const name = cache.get(url);
      if (name) { text = text.split(url).join(relative(dirname(file), join(dir, name)).split(sep).join("/")); changed = true; }
    }
    if (changed) writeFileSync(file, text);
  }
  return { saved, failed };
}

/** --verify: the evidence must exist, be fresh, be clean and carry a real critique. */
export function verify(evidencePath, base) {
  const problems = [], notes = [];
  if (!existsSync(evidencePath)) return { ok: false, problems: [{ rule: "qc-not-run", msg: `No ${evidencePath}. Run visual-gate.mjs on the target first.` }], notes };
  const ev = JSON.parse(readFileSync(evidencePath, "utf8"));
  if (ev.status === "not-run") {
    if (ev.waiver?.reason) notes.push(`WAIVED by the user: ${ev.waiver.reason}. Say plainly in the reply that nothing was rendered.`);
    else problems.push({ rule: "qc-not-run", msg: "The gate could not run (no browser). Fix that, or get the user's agreement to waive." });
    return { ok: !problems.length, problems, notes, ev };
  }
  if (base) {
    const now = hashTree(base);
    const changed = [...new Set([...Object.keys(now), ...Object.keys(ev.files ?? {})])].filter((f) => now[f] !== ev.files?.[f]);
    if (changed.length) problems.push({ rule: "qc-stale", msg: `Files changed after the last gate run (${changed.slice(0, 4).join(", ")}${changed.length > 4 ? ", …" : ""}). Re-run visual-gate.mjs and look again.` });
  }
  const shots = [];
  for (const p of ev.pages ?? []) {
    for (const w of ev.viewports ?? []) {
      const s = p.shots?.[w];
      if (!s?.fold || !s?.full) problems.push({ rule: "qc-missing-shots", msg: `${p.page} has no screenshots at ${w}px.` });
      else for (const f of Object.values(s)) { shots.push(join(dirname(evidencePath), "..", f)); if (!existsSync(join(dirname(evidencePath), "..", f))) problems.push({ rule: "qc-missing-shots", msg: `${f} is missing.` }); }
    }
    for (const f of p.findings ?? []) if (f.level === "FAIL") problems.push({ rule: f.rule, msg: `${p.page} · ${f.where} · ${f.msg}` });
  }
  const items = ev.critique?.items ?? [];
  const good = items.filter((i) => i && String(i.weakness ?? "").trim().length >= 10 && ["fixed", "justified"].includes(i.status) && String(i.note ?? "").trim().length >= 5);
  if (ev.critique?.runId !== ev.runId || good.length < 3) problems.push({ rule: "qc-critique-missing", msg: `The critique needs at least 3 items {weakness, status: fixed|justified, note} for this run (has ${good.length}). Look at every screenshot first.` });
  // Section rubric: every section scored, the weak ones fixed or justified, the worst three shown to the person.
  const rubric = new Map((ev.rubric ?? []).map((r) => [r.section, r]));
  const scored = [];
  for (const p of ev.pages ?? []) for (const sec of p.sections ?? []) {
    const r = rubric.get(sec.id);
    const keys = ["answers", "hierarchy", "fresh", "fit"];
    if (!r || !keys.every((k) => Number.isInteger(r[k]) && r[k] >= 0 && r[k] <= 2)) { problems.push({ rule: "qc-rubric-missing", msg: `Section ${sec.id} (“${sec.heading}”) has no valid score. Give answers, hierarchy, fresh and fit each 0–2.` }); continue; }
    const total = keys.reduce((n, k) => n + r[k], 0);
    scored.push({ id: sec.id, heading: sec.heading, total, shots: sec.shots, justified: r.justified });
    if ((keys.some((k) => r[k] === 0) || total < 6) && String(r.justified ?? "").trim().length < 20) problems.push({ rule: "qc-weak-section", msg: `Section ${sec.id} (“${sec.heading}”) scores ${total}/8${keys.some((k) => r[k] === 0) ? " with a 0" : ""}. Fix it and re-run, or give a justified reason of 20+ characters.` });
  }
  scored.sort((a, b) => a.total - b.total);
  const worst = scored.slice(0, 3).flatMap((x) => Object.values(x.shots ?? {}).map((f) => join(dirname(evidencePath), "..", f)));
  for (const x of scored.slice(0, 3)) notes.push(`WORST ${x.total}/8  ${x.id} “${x.heading}”${x.justified ? ` — justified: ${x.justified}` : ""}`);
  for (const p of ev.pages ?? []) for (const w of p.waived ?? []) notes.push(`OVERRIDDEN ${p.page} · ${w.rule} · ${w.where} — “${w.reason}”`);
  return { ok: !problems.length, problems, notes, ev, shots, worst };
}

async function main() {
  const args = process.argv.slice(2);
  const valued = ["--out", "--waive", "--drawer-selector", "--theme-selector"];
  const target = args.find((a, i) => !a.startsWith("-") && !valued.includes(args[i - 1]));
  if (args.includes("--help") || !target) {
    console.log('Usage: node visual-gate.mjs <dir|file.html|http url> [--out <dir>] [--json] [--waive "<reason>"] [--drawer-selector <css>] [--theme-selector <css>]\n       node visual-gate.mjs <dir> --verify [--out <dir>]');
    process.exit(args.includes("--help") ? 0 : 2);
  }
  const flag = (n, d = null) => (args.includes(n) && args[args.indexOf(n) + 1] ? args[args.indexOf(n) + 1] : d);
  const isUrl = /^https?:/i.test(target);
  const root = isUrl ? null : resolve(target), base = isUrl ? null : statSync(root).isDirectory() ? root : dirname(root);
  const outDir = resolve(flag("--out", isUrl ? "visual-gate-out" : join(base, "qc")));
  const evidencePath = join(outDir, "qc-evidence.json");

  if (args.includes("--localize")) {
    if (isUrl) { console.error("visual-gate: --localize needs a folder."); process.exit(2); }
    const { saved, failed } = await localize(base);
    for (const f of saved) console.log(`SAVED   ${f}`);
    for (const f of failed) console.log(`FAILED  ${f}`);
    console.log(`visual-gate localize · ${saved.length} saved · ${failed.length} failed${failed.length ? " (blocked host? download them yourself, or leave a [NEED REAL] slot)" : ""}`);
    process.exit(failed.length ? 1 : 0);
  }

  if (args.includes("--verify")) {
    const v = verify(evidencePath, base);
    for (const n of v.notes) console.log(`NOTE  ${n}`);
    for (const p of v.problems) console.log(`FAIL  [${p.rule}] ${p.msg}`);
    if (v.ok) console.log(`visual-gate verify · PASS · attach these screenshots to your reply:\n  ${(v.shots ?? []).map((s) => resolve(s)).join("\n  ")}\nShow the person the worst three sections, and every OVERRIDDEN line above (they are overrides with a written reason):\n  ${(v.worst ?? []).map((s) => resolve(s)).join("\n  ")}`);
    else console.log("visual-gate verify · FAIL · do not present the work yet.");
    process.exit(v.ok ? 0 : 1);
  }

  mkdirSync(outDir, { recursive: true });
  const runId = randomUUID();
  const evidence = { version: 2, runId, createdAt: new Date().toISOString(), target: isUrl ? target : basename(base), files: isUrl ? {} : hashTree(base), viewports: VIEWPORTS.map((v) => v.width), status: "ran", pages: [], critique: { runId, note: "Open every screenshot, then list at least 3 weaknesses: {weakness, status: fixed|justified, note}.", items: [] } };
  if (flag("--waive")) evidence.waiver = { reason: flag("--waive"), at: evidence.createdAt };
  let files = [];
  if (!isUrl) { files = listPages(root); if (!files.length) throw new Error("No .html files found."); }
  if (!findBrowser()) {
    evidence.status = "not-run";
    evidence.pages = [{ page: "(all)", shots: {}, findings: [{ level: "FAIL", rule: "qc-not-run", where: "browser", msg: "No Chrome, Edge, Brave or Chromium found, so nothing was rendered. Set CHROME_PATH, or get the user's agreement to waive (--waive).", widths: [] }] }];
  } else {
    const targets = isUrl ? [[target, target, null]] : files.map((f) => [basename(f), pathToFileURL(f).href, f]);
    evidence.pages = await run(targets, outDir, { drawerSelector: flag("--drawer-selector", '[aria-label*="menu" i], [data-mobile-menu-trigger]'), themeSelector: flag("--theme-selector", '[aria-label*="theme" i], [data-theme-toggle]') });
  }
  if (!isUrl && evidence.status === "ran") {
    // Stacked defaults: three or more unexplained habits on one page means nobody chose the look.
    const hab = scanHabits(files, habitsFor(base));
    const stack = stacked(hab);
    for (const page of evidence.pages) {
      const file = files.find((f) => basename(f) === page.page);
      if (!file) continue;
      const src = readFileSync(file, "utf8");
      for (const w of hab.filter((h) => h.file === file)) addFinding(page, src, { level: "WARN", rule: w.rule, where: "page", msg: w.msg }, undefined);
      for (const st of stack.filter((x) => x.file === file)) addFinding(page, src, { level: "FAIL", rule: "habit-stack", where: "page", msg: `${st.rules.length} defaults are stacked with no reason given (${st.rules.map((r) => r.replace("habit-", "")).join(", ")}). Nobody chose this look. Take it from the brief, the brand or the studied references, or name each in DESIGN.md: Habits: … (source).` }, undefined);
    }
    evidence.rubric = [];
    evidence.rubricGuide = "For every section in pages[].sections add {section: <id>, answers: 0-2, hierarchy: 0-2, fresh: 0-2, fit: 0-2, note}. answers: does it answer the reader's question for this section? hierarchy: does one thing lead (hierarchy.md)? fresh: free of the defaults in slop.md? fit: right content for what the section is (a place has a map, a price is findable)? Any 0, or a total under 6, needs a justified reason of 20+ characters, or fix it and re-run.";
  }
  writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
  const all = evidence.pages.flatMap((p) => p.findings.map((f) => ({ ...f, page: p.page })));
  const fails = all.filter((f) => f.level === "FAIL").length;
  if (args.includes("--json")) console.log(JSON.stringify(evidence, null, 2));
  else {
    for (const f of all) console.log(`${f.level}  ${f.rule}  ${f.page}  ${f.where}${f.widths.length ? `  at ${f.widths.join(", ")}px` : ""}\n      ${f.msg}`);
    console.log(`recanica visual-gate · ${evidence.pages.length} page(s) × ${VIEWPORTS.length} widths · ${fails} FAIL · ${all.length - fails} WARN`);
    console.log(`evidence: ${relative(process.cwd(), evidencePath)}\nNext: open every screenshot, fix what is wrong and re-run; then fill at least 3 critique items in the evidence file and run with --verify.`);
  }
  process.exitCode = fails && !(evidence.waiver && evidence.status === "not-run") ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => { console.error(`visual-gate: ${err.message}`); process.exit(2); });
}
