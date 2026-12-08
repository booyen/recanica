import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { check } from "./reason-check.mjs";
import { findBrowser } from "./mockup-export.mjs";

const dir = mkdtempSync(join(tmpdir(), "recanica-reason-test-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const page = (name, body) => {
  const f = join(dir, name);
  writeFileSync(f, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="recanica-fidelity" content="hifi"><title>T</title><style>@keyframes spin{to{transform:rotate(1turn)}}</style></head><body><main><section data-section="s" data-job="What?">${body}</section></main></body></html>`);
  return [name, pathToFileURL(f).href];
};
const svg = (size, extra = "") => `<svg width="${size}" height="${size}" aria-label="Art" ${extra}><rect width="9" height="9"/></svg>`;
const three = (inner) => `<div>${["A", "B", "C"].map((n) => `<article>${inner(n)}</article>`).join("")}</div>`;

describe("reason-check.mjs", { skip: !findBrowser() && "no browser installed" }, () => {
  it("flags things with no reason, and accepts a stated one", async () => {
    const why = 'data-why="Shows which part each product is"';
    const pages = await check([
      page("twice.html", "<p>We make parts for long bridges.</p><p>We make parts for long bridges.</p>"),
      page("labels.html", three((n) => `<h3>${n}</h3><span>Featured</span>`)),
      page("icons.html", three((n) => `${svg(32)}<h3>${n}</h3>`)),
      page("badge.html", '<div><span style="display:inline-block;background:#eee;border-radius:99px;padding:4px 8px">New</span></div>'),
      page("picture.html", svg(300)),
      page("motion.html", '<b style="display:inline-block;animation:spin 2s linear infinite">x</b>'),
      page("fine.html", `${svg(300, why)}<button style="border-radius:9px">Go</button><h2>Title</h2>`),
      page("lazy.html", svg(300, 'data-why="looks nice"')),
    ]);
    const got = Object.fromEntries(pages.map((p) => [p.page, p.found.map((f) => f.rule)]));
    assert.deepEqual(got, { "twice.html": ["said-twice"], "labels.html": ["label-repeat"], "icons.html": ["icon-filler"], "badge.html": ["badge"], "picture.html": ["picture"], "motion.html": ["motion"], "fine.html": [], "lazy.html": ["picture"] });
    assert.ok(pages[6].list[0].items.some((i) => i.startsWith("action: Go")));
  });
});
