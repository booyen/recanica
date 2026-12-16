#!/usr/bin/env node
/**
 * Recanica v3 Mockup Export (zero dependencies, Node 20.15+, uses the Chrome/Edge/Brave already installed).
 * Saves mockups as PNG or PDF, from the command line or from the Save panel in the mockup frame.
 * Run with --help for usage.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { crc32 } from "node:zlib";

const HELP = `Usage:
  node mockup-export.mjs <mockups-dir> --serve [port]    Preview server with working Save buttons (default port 8765)
  node mockup-export.mjs <mockups-dir> [options]         Save files from the command line

Options:
  --format png|pdf          File type (default: png)
  --page <file.html>|all    One mockup, or all of them (default: all)
  --layout long|a4          PDF only: one long page per mockup, or split across A4 pages (default: long)
  --device desktop|mobile|both   1280px, 375px, or both (default: desktop)
  --area full|screen        Whole page, or the first screen only (default: full)
  --out <dir>               Where to save (default: <mockups-dir>/exports)

Set CHROME_PATH if your browser is not found automatically.`;

export const SIZES = { desktop: { width: 1280, height: 800 }, mobile: { width: 375, height: 812 } };
const A4 = { width: 794, height: 1123 };
const PDF_MAX_PX = 19000; // PDF readers cap a page at 200in

export function findBrowser() {
  if (process.env.RECANICA_NO_BROWSER) return undefined; // lets tests and users prove the no-browser path
  const mac = (n) => `/Applications/${n}.app/Contents/MacOS/${n}`;
  const win = (p) => [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean).map((r) => join(r, p));
  const linux = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser"].map((n) => `/usr/bin/${n}`);
  // Playwright's own download (cloud containers often have only this): chromium-*/chrome-linux*/chrome
  const pw = [];
  for (const base of [process.env.PLAYWRIGHT_BROWSERS_PATH, "/opt/pw-browsers", join(homedir(), ".cache", "ms-playwright")].filter(Boolean)) {
    try {
      for (const d of readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
        for (const sub of readdirSync(join(base, d)).filter((n) => /^chrome-linux/.test(n))) pw.push(join(base, d, sub, "chrome"));
      }
    } catch {}
  }
  // Anything on PATH (nix, snap, brew, custom installs, CI images)
  const onPath = [];
  for (const dir of (process.env.PATH ?? "").split(process.platform === "win32" ? ";" : ":").filter(Boolean)) {
    for (const n of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome", "microsoft-edge", "brave-browser", "brave"]) onPath.push(join(dir, process.platform === "win32" ? n + ".exe" : n));
  }
  return [
    process.env.CHROME_PATH,
    ...["Google Chrome", "Chromium", "Microsoft Edge", "Brave Browser"].map(mac),
    ...linux,
    ...pw,
    ...onPath,
    ...win("Google\\Chrome\\Application\\chrome.exe"),
    ...win("Microsoft\\Edge\\Application\\msedge.exe"),
  ].find((p) => p && existsSync(p));
}

