import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MOCKUP_FRAME = join(HERE, "mockup-frame.mjs");
const AUDIT = join(HERE, "audit.mjs");
const scratchRoot = mkdtempSync(join(tmpdir(), "recanica-frame-test-"));

after(() => {
  rmSync(scratchRoot, { recursive: true, force: true });
});

function runNode(script, args) {
  let exitCode = 0;
  let stdout = "";
  let stderr = "";
  try {
    stdout = execFileSync(process.execPath, [script, ...args], {
      encoding: "utf8",
    });
  } catch (err) {
    exitCode = err.status ?? 1;
    stdout = err.stdout ?? "";
    stderr = err.stderr ?? "";
  }
  return { exitCode, stdout, stderr };
}

describe("mockup-frame.mjs", () => {
  it("prints usage and exits 0 on --help", () => {
    const res = runNode(MOCKUP_FRAME, ["--help"]);
    assert.equal(res.exitCode, 0);
    assert.match(res.stdout, /Usage: node mockup-frame\.mjs/);
  });

  it("generates a canonical floating-dock index.html that passes audit.mjs", () => {
    const dir = join(scratchRoot, "sample-mockups");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "01-alpha.html"),
      `<!DOCTYPE html><html lang="en"><head><title>Alpha Concept | Editorial Split</title></head><body><main><section><h1>Alpha</h1></section></main></body></html>`,
      "utf8"
    );
    writeFileSync(
      join(dir, "02-beta.html"),
      `<!DOCTYPE html><html lang="en"><head><title>Beta Concept — Dark Glass</title></head><body><main><section><h1>Beta</h1></section><section><h2>Second</h2></section></main></body></html>`,
      "utf8"
    );

    const genRes = runNode(MOCKUP_FRAME, [dir, "--title", "Sample Proposals"]);
    assert.equal(genRes.exitCode, 0);
    const outHtml = readFileSync(join(dir, "index.html"), "utf8");
    assert.match(outHtml, /01-alpha\.html/);
    assert.match(outHtml, /02-beta\.html/);
    assert.match(outHtml, /id="dock-launcher"/);
    assert.match(outHtml, /id="vp-desktop"/);
    assert.match(outHtml, /id="vp-mobile"/);
    assert.match(outHtml, /class="device-shell"/);
    assert.match(outHtml, /id="phone-status-bar"/);
    assert.match(outHtml, /recanica-hide-scrollbar/);
    assert.match(outHtml, /Sample Proposals/);

    const auditRes = runNode(AUDIT, [join(dir, "index.html"), "--json"]);
    assert.equal(auditRes.exitCode, 0);
    const report = JSON.parse(auditRes.stdout);
    assert.equal(report.summary.failCount, 0);
    assert.equal(report.summary.warnCount, 0);
  });

  it("lists mockups one folder down, after the top-level ones", () => {
    const dir = join(scratchRoot, "nested");
    mkdirSync(join(dir, "app"), { recursive: true });
    mkdirSync(join(dir, ".hidden"), { recursive: true });
    const html = "<!DOCTYPE html><html lang='en'><head><title>Page</title></head><body></body></html>";
    for (const f of ["z-site.html", "app/01-home.html", "app/index.html", ".hidden/x.html"]) writeFileSync(join(dir, f), html, "utf8");
    assert.equal(runNode(MOCKUP_FRAME, [dir]).exitCode, 0);
    const out = readFileSync(join(dir, "index.html"), "utf8");
    assert.ok(out.indexOf('"file":"z-site.html"') < out.indexOf('"file":"app/01-home.html"'));
    assert.ok(out.includes('"file":"z-site.html"'));
    const second = runNode(MOCKUP_FRAME, [join(dir, "app")]);
    assert.equal(second.exitCode, 1);
    assert.match(second.stderr, /one preview menu/);
    assert.doesNotMatch(out, /app\/index\.html|\.hidden\/x/);
  });

  it("exits 1 when given a directory with no HTML mockups", () => {
    const emptyDir = join(scratchRoot, "empty");
    mkdirSync(emptyDir, { recursive: true });
    const res = runNode(MOCKUP_FRAME, [emptyDir]);
    assert.equal(res.exitCode, 1);
    assert.match(res.stderr, /no mockup \*\.html files found/);
  });

  it("adds a fidelity filter only when 2+ levels are tagged", () => {
    const dir = join(scratchRoot, "fidelity");
    mkdirSync(dir, { recursive: true });
    const page = (name, meta) =>
      writeFileSync(
        join(dir, name),
        `<!DOCTYPE html><html lang="en"><head>${meta}<title>${name}</title></head><body><main><section><h1>Page</h1></section></main></body></html>`,
        "utf8"
      );
    const generate = () => {
      assert.equal(runNode(MOCKUP_FRAME, [dir]).exitCode, 0);
      return readFileSync(join(dir, "index.html"), "utf8");
    };

    page("a.html", '<meta name="recanica-fidelity" content="wireframe">');
    page("b.html", "");
    assert.doesNotMatch(generate(), /id="fid-filter"/);

    page("b.html", '<meta content="HIFI" name="recanica-fidelity">');
    const html = generate();
    assert.match(html, /id="fid-filter"/);
    assert.match(html, /data-fid="wireframe"[^>]*>Lo-Fi</);
    assert.match(html, /data-fid="hifi"[^>]*>Hi-Fi</);
    assert.doesNotMatch(html, /data-fid="midfi"/);

    const audit = JSON.parse(runNode(AUDIT, [join(dir, "index.html"), "--json"]).stdout);
    assert.deepEqual(audit.summary, { failCount: 0, warnCount: 0 });
  });

  it("does not throw when the browser refuses to change the URL hash (sandboxed preview)", () => {
    const dir = mkdtempSync(join(tmpdir(), "recanica-frame-sandbox-"));
    writeFileSync(join(dir, "a.html"), "<!doctype html><title>a</title><p>a</p>");
    writeFileSync(join(dir, "b.html"), "<!doctype html><title>b</title><p>b</p>");
    runNode(MOCKUP_FRAME, [dir]);
    const html = readFileSync(join(dir, "index.html"), "utf8");
    assert.match(html, /try \{ history\.replaceState\(null, '', nextHash\); \} catch/);
    rmSync(dir, { recursive: true, force: true });
  });

  it("--single embeds every page so a sandboxed viewer needs no side files", () => {
    const dir = mkdtempSync(join(tmpdir(), "recanica-frame-single-"));
    writeFileSync(join(dir, "a.html"), "<!doctype html><title>a</title><p>page-a-body</p>");
    writeFileSync(join(dir, "b.html"), "<!doctype html><title>b</title><p>page-b-body</p>");
    runNode(MOCKUP_FRAME, [dir, "--single"]);
    const html = readFileSync(join(dir, "index.html"), "utf8");
    assert.match(html, /page-a-body/);
    assert.match(html, /page-b-body/);
    assert.doesNotMatch(html, /<iframe[^>]* src=/);
    rmSync(dir, { recursive: true, force: true });
  });
});
