import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cutPoints, findBrowser, planSheets, serve, zip } from "./mockup-export.mjs";

const dir = mkdtempSync(join(tmpdir(), "recanica-export-test-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const page = (h) => `<!DOCTYPE html><html lang="en"><head><title>T</title></head><body style="margin:0"><main style="height:${h}px;background:#1535dd"><h1 style="margin:0">Hi</h1></main></body></html>`;
writeFileSync(join(dir, "a.html"), page(3000));
writeFileSync(join(dir, "b.html"), page(500));

describe("mockup-export.mjs", () => {
  it("cuts between blocks, and always makes progress", () => {
    assert.deepEqual(cutPoints(900, 1000, []), [0, 900]);
    assert.deepEqual(cutPoints(1500, 1000, [[950, 1050]]), [0, 948, 1500]);
    assert.deepEqual(cutPoints(1500, 1000, [[0, 1500]]), [0, 1000, 1500]);
  });

  it("plans one long sheet, or several A4 sheets", () => {
    const shot = { width: 1280, height: 4000, blocks: [] };
    assert.equal(planSheets(shot, "long").length, 1);
    assert.equal(planSheets(shot, "a4").length, 3);
  });

  it("builds a zip with every file in its directory", () => {
    const z = zip([{ name: "a.png", data: Buffer.from("one") }, { name: "b.png", data: Buffer.from("two") }]);
    assert.equal(z.readUInt32LE(0), 0x04034b50);
    const end = z.length - 22;
    assert.equal(z.readUInt16LE(end + 10), 2);
    assert.equal(z.readUInt32LE(z.readUInt32LE(end + 16)), 0x02014b50);
  });

  it("serves mockups but refuses paths outside the folder and foreign origins", async () => {
    const server = await serve(dir, 0);
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
      assert.equal((await fetch(`${base}/a.html`)).status, 200);
      assert.equal((await fetch(`${base}/..%2f..%2f..%2f..%2f..%2f..%2f..%2fetc%2fpasswd`)).status === 200, false);
      assert.equal((await fetch(`${base}/__export?format=png`)).status, 403);
      assert.equal((await fetch(`${base}/__export?format=png`, { method: "POST", headers: { Origin: "https://evil.example" } })).status, 403);
    } finally {
      server.close();
    }
  });

  it("exports PNG, zip and PDF", { skip: !findBrowser() && "no browser installed" }, async () => {
    const server = await serve(dir, 0);
    const save = async (q) => {
      const r = await fetch(`http://127.0.0.1:${server.address().port}/__export?${q}`, { method: "POST" });
      const data = Buffer.from(await r.arrayBuffer());
      assert.equal(r.status, 200, data.toString().slice(0, 200));
      return { name: r.headers.get("x-filename"), data };
    };
    try {
      const png = await save("format=png&area=full&device=desktop&page=a.html");
      assert.equal(png.name, "a-desktop.png");
      assert.deepEqual([png.data.readUInt32BE(16), png.data.readUInt32BE(20)], [2560, 6000]);
      const all = await save("format=png&area=screen&device=mobile&page=a.html&page=b.html");
      assert.equal(all.name, "mockups-mobile.zip");
      const pages = (pdf) => pdf.data.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g).length;
      assert.equal(pages(await save("format=pdf&area=full&layout=long&device=desktop&page=a.html&page=b.html")), 2);
      assert.equal(pages(await save("format=pdf&area=full&layout=a4&device=desktop&page=a.html")), 2);
    } finally {
      server.close();
    }
  });
});