/** Minimal DevTools client over --remote-debugging-pipe (no open port, no WebSocket). */
export async function withBrowser(work) {
  const bin = findBrowser();
  if (!bin) throw new Error("No Chrome, Edge, Brave or Chromium found. Set CHROME_PATH to your browser.");
  const profile = mkdtempSync(join(tmpdir(), "recanica-export-"));
  const proc = spawn(bin, ["--headless=new", "--remote-debugging-pipe", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--force-color-profile=srgb", "about:blank"], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  const exited = new Promise((done) => proc.once("close", done));
  const pending = new Map();
  let nextId = 0;
  let chunks = [];
  let failure = null;
  const failAll = (err) => {
    failure ??= err;
    for (const p of pending.values()) p.no(err);
    pending.clear();
  };
  const timer = setTimeout(() => {
    failAll(new Error("The browser took longer than 2 minutes."));
    proc.kill("SIGKILL");
  }, 120000);
  proc.once("error", failAll);
  proc.once("exit", () => failAll(new Error("The browser closed unexpectedly.")));
  proc.stdio[3].on("error", failAll);
  proc.stdio[4].on("data", (buf) => {
    let start = 0;
    for (let end; (end = buf.indexOf(0, start)) !== -1; start = end + 1) {
      const msg = JSON.parse(Buffer.concat([...chunks, buf.subarray(start, end)]).toString("utf8"));
      chunks = [];
      const p = pending.get(msg.id);
      if (!p) continue;
      pending.delete(msg.id);
      msg.error ? p.no(new Error(msg.error.message)) : p.ok(msg.result);
    }
    if (start < buf.length) chunks.push(buf.subarray(start));
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, no) => {
      if (failure) return no(failure);
      const id = ++nextId;
      pending.set(id, { ok, no });
      proc.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
    });
  try {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const cdp = (method, params) => send(method, params, sessionId);
    const evaluate = async (expression) => {
      const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "Page script failed");
      return r.result.value;
    };
    await cdp("Page.enable");
    return await work({ cdp, evaluate });
  } finally {
    clearTimeout(timer);
    proc.kill();
    const force = setTimeout(() => proc.kill("SIGKILL"), 3000);
    if (proc.pid) await exited;
    clearTimeout(force);
    // Chrome helpers can still be writing to the profile; a leftover temp folder must never fail the run.
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch {}
  }
}

export async function open({ cdp, evaluate }, url) {
  const nav = await cdp("Page.navigate", { url });
  if (nav.errorText) throw new Error(`Cannot open ${url}: ${nav.errorText}`);
  await evaluate(`(async () => {
    if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]);
  })()`);
}

async function shoot(browser, url, { device, area, width, height, y, type }) {
  const { cdp, evaluate } = browser;
  const size = { width: width || SIZES[device].width, height: height || SIZES[device].height };
  const metrics = (scale) => cdp("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: scale, mobile: device === "mobile" });
  await metrics(2);
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await open(browser, url);
  // Walk the page once so lazy images and scroll reveals are in their final state.
  const info = await evaluate(`(async () => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    const root = document.scrollingElement;
    root.style.scrollBehavior = 'auto';
    for (let at = 0; at < Math.min(root.scrollHeight, 60000); at += innerHeight * 0.8) { scrollTo(0, at); await pause(40); }
    await Promise.race([Promise.all([...document.images].map((i) => i.decode().catch(() => {}))), pause(5000)]);
    scrollTo(0, ${area === "screen" ? Number(y) || 0 : 0});
    await pause(400);
    const blocks = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,tr,img,svg,button,input,select,textarea,a,label,figure,article')]
      .map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height && r.height < 700)
      .map((r) => [Math.floor(r.top + scrollY), Math.ceil(r.bottom + scrollY)]);
    // Keep a section's top padding with its heading, so a page never ends on an empty strip of the next section.
    for (const sec of document.querySelectorAll('section')) {
      const head = sec.querySelector('h1,h2,h3');
      if (head) blocks.push([Math.ceil(sec.getBoundingClientRect().top + scrollY), Math.floor(head.getBoundingClientRect().top + scrollY)]);
    }
    return { height: root.scrollHeight, blocks };
  })()`);
  const pageHeight = area === "screen" ? size.height : Math.max(info.height, size.height);
  // Browsers cannot paint an image taller than 16384px, so very long pages drop below 2x.
  const scale = Math.min(2, 16000 / pageHeight);
  if (scale < 2) await metrics(scale);
  const shot = await cdp("Page.captureScreenshot", {
    format: type,
    ...(type === "jpeg" ? { quality: 92 } : {}),
    ...(area === "screen" ? {} : { captureBeyondViewport: true, clip: { x: 0, y: 0, width: size.width, height: pageHeight, scale: 1 } }),
  });
  return { data: shot.data, width: size.width, height: pageHeight, blocks: area === "screen" ? [] : info.blocks };
}

/** Where to cut a tall page: as low as possible without slicing through a line, row or control. */
export function cutPoints(height, limit, blocks) {
  const cuts = [0];
  while (height - cuts.at(-1) > limit) {
    const from = cuts.at(-1);
    const max = from + limit;
    let cut = max;
    for (let y = max; y > from + limit * 0.6; y -= 4) {
      if (!blocks.some(([top, bottom]) => top < y && bottom > y)) {
        cut = y;
        break;
      }
    }
    cuts.push(Math.floor(cut));
  }
  return [...cuts, height];
}

/** One sheet per PDF page: how wide the paper is, and which strip of the shot it shows. */
export function planSheets(shot, layout) {
  if (layout === "a4") {
    const zoom = A4.width / shot.width;
    const cuts = cutPoints(shot.height, Math.floor(A4.height / zoom), shot.blocks);
    return cuts.slice(1).map((end, i) => ({ ...A4, zoom, top: cuts[i], end }));
  }
  const zoom = Math.min(1, PDF_MAX_PX / shot.height);
  return [{ width: Math.ceil(shot.width * zoom), height: Math.ceil(shot.height * zoom), zoom, top: 0, end: shot.height }];
}

async function makePdf({ cdp, evaluate }, shots, layout) {
  await cdp("Emulation.clearDeviceMetricsOverride");
  await cdp("Page.navigate", { url: "about:blank" });
  const { frameTree } = await cdp("Page.getFrameTree");
  let css = "html,body{margin:0}div{position:relative;overflow:hidden;break-after:page}div:last-child{break-after:auto}img{position:absolute;left:0}";
  let html = "";
  shots.forEach((shot, n) => {
    for (const [i, s] of planSheets(shot, layout).entries()) {
      const name = `s${n}x${i}`;
      css += `@page ${name}{size:${s.width}px ${s.height}px;margin:0}.${name}{page:${name};width:${s.width}px;height:${Math.min(s.height, Math.ceil((s.end - s.top) * s.zoom) - (s.end < shot.height ? 2 : 0)) - 0.5}px}`;
      html += `<div class="${name}"><img src="data:image/jpeg;base64,${shot.data}" style="width:${shot.width * s.zoom}px;top:${-s.top * s.zoom}px"></div>`;
    }
  });
  await cdp("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<!doctype html><style>${css}</style>${html}` });
  await evaluate("Promise.all([...document.images].map((i) => i.decode())).then(() => true)");
  const pdf = await cdp("Page.printToPDF", { preferCSSPageSize: true, printBackground: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
  return Buffer.from(pdf.data, "base64");
}

/** Uncompressed zip: PNGs are already compressed. */
export function zip(files) {
  const body = [];
  const directory = [];
  let offset = 0;
  for (const { name, data } of files) {
    const n = Buffer.from(name);
    const h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0);
    h.writeUInt16LE(0x0800, 2);
    h.writeUInt16LE(0x21, 8); // 1 Jan 1980
    h.writeUInt32LE(crc32(data), 10);
    h.writeUInt32LE(data.length, 14);
    h.writeUInt32LE(data.length, 18);
    h.writeUInt16LE(n.length, 22);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    body.push(Buffer.from("PK\x03\x04"), h, n, data);
    directory.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), h, tail, n);
    offset += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", "latin1");
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...body, dir, end]);
}

/** Mockups in the folder, then those one folder down ("merchant/01-dashboard.html"). */
const listMockups = (dir) => {
  const pages = (at) => readdirSync(at).filter((n) => extname(n).toLowerCase() === ".html" && n !== "index.html").sort((a, b) => a.localeCompare(b));
  const folders = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[._]|^node_modules$/.test(e.name)).map((e) => e.name).sort();
  return [...pages(dir), ...folders.flatMap((f) => pages(join(dir, f)).map((n) => `${f}/${n}`))];
};

