import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { check } from "./media-check.mjs";
import { findBrowser } from "./mockup-export.mjs";

const dir = mkdtempSync(join(tmpdir(), "recanica-media-test-"));
after(() => rmSync(dir, { recursive: true, force: true }));

const art = (style) => `<svg viewBox="0 0 400 400" fill="none" style="position:absolute;top:0;right:200px;height:100%;aspect-ratio:1;${style}"><path d="M-50 450L900 -200" stroke="#111" stroke-width="40"/></svg>`;
const page = (name, body, meta = "") => {
  const f = join(dir, name);
  writeFileSync(f, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${meta}<title>T</title><style>body{margin:0}</style></head><body><main>${body}</main></body></html>`);
  return [name, pathToFileURL(f).href];
};
const section = (inner) => `<section style="position:relative;height:500px;overflow:hidden">${inner}</section>`;
const card = (inner) => `<article style="background:#eef;padding:20px;height:260px">${inner}</article>`;
const hifi = '<meta name="recanica-fidelity" content="hifi">';

describe("media-check.mjs", { skip: !findBrowser() && "no browser installed" }, () => {
  it("flags sliced art and covered text, leaves a plain section alone, and passes the fixes", async () => {
    const found = await check(
      [
        page("cut.html", section(art(""))),
        page("bleed.html", section(art("overflow:visible"))),
        page("fade.html", section(art("-webkit-mask-image:linear-gradient(#000,transparent)"))),
        page("under.html", section(art("overflow:visible;z-index:-1") + '<h1 style="margin:0;position:absolute;right:360px;top:270px">Covered words</h1>')),
        page("plain.html", section("<h2>Plain</h2><table><tr><td>a</td></tr></table>"), hifi),
        page("messy.html", '<div style="display:grid;grid-template-columns:400px 400px;gap:20px">' + card("<h3>One</h3><p>Text</p><small>Small</small><b>Bold</b>") + card('<h3 style="margin-top:90px">Two</h3><p>Text</p>') + "</div>"),
        page("neat.html", '<div style="display:grid;grid-template-columns:400px 400px;gap:20px">' + card("<h3>One</h3><p>Text</p>") + card("<h3>Two</h3><p>Text</p>") + "</div>"),
        page("covered.html", '<div style="position:fixed;top:0;left:0"><button style="width:90px;height:44px">Go</button><nav style="position:absolute;inset:0;background:#fff">x</nav></div>'),
        page("adrift.html", '<section><div style="display:grid;grid-template-columns:1fr 1fr">' + card("<h3>One</h3><p>Text</p>") + card("<h3>Two</h3><p>Text</p>") + '</div><p><a class="btn" href="#">Go there now</a></p></section>'),
        page("centred.html", '<section><div style="display:grid;grid-template-columns:1fr 1fr">' + card("<h3>One</h3><p>Text</p>") + card("<h3>Two</h3><p>Text</p>") + '</div><p style="text-align:center"><a class="btn" href="#">Go there now</a></p></section>'),
        page("under-text.html", '<section><div><h2>Title</h2><p>Text that leads here</p></div><p><a class="btn" href="#">Go there now</a></p></section>'),
        page("join.html", '<div style="margin:0 32px;height:200px;background:#678;border-radius:24px"></div><div style="height:80px;background:#0a7a76"></div>'),
        page("joinok.html", '<div style="margin:0 32px;height:200px;background:#678;border-radius:24px"></div><div style="margin:16px 32px 0;height:80px;background:#0a7a76;border-radius:20px"></div><div style="margin:0 32px;height:80px;background:#abc"></div><div style="margin:0 32px;height:80px;background:#bcd"></div>'),
        page("flush.html", '<div style="height:120px"></div><section style="background:#f4f1e4;padding:0 0 60px"><h2 style="margin:0">Two branches</h2><p>Open daily</p></section>'),
        page("lopsided.html", '<div style="height:120px"></div><section style="background:#f4f1e4;padding:200px 0 40px"><h2 style="margin:0">Two branches</h2><p>Open daily</p></section>'),
        page("padded.html", '<div style="height:120px"></div><section style="background:#f4f1e4;padding:64px 0"><h2 style="margin:0">Two branches</h2><p>Open daily</p></section>'),
        page("orphan.html", '<p style="width:200px;font:16px/1.5 monospace">seventeen letters in it</p>'),
      ],
      [1280]
    );
    assert.deepEqual(found.map((f) => `${f.page} ${f.rule}`).sort(), ["adrift.html cta-adrift", "covered.html control-covered", "cut.html art-cut-off", "flush.html edge-flush", "lopsided.html spacing-lopsided", "join.html join-mismatch", "messy.html text-busy", "messy.html text-misaligned", "orphan.html text-orphan", "under.html art-behind-text"].sort());
  });
});
