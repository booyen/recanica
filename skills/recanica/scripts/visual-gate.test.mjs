import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser } from "./mockup-export.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "visual-gate.mjs");
const root = mkdtempSync(join(tmpdir(), "recanica-vg-test-"));
after(() => rmSync(root, { recursive: true, force: true }));

const sh = (args, env = {}) => {
  try { return { code: 0, out: execFileSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, ...env } }) }; }
  catch (e) { return { code: e.status, out: (e.stdout ?? "") + (e.stderr ?? "") }; }
};
const dirWith = (html) => { const d = mkdtempSync(join(root, "c-")); writeFileSync(join(d, "a.html"), html); return d; };
const LOGO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'%3E%3Crect width='200' height='100' fill='red'/%3E%3C/svg%3E";
const page = (body, css = "") => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>T</title><style>body{margin:0;font:16px/1.4 sans-serif}${css}</style></head><body>${body}</body></html>`;
const rules = (d) => JSON.parse(readFileSync(join(d, "qc", "qc-evidence.json"), "utf8")).pages.flatMap((p) => p.findings.map((f) => `${f.level}:${f.rule}`)).sort();

describe("visual-gate.mjs", { skip: !findBrowser() && "no browser installed" }, () => {
  it("fails low contrast over a photo-like ground, a stretched logo, a tall phone header and a squeezed heading", () => {
    const d = dirWith(page(`<header><img class="logo" src="${LOGO}" style="width:100px;height:100px" alt="Logo"><nav><a href="#a" style="display:block;padding:20px">One</a><a href="#b" style="display:block;padding:20px">Two</a><a href="#c" style="display:block;padding:20px">Three</a><a href="#d" style="display:block;padding:20px">Four</a><a href="#e" style="display:block;padding:20px">Five</a><a href="#f" style="display:block;padding:20px">Six</a></nav></header><main><section style="background:#ddd;padding:30px"><h1 style="color:#bbb;margin:0">Which class fits your child?</h1></section></main>`));
    const r = sh([d, "--json"]);
    assert.equal(r.code, 1);
    const got = new Set(rules(d));
    for (const rule of ["FAIL:text-contrast", "FAIL:logo-stretched", "FAIL:header-too-tall"]) assert.ok(got.has(rule), rule + " in " + [...got]);
  });
  it("passes a clean page, writes screenshots and evidence, and verify demands a fresh critique", () => {
    const d = dirWith(page('<header style="padding:8px"><img class="logo" src="' + LOGO + '" style="height:40px;width:auto" alt="Logo"></header><main><h1 style="margin:16px;color:#111">Chess classes for ages 6–12</h1><p style="margin:16px;color:#222">Weekly classes in Bangi.</p></main>'));
    assert.equal(sh([d]).code, 0);
    const ev = JSON.parse(readFileSync(join(d, "qc", "qc-evidence.json"), "utf8"));
    assert.deepEqual(ev.viewports, [375, 1280]);
    assert.equal(sh([d, "--verify"]).code, 1, "no critique yet");
    ev.critique.items = [1, 2, 3].map((n) => ({ weakness: `Weakness number ${n} noticed`, status: "justified", note: "left on purpose" }));
    writeFileSync(join(d, "qc", "qc-evidence.json"), JSON.stringify(ev));
    const noRubric = sh([d, "--verify"]);
    assert.equal(noRubric.code, 1);
    assert.match(noRubric.out, /qc-rubric-missing/);
    const secs = ev.pages.flatMap((p) => p.sections);
    assert.ok(secs.length >= 1 && secs[0].shots[375] && secs[0].shots[1280]);
    ev.rubric = secs.map((x) => ({ section: x.id, answers: 0, hierarchy: 2, fresh: 2, fit: 2, note: "x" }));
    writeFileSync(join(d, "qc", "qc-evidence.json"), JSON.stringify(ev));
    assert.match(sh([d, "--verify"]).out, /qc-weak-section/);
    ev.rubric = secs.map((x) => ({ section: x.id, answers: 0, hierarchy: 2, fresh: 2, fit: 2, note: "x", justified: "A one-line page: the answer sits in the heading." }));
    writeFileSync(join(d, "qc", "qc-evidence.json"), JSON.stringify(ev));
    const ok = sh([d, "--verify"]);
    assert.equal(ok.code, 0, ok.out);
    assert.match(ok.out, /attach these screenshots/);
    assert.match(ok.out, /WORST/);
    writeFileSync(join(d, "a.html"), readFileSync(join(d, "a.html"), "utf8") + "<!-- edit -->");
    const stale = sh([d, "--verify"]);
    assert.equal(stale.code, 1);
    assert.match(stale.out, /qc-stale/);
  });
  it("fails weak heading steps, a scatter of near-equal sizes, competing buttons and flat cards; leaves repeated card buttons alone", () => {
    const sizes = [12, 13, 14, 15, 16, 17, 18, 19, 20, 22].map((z) => `<p style="font-size:${z}px;margin:4px 16px">Paragraph set at ${z} pixels, long enough to count as real text.</p>`).join("");
    const weak = dirWith(page(`<main><h1 style="font-size:17px;margin:16px">Chess classes for children</h1>${sizes}</main>`));
    sh([weak]);
    const got = new Set(rules(weak));
    for (const r of ["FAIL:heading-ratio-weak", "FAIL:type-sizes-too-many", "FAIL:type-steps-too-close"]) assert.ok(got.has(r), r + " in " + [...got]);
    const btn = (label, bg = "#c8102e") => `<a href="#${label.length}" style="display:inline-block;padding:12px 20px;background:${bg};color:#fff;margin:8px;border-radius:6px">${label}</a>`;
    const rivals = dirWith(page(`<main><section><h1 style="font-size:40px;margin:16px">Join us</h1><p style="margin:16px">Weekly classes.</p>${btn("Register your child")}${btn("Download the brochure")}</section></main>`));
    sh([rivals]);
    assert.ok(rules(rivals).includes("FAIL:buttons-compete"));
    const card = (t) => `<article class="c" style="border:1px solid #ccc;border-radius:12px;padding:16px;width:260px;display:inline-block;vertical-align:top;margin:8px"><h3 style="font-size:16px;font-weight:400;margin:0">${t}</h3><p style="margin:0;font-size:16px;font-weight:400">Tue and Wed evenings, Sat and Sun mornings. RM 150 group, RM 320 one-to-one a month, paid monthly.</p></article>`;
    const flat = dirWith(page(`<main><h1 style="font-size:40px;margin:16px">Levels</h1>${card("Beginner")}${card("Pro")}</main>`));
    sh([flat]);
    assert.ok(rules(flat).includes("FAIL:card-flat-text"));
    const withCta = (t) => `<article class="c" style="border:1px solid #ccc;border-radius:12px;padding:16px;width:260px;display:inline-block;margin:8px"><h3 style="font-size:24px;margin:0">${t}</h3><p style="margin:8px 0;font-size:16px">Weekly class for ${t} players.</p>${btn("Register")}</article>`;
    const ok = dirWith(page(`<main><section><h1 style="font-size:40px;margin:16px">Levels</h1>${withCta("beginner")}${withCta("pro")}</section></main>`));
    sh([ok]);
    assert.ok(!rules(ok).some((r) => /buttons-compete|card-flat-text|heading-ratio-weak/.test(r)), rules(ok).join());
  });
  it("fails a plain-link action, a place with no map, an orphaned key line, and stacked habits; keeps hours-scope a warning", () => {
    const loc = (inner) => dirWith(page(`<main><section id="find"><h2 style="font-size:28px;margin:16px">Find your branch</h2><p style="margin:16px">23-3, Jalan Setiawangsa 10, 54200 Kuala Lumpur</p>${inner}</section></main>`));
    const d = loc('<p style="margin:16px"><a href="https://wa.me/60123" style="color:#06c;text-decoration:underline">WhatsApp</a> · <a href="https://maps.google.com/?q=x">Directions</a></p>');
    sh([d]);
    const got = new Set(rules(d));
    assert.ok(got.has("FAIL:action-is-link") && got.has("FAIL:location-no-visual"), [...got].join());
    const btn = (t, href) => `<a href="${href}" style="display:inline-block;padding:12px 20px;background:#0a7a76;color:#fff;margin:8px">${t}</a>`;
    const fixed = loc(`<img src="${LOGO}" alt="Map of the branch" style="width:300px;height:160px">${btn("WhatsApp", "https://wa.me/60123")}`);
    sh([fixed]);
    assert.ok(!rules(fixed).some((r) => /action-is-link|location-no-visual/.test(r)), rules(fixed).join());
    const orphan = dirWith(page('<main><p style="width:340px;margin:16px;font:16px/1.4 monospace">RM 150 group, RM 320 one-to-one month</p></main>'));
    sh([orphan]);
    assert.ok(rules(orphan).includes("FAIL:info-orphan"), rules(orphan).join());
    const stack = dirWith(page("<main><h1>Chess</h1><p>Weekly classes.</p></main>", "body{background:#f4f1e4;font-family:Inter,sans-serif} h1{font-family:Fraunces,serif}"));
    const r = sh([stack]);
    assert.equal(r.code, 1);
    assert.ok(rules(stack).includes("FAIL:habit-stack"), rules(stack).join());
  });
  it("fails text that crosses the gap between columns and stops mid-column, not text in a column or full width", () => {
    const col = (n) => `<div class="b" style="width:300px;padding:12px;border:1px solid #ccc"><h3 style="margin:0">Branch ${n}</h3><p style="margin:8px 0">Jalan Setiawangsa ${n}, 54200 Kuala Lumpur. Classes on weekday evenings and weekend mornings for every level.</p></div>`;
    const grid = (after) => dirWith(page(`<main><section id="find"><h2 style="margin:16px">Branches</h2><div style="display:flex;gap:40px;width:700px;margin:0 16px">${col(1)}${col(2)}</div>${after}</section></main>`));
    const stray = grid('<p style="margin:12px 16px">Open Monday to Friday 3:00 pm to 8:00 pm, Saturday and Sunday 9:00 am to 1:00 pm</p>');
    sh([stray]);
    assert.ok(rules(stray).includes("FAIL:grid-stray-text"), rules(stray).join());
    const inCol = grid('<p style="margin:12px 16px;width:300px">Open Monday to Friday 3:00 pm to 8:00 pm, Saturday and Sunday 9:00 am to 1:00 pm</p>');
    sh([inCol]);
    assert.ok(!rules(inCol).includes("FAIL:grid-stray-text"), rules(inCol).join());
  });
  it("lets a rule be overridden only with a written reason, and shows that reason at verify", () => {
    const html = (c) => page(`${c}<main><h1 style="font-size:40px;margin:16px">Chess</h1><p style="margin:16px">Weekly classes.</p></main>`, "body{background:#f4f1e4;font-family:Inter,sans-serif} h1{font-family:Fraunces,serif}");
    const weak = dirWith(html("<!-- recanica-allow: habit-stack (ok) -->"));
    sh([weak]);
    assert.ok(rules(weak).includes("FAIL:habit-stack"), "a two-word reason does not count");
    const good = dirWith(html("<!-- recanica-allow: habit-stack (the client brand book sets cream, Fraunces and Inter) -->"));
    sh([good]);
    assert.ok(!rules(good).includes("FAIL:habit-stack"));
    const ev = JSON.parse(readFileSync(join(good, "qc", "qc-evidence.json"), "utf8"));
    ev.critique.items = [1, 2, 3].map((n) => ({ weakness: `Weakness number ${n} noticed`, status: "justified", note: "left on purpose" }));
    ev.rubric = ev.pages.flatMap((p) => p.sections).map((x) => ({ section: x.id, answers: 2, hierarchy: 2, fresh: 2, fit: 2, note: "ok" }));
    writeFileSync(join(good, "qc", "qc-evidence.json"), JSON.stringify(ev));
    const v = sh([good, "--verify"]);
    assert.equal(v.code, 0, v.out);
    assert.match(v.out, /OVERRIDDEN .*habit-stack.*brand book/);
  });
  it("flags an image that did not load and a page with no viewport meta", () => {
    const d = dirWith('<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><img src="missing.jpg" alt="Hero" style="width:300px;height:200px"><h1>Hello</h1></body></html>');
    sh([d]);
    const got = new Set(rules(d));
    assert.ok(got.has("FAIL:image-unloaded") && got.has("FAIL:viewport-meta-missing"), [...got].join());
  });
});

describe("visual-gate.mjs without a browser", () => {
  it("fails as qc-not-run, passes only with an explicit waiver, and verify says so", () => {
    const d = dirWith(page("<h1>Hi</h1>"));
    const env = { RECANICA_NO_BROWSER: "1" };
    assert.equal(sh([d], env).code, 1);
    const v = sh([d, "--verify"], env);
    assert.equal(v.code, 1);
    assert.match(v.out, /qc-not-run/);
    assert.equal(sh([d, "--waive", "user agreed: no browser here"], env).code, 0);
    const w = sh([d, "--verify"], env);
    assert.equal(w.code, 0);
    assert.match(w.out, /WAIVED/);
  });
});

describe("visual-gate.mjs --localize", () => {
  it("downloads a linked picture into assets/img and rewrites the link", async () => {
    const server = createServer((req, res) => { res.setHeader("content-type", "image/png"); res.end(Buffer.from("89504e470d0a1a0a", "hex")); });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const url = `http://127.0.0.1:${server.address().port}/photo.png`;
    const d = dirWith(page(`<img src="${url}" alt="x">`));
    const out = await new Promise((resolve) => import("node:child_process").then(({ execFile }) => execFile(process.execPath, [SCRIPT, d, "--localize"], (e, so) => resolve({ code: e?.code ?? 0, so }))));
    server.close();
    assert.equal(out.code, 0, out.so);
    assert.match(readFileSync(join(d, "a.html"), "utf8"), /src="assets\/img\/[0-9a-f]{10}\.png"/);
  });
});