/** Returns [{ name, data }]: one PNG per mockup and device, or one combined PDF. */
async function exportMockups(dir, o, urlFor) {
  const known = listMockups(dir);
  const pages = !o.pages ? known : o.pages;
  for (const p of pages) if (!known.includes(p)) throw new Error(`No mockup named "${p}".`);
  if (!pages.length) throw new Error("No mockup .html files found.");
  for (const [key, allowed] of Object.entries({ format: ["png", "pdf"], layout: ["long", "a4"], device: ["desktop", "mobile", "both"], area: ["full", "screen"] }))
    if (!allowed.includes(o[key])) throw new Error(`${key} must be one of: ${allowed.join(", ")}.`);
  const devices = o.device === "both" ? ["desktop", "mobile"] : [o.device];
  const stem = (p) => p.replace(/\.html$/i, "").replaceAll("/", "-");
  const suffix = o.area === "screen" ? "-screen" : "";
  return withBrowser(async (browser) => {
    const shots = [];
    for (const page of pages)
      for (const device of devices)
        shots.push({ page, device, ...(await shoot(browser, urlFor(page), { ...o, device, type: o.format === "pdf" ? "jpeg" : "png" })) });
    if (o.format === "png") return shots.map((s) => ({ name: `${stem(s.page)}-${s.device}${suffix}.png`, data: Buffer.from(s.data, "base64") }));
    const base = pages.length === 1 ? stem(pages[0]) : "all-mockups";
    return [{ name: `${base}-${o.device}${suffix}${o.layout === "a4" ? "-a4" : ""}.pdf`, data: await makePdf(browser, shots, o.layout) }];
  });
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".woff2": "font/woff2", ".woff": "font/woff", ".mp4": "video/mp4", ".webm": "video/webm", ".ico": "image/x-icon" };

