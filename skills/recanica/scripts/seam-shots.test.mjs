import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { shoot } from "./seam-shots.mjs";
import { findBrowser } from "./mockup-export.mjs";

const dir = mkdtempSync(join(tmpdir(), "recanica-seam-test-"));
after(() => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 10 }); } catch {} });

describe("seam-shots.mjs", { skip: !findBrowser() && "no browser installed" }, () => {
  it("lists the joins and saves a crop for each", async () => {
    const f = join(dir, "p.html");
    writeFileSync(f, '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>T</title><style>body{margin:0}</style></head><body><header style="height:60px;background:#eee">H</header><main><section style="margin:0 32px;height:300px;background:#678;border-radius:24px"></section><section style="height:200px;background:#0a7a76"></section><section style="height:200px;background:#ddd"></section></main></body></html>');
    const res = await shoot(pathToFileURL(f).href, "p.html", join(dir, "out"));
    assert.equal(res.length, 2);
    const desktop = res.find((r) => r.view === "desktop");
    assert.ok(existsSync(desktop.full));
    const names = desktop.seams.map((s) => s.what).join(" | ");
    assert.match(names, /under header/);
    assert.match(names, /inset section/);
    assert.ok(desktop.seams.length >= 3);
    for (const s of desktop.seams) assert.ok(existsSync(s.file));
  });
});