export function serve(dir, port) {
  const root = realpathSync(dir);
  let queue = Promise.resolve();
  const server = createServer(async (req, res) => {
    const reply = (code, type, body, extra = {}) => res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", ...extra }).end(body);
    try {
      const here = `127.0.0.1:${server.address().port}`;
      // Only this machine's own pages may use the server.
      if (![here, here.replace("127.0.0.1", "localhost")].includes(req.headers.host)) return reply(403, "text/plain", "Forbidden");
      const url = new URL(req.url, `http://${here}`);
      if (url.pathname === "/__export") {
        const q = url.searchParams;
        if (q.has("ping")) return reply(200, "application/json", JSON.stringify({ ready: Boolean(findBrowser()) }));
        if (req.method !== "POST" || (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return reply(403, "text/plain", "Forbidden");
        const num = (key, max) => Math.max(0, Math.min(max, Number(q.get(key)) || 0));
        const opts = { format: q.get("format"), layout: q.get("layout") ?? "long", device: q.get("device"), area: q.get("area"), pages: q.getAll("page"), width: num("width", 3840), height: num("height", 2160), y: num("y", 100000) };
        // One at a time: each export opens its own browser.
        const job = queue.then(() => exportMockups(root, opts, (p) => `http://${here}/${p.split("/").map(encodeURIComponent).join("/")}`));
        queue = job.catch(() => {});
        const files = await job;
        const out = files.length === 1 ? files[0] : { name: `mockups-${opts.device}.zip`, data: zip(files) };
        return reply(200, "application/octet-stream", out.data, { "X-Filename": encodeURIComponent(out.name) });
      }
      let path = resolve(root, "." + decodeURIComponent(url.pathname));
      if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
      if (!existsSync(path)) return reply(404, "text/plain", "Not found");
      path = realpathSync(path);
      if (!path.startsWith(root + sep)) return reply(403, "text/plain", "Forbidden");
      return reply(200, TYPES[extname(path).toLowerCase()] ?? "application/octet-stream", readFileSync(path));
    } catch (err) {
      return reply(500, "text/plain", err.message);
    }
  });
  return new Promise((ok, no) => server.once("error", no).listen(port, "127.0.0.1", () => ok(server)));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || !args.length || args[0].startsWith("-")) {
    console.log(HELP);
    process.exit(args.includes("--help") ? 0 : 1);
  }
  const flag = (name, fallback) => {
    const at = args.indexOf(`--${name}`);
    return at !== -1 && args[at + 1] && !args[at + 1].startsWith("--") ? args[at + 1] : fallback;
  };
  const dir = resolve(args[0]);
  if (args.includes("--serve")) {
    const server = await serve(dir, Number(flag("serve", 8765)));
    console.log(`mockup-export · http://127.0.0.1:${server.address().port}/ (Ctrl+C to stop)`);
    return;
  }
  const page = flag("page", "all");
  const files = await exportMockups(
    dir,
    { format: flag("format", "png"), layout: flag("layout", "long"), device: flag("device", "desktop"), area: flag("area", "full"), pages: page === "all" ? null : [page] },
    (p) => pathToFileURL(join(dir, p)).href
  );
  const out = resolve(flag("out", join(dir, "exports")));
  mkdirSync(out, { recursive: true });
  for (const f of files) {
    writeFileSync(join(out, f.name), f.data);
    console.log(`mockup-export · ${join(out, f.name)} (${Math.round(f.data.length / 1024)} KB)`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`mockup-export: ${err.message}`);
    process.exit(1);
  });
}
