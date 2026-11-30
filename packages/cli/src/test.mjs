// Runs `recanica init` against throwaway fixture projects for each stack and checks the result.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createRequire as _cr } from "node:module";
const data = JSON.parse(readFileSync(_cr(import.meta.url).resolve("@recanica/mcp/data"), "utf8"));

const cli = join(import.meta.dirname, "index.js");
const run = (dir, ...args) => execFileSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
const fixture = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "recanica-"));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(dir, f, ".."), { recursive: true }); writeFileSync(join(dir, f), c); }
  return dir;
};

const cases = [
  ["nextjs", { "package.json": JSON.stringify({ dependencies: { next: "16.0.0", react: "19", tailwindcss: "^4.1.0" } }), "app/globals.css": '@import "tailwindcss";\n\nbody{}\n' },
    (d) => { const css = readFileSync(join(d, "app/globals.css"), "utf8"); assert.match(css, /@import "tailwindcss";\n@import "@recanica\/tokens\/theme.css";\n@source/); }],
  ["vite-react", { "package.json": JSON.stringify({ dependencies: { react: "19", vite: "7", tailwindcss: "4.1.0" } }), "src/index.css": '@import "tailwindcss";\n' },
    (d) => assert.match(readFileSync(join(d, "src/index.css"), "utf8"), /@recanica\/tokens\/theme.css/)],
  ["tailwind-v3", { "package.json": JSON.stringify({ devDependencies: { tailwindcss: "^3.4.0" } }), "src/index.css": "@tailwind base;\n" },
    (d) => assert.match(readFileSync(join(d, "src/index.css"), "utf8"), /^@import "@recanica\/tokens\/variables.css";/)],
  ["html", { "index.html": "<html></html>" }, (d) => assert.ok(readFileSync(join(d, "recanica/recanica.css"), "utf8").includes(".rc-btn"))],
  ["flutter", { "pubspec.yaml": "name: app\n" }, (d) => assert.match(readFileSync(join(d, "lib/theme/recanica_tokens.dart"), "utf8"), /ThemeData recanicaTheme/)],
  ["swiftui", { "Package.swift": "// swift" }, (d) => assert.match(readFileSync(join(d, "Recanica/RecanicaTokens.swift"), "utf8"), /enum Recanica/)],
  ["compose", { "app/build.gradle.kts": "android { buildFeatures { compose = true } }" }, (d) => assert.ok(existsSync(join(d, "app/src/main/java/com/aturanica/recanica/RecanicaTokens.kt")))],
];

for (const [stack, files, verify] of cases) {
  const dir = fixture(files);
  const out = run(dir, "init", "--yes", "--skip-install");
  assert.match(out, new RegExp(`stack\\s+.*${stack}`), `${stack}: detection`);
  verify(dir);
  const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
  assert.match(agents, /# UI: Recanica/);
  assert.equal(readFileSync(join(dir, "CLAUDE.md"), "utf8"), "@AGENTS.md\n");
  assert.match(readFileSync(join(dir, ".claude/skills/recanica-page/SKILL.md"), "utf8"), /name: recanica-page/, `${stack}: page skill installed`);
  assert.equal(JSON.parse(readFileSync(join(dir, "recanica.config.json"), "utf8")).rules["hand-built"], "should", `${stack}: advisory config`);
  assert.ok(existsSync(join(dir, ".github/workflows/recanica.yml")), `${stack}: CI check installed`);
  assert.ok(agents.length < 4000, `${stack}: AGENTS.md stays short (${agents.length} chars)`);
  run(dir, "init", "--yes", "--skip-install"); // idempotent: second run must not duplicate
  assert.equal((readFileSync(join(dir, "AGENTS.md"), "utf8").match(/recanica:start/g) ?? []).length, 1, `${stack}: AGENTS.md duplicated`);
  console.log(`✓ ${stack}`);
}
const dry = fixture({ "pubspec.yaml": "name: app\n" });
run(dry, "init", "--dry-run");
assert.ok(!existsSync(join(dry, "AGENTS.md")), "dry run must not write");
console.log("✓ dry-run writes nothing");
assert.match(run(dry, "tokens", "json"), /"background"/);
assert.match(run(dry, "rules"), /Recanica — working rules/);
console.log("✓ tokens, rules");

// recanica check: reports style advice but blocks only on objective defects and placeholder copy.
const bad = fixture({
  "app/page.tsx": [
    'export default () => <div className="bg-blue-500 font-bold text-[#333]">Seamless</div>',
    '<p style={{ color: "#ff0000" }} />',
    '<a className="bg-gradient-to-r from-white to-black" />',
    '<span>Ticket #1042</span>',
    '<b className="font-bold" /> {/* recanica-ignore: legacy */}',
    "<p>Your value proposition here</p>",
  ].join("\n"),
  "site.css": ":root {\n  --ring: var(--ring);\n}\n",
  "legacy/old.tsx": '<div className="bg-red-500" />',
  "recanica.config.json": JSON.stringify({ ignore: ["legacy/**"] }),
});
let failed = false;
let out;
try { out = run(bad, "check", "--json"); } catch (e) { failed = true; out = e.stdout; }
assert.ok(failed, "check must exit 1 on blockers");
const report = JSON.parse(out);
const rules = new Set(report.hits.map((h) => h.rule));
for (const r of ["palette-hue", "bold-weight", "arbitrary-color", "hard-coded-color", "gradient", "copy"]) assert.ok(rules.has(r), `check: ${r} is reported`);
for (const r of ["self-reference", "copy"]) assert.ok(report.hits.some((h) => h.rule === r && h.level === "error"), `check: ${r} blocks`);
assert.ok(!report.hits.some((h) => h.match === "#1042"), "ticket numbers are not colours");
assert.ok(!report.hits.some((h) => h.line === 5), "recanica-ignore respected");
assert.ok(!report.hits.some((h) => h.file.startsWith("legacy")), "config ignore respected");
const good = fixture({ "app/page.tsx": '<div className="rounded-2xl border bg-card p-panel text-muted-foreground">Invoices</div>' });
assert.match(run(good, "check"), /0 must-fix/);
{
  const rep = fixture({ "a.tsx": '<a className="flex items-center gap-4 bg-panel px-5 py-4 hover:bg-accent">A</a>', "b.tsx": '<a className="flex items-center gap-4 bg-panel px-5 py-4 hover:bg-accent">B</a>', "c.tsx": '<a className="hover:bg-accent flex items-center gap-4 bg-panel px-5 py-4">C</a>' });
  const r = JSON.parse(run(rep, "check", "--json"));
  assert.equal(r.hits.filter((h) => h.rule === "repeated-classes").length, 3, "check: a class string repeated 3× is flagged as a missing part");
}
{
  // A variable defined from itself is a must-fix; a file-glob "allow" accepts a should-rule (gradient art).
  const self = fixture({
    "site.css": ":root {\n  --ring: var(--ring);\n  --bg: var(--background);\n}\n",
    "art/hero.css": ".art { background: linear-gradient(90deg, var(--a), var(--b)); }\n",
    "recanica.config.json": JSON.stringify({ allow: [{ rule: "gradient", file: "art/**", reason: "Gradient artwork is the product" }] }),
  });
  let r; try { r = JSON.parse(run(self, "check", "--json")); } catch (e) { r = JSON.parse(e.stdout); }
  assert.equal(r.hits.filter((h) => h.rule === "self-reference").length, 1, "check: --ring: var(--ring) is flagged, --bg: var(--background) is not");
  assert.ok(!r.hits.some((h) => h.rule === "gradient"), "check: a file-glob allow accepts the gradient art");
  assert.equal(r.accepted, 1, "check: accepted deviations are counted");
}
console.log("✓ check");

// A fresh project after init: advice is reported, not used as a house-style gate.
{
  const proj = fixture({ "package.json": JSON.stringify({ dependencies: { next: "16.0.0", react: "19", tailwindcss: "^4.1.0" } }), "app/globals.css": '@import "tailwindcss";\n' });
  run(proj, "init", "--yes", "--skip-install");
  writeFileSync(join(proj, "app/page.tsx"), '<button className="px-4">Save</button>\n<div className="rounded-2xl border p-5">Card</div>\n');
  const out = run(proj, "check", "app");
  assert.match(out, /0 must-fix/, "init: style advice does not fail the build");
  assert.match(out, /hand-built/, "init: reuse is still reported as advice");
  assert.match(readFileSync(join(proj, "package.json"), "utf8"), /"check:ui": "recanica check"/);
  console.log("✓ new projects report reuse advice without enforcing a house style");
}

// Browser audits: prove copy and project-consistency rules fire on real violations (needs playwright).
{
  const { createRequire } = await import("node:module");
  const req = createRequire(join(import.meta.dirname, "../../../apps/docs/package.json"));
  let pw = null;
  try { pw = await import(req.resolve("playwright")); } catch { try { pw = await import(req.resolve("@playwright/test")); } catch {} }
  if (!pw) console.log("- skipped browser audit test (playwright not installed)");
  else {
    const { auditPage, auditSpec } = await import("./audit-browser.js");
    const { COPY_RULES_SOURCE } = await import("./copy-rules.js");
    const chromium = pw.chromium ?? pw.default.chromium;
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await page.setContent(`<html style="--radius:12px;--font-sans:Arial;--background:#fff;--foreground:#111;--border:#e5e5e5;--muted-foreground:#737373;--primary:#111;--primary-foreground:#fff">
      <body style="font-family:Arial;background:#fff;color:#111;margin:0">
        <p style="color:#ff0000">Red text</p>
        <p style="font-weight:700">Bold text</p>
        <button data-slot="button" style="height:36px;border-radius:4px">Square</button>
        <button data-slot="button" style="height:36px;border-radius:999px;padding-left:16px">A</button>
        <button data-slot="button" style="height:36px;border-radius:999px;padding-left:16px">B</button>
        <button data-slot="button" style="height:36px;border-radius:999px;padding-left:24px">Odd one out</button>
        <div style="border:1px solid #e5e5e5;border-radius:7px;width:300px;height:80px"></div>
        <p>A seamless experience.</p>
        <div style="display:flex;width:200px"><span style="width:20px;white-space:nowrap">A very long label here</span><span>Bar</span></div>
        <table style="width:220px"><tr><td style="width:30px">4. Grouping</td><td>What belongs together, and how to group it on the page</td></tr></table>
      </body></html>`);
    const spec = new Set((await page.evaluate(auditSpec, COPY_RULES_SOURCE)).map((i) => i.rule));

    // Busyness: a typical crowded legacy page must produce a rework plan, and point at the right patterns.
    const { auditBusyness } = await import("./audit-browser.js");
    const { suggestPatterns } = await import("./review.js");
    const busy = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const sizes = [10, 12, 13, 14, 15, 16, 18, 20, 24];
    await busy.setContent(`<html style="--primary:#111"><body style="margin:0;font-family:Arial">
      <aside>${Array.from({ length: 20 }, (_, i) => `<a href="/x${i}">Item ${i}</a>`).join("")}</aside>
      <main>
        ${sizes.map((s) => `<p style="font-size:${s}px;margin:0">Size ${s}</p>`).join("")}
        ${[1, 2, 3].map((i) => `<button data-variant="default" style="background:#111;color:#fff">Action ${i}</button>`).join("")}
        <div style="border:1px solid #ddd;border-radius:12px;padding:8px"><div style="border:1px solid #ddd;border-radius:12px;padding:8px"><div style="border:1px solid #ddd;border-radius:12px;padding:8px;width:200px">Deep</div></div></div>
        <table><tr>${Array.from({ length: 10 }, (_, i) => `<th>Col ${i}</th>`).join("")}</tr></table>
        <form>${Array.from({ length: 14 }, (_, i) => `<label>F${i} <input name="f${i}"></label>`).join("")}</form>
      </main></body></html>`);
    const report = await busy.evaluate(auditBusyness);
    const relaxed = await busy.evaluate(auditBusyness, { tableColumns: 12 });
    assert.ok(!relaxed.findings.some((f) => f.rule === "busy-table"), "thresholds: a project limit changes the result");
    const found = new Set(report.findings.map((f) => f.rule));
    for (const r of ["busy-primary", "busy-type", "busy-nesting", "busy-table", "busy-form", "busy-nav", "tiny-text", "no-title"]) assert.ok(found.has(r), `review: ${r} should fire`);
    assert.ok(report.findings.every((f) => f.fix && f.fix.length > 20), "review: every finding carries a Recanica fix");
    const sugg = suggestPatterns({ path: "/settings/billing", title: "Billing settings", tables: 0, formFields: 14, bigNumbers: 0 }, data.appLibrary);
    assert.ok(sugg.some((s) => /settings/i.test(s.label)), "review: settings page maps to a settings pattern");
    console.log("✓ review finds busyness and suggests patterns");

    // Quality: UX/UI/layout measures must fail a page with known problems, and the scorecard must reflect it.
    const { auditQuality } = await import("./audit-browser.js");
    const { scorePage } = await import("./review.js");
    const bad = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await bad.setContent(`<html><body style="margin:0;font-family:Arial;font-size:16px;background:#fff;color:#111">
      <style>*:focus{outline:none}</style>
      <nav><a href="/a">Alpha</a><a href="/b">Beta</a><a href="about:blank">Here</a></nav>
      <main style="padding:13px">
        <h1 style="font-size:16px">Settings</h1>
        <p style="color:#bbb">Low contrast helper text that nobody can read comfortably on white.</p>
        <p style="width:1200px">${"Long line of text that keeps going. ".repeat(12)}</p>
        <div style="padding:13px;margin-top:7px;gap:9px;display:flex"><span style="padding-left:11px">a</span><span style="padding-top:15px">b</span></div>
        ${[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x) => `<p style="margin-left:${x}px;width:200px">Edge ${x}</p>`).join("")}
        <section style="width:1000px"><p style="max-width:640px">${"Capped paragraph next to a full-width table. ".repeat(5)}</p><div style="height:40px;border:1px solid #ccc">Full-width block</div><p style="max-width:640px">${"Another capped paragraph in the same column. ".repeat(5)}</p></section>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;width:900px"><div>${Array.from({ length: 10 }, (_, i) => `<p>Rule ${i}</p>`).join("")}</div><div><p>Built into tokens</p></div><div><p>Checked by audit</p></div></div>
        <div style="width:600px"><p style="margin:0">Intro sentence</p><div style="border:1px solid #ccc;border-radius:12px;height:40px;margin-top:4px">Table</div><p style="margin:24px 0 0">Then text</p><p style="margin:40px 0 0">More</p><p style="margin:8px 0 0">And more</p><p style="margin:60px 0 0">Last</p></div>
        ${["Billing", "Speed", "Security"].map((e) => `<div><p style="font-size:12px">${e}</p><h2 style="font-size:30px">${e} you can trust</h2></div>`).join("")}
        <input aria-invalid="true" aria-label="Email">
        <button>Submit</button><a href="/more">Learn more</a>
      </main></body></html>`);
    const q = await bad.evaluate(auditQuality);
    const qr = new Set(q.findings.map((f) => f.rule));
    for (const r of ["contrast", "line-length", "flat-hierarchy", "vague-labels", "spacing-rhythm", "alignment", "error-wiring", "two-right-edges", "uneven-columns", "cramped", "rhythm", "eyebrows", "redundant-eyebrow"]) assert.ok(qr.has(r), `quality: ${r} should fire`);
    const scored = scorePage({ findings: [], quality: q.findings, spec: [], desktop: [], mobile: [{ rule: "page-overflow", detail: "x" }], focusVisible: false });
    assert.ok(scored.overall < 85, `quality: a bad page must score under 85 (got ${scored.overall})`);
    assert.ok(scored.scores.readability < 85 && scored.scores.usability < 85 && scored.scores.layout < 85 && scored.scores.responsiveness < 100, "quality: weak dimensions show up");
    console.log(`✓ quality rules fire; bad page scores ${scored.overall}/100`);
    // Links inside a closed <details> (a collapsed FAQ answer) are not unnamed controls; an empty link is.
    const faq = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await faq.setContent(`<main><details><summary>Is it free?</summary><p>See the <a href="/privacy">Privacy Policy</a>.</p></details><a href="/empty" style="display:inline-block;width:24px;height:24px"></a></main>`);
    const unnamed = (await faq.evaluate(auditPage)).filter((i) => i.rule === "unnamed-control");
    assert.equal(unnamed.length, 1, "audit: only the empty link is unnamed, not the link in the closed answer");
    // Ragged section + lone word: a narrow section against the left edge, a heading ending on one word.
    await faq.setContent(`<main style="max-width:1152px;margin:0 auto"><section><h2 style="font:20px/1.2 monospace;width:19ch">aaaaaaaaa bbbbbbbbb c</h2><div style="height:80px"></div></section><section><h2>Two</h2><div style="height:80px"></div></section><section><h2 style="font-size:48px;max-width:720px">Free to start. Pro when you ship.</h2><div style="max-width:880px;height:80px"></div></section></main>`);
    const edges = new Set((await faq.evaluate(auditQuality)).findings.map((f) => f.rule));
    assert.ok(edges.has("ragged-section") && edges.has("lone-word"), "quality: ragged-section and lone-word fire");
    // Gradient-filled text is measured by its colour stops: light stops on black pass, a near-black stop fails.
    const grad = (stops) => `<main style="background:#000;padding:40px"><h1 style="font-size:16px;color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(90deg,${stops})">Living backgrounds</h1></main>`;
    await faq.setContent(`<html><body style="margin:0;background:#000">${grad("#f0e6ff, #c8f5ff")}</body></html>`);
    assert.ok(!(await faq.evaluate(auditQuality)).findings.some((f) => f.rule === "contrast"), "quality: light gradient text on black passes contrast");
    await faq.setContent(`<html><body style="margin:0;background:#000">${grad("#f0e6ff, #111111")}</body></html>`);
    assert.ok((await faq.evaluate(auditQuality)).findings.some((f) => f.rule === "contrast"), "quality: a near-black gradient stop fails contrast");
    console.log("✓ closed FAQ links are not unnamed; ragged sections and lone words fire; gradient text measured by its stops");
    // A sidebar with overflow-y:auto and a long label scrolls sideways; the Recanica sidebar part doesn't, and says the label is too long.
    const css = readFileSync(join(import.meta.dirname, "../../css/src/components.css"), "utf8");
    const side = (cls) => `<html><body style="margin:0"><style>${css}</style><nav class="${cls}" style="height:300px;width:180px"><a class="rc-nav-item" href="/n"><span>Nav item</span></a><a class="rc-nav-item" href="/b"><span>Breadcrumb and pagination with a much longer label</span></a></nav><div data-scroll="x" style="display:block;overflow-x:auto;width:200px"><div style="width:600px">wide strip</div></div></body></html>`;
    await faq.setContent(side("x").replace('class="x" style="', 'style="overflow-y:auto;').replaceAll('class="rc-nav-item"', 'style="display:block;white-space:nowrap"'));
    const handMade = (await faq.evaluate(auditPage)).map((i) => i.rule);
    assert.ok(handMade.includes("sideways-scroll"), "audit: a hand-made sidebar that scrolls sideways fires");
    assert.equal(handMade.filter((r) => r === "sideways-scroll").length, 1, "audit: a data-scroll=x strip is not flagged");
    await faq.setContent(side("rc-sidebar"));
    const part = (await faq.evaluate(auditPage)).map((i) => i.rule);
    assert.ok(!part.includes("sideways-scroll") && !part.includes("truncated-label") && !part.includes("text-overflow"), `audit: the rc-sidebar part keeps long labels whole (${part})`);
    const lines = await faq.evaluate(() => { const s = document.querySelectorAll(".rc-nav-item span")[1]; return Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight || "20")); });
    assert.ok(lines >= 2, "audit: the long label wraps onto a second line");
    await faq.setContent(side("rc-sidebar").replace("</style>", "</style><style>.rc-nav-item span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>"));
    assert.ok((await faq.evaluate(auditPage)).some((i) => i.rule === "truncated-label"), "audit: a menu label cut off with … fails");
    console.log("✓ sideways-scrolling columns fire; sidebar labels wrap, and cut-off labels fail");
    const layout = new Set((await page.evaluate(auditPage)).map((i) => i.rule));
    await browser.close();
    for (const r of ["spec-copy", "inconsistent"]) assert.ok(spec.has(r), `audit: ${r} should fire`);
    for (const r of ["spec-color", "spec-weight", "spec-button", "spec-radius"]) assert.ok(!spec.has(r), `audit: ${r} must not prescribe a house look`);
    assert.ok(layout.has("overlap"), "audit: overlap should fire");
    assert.ok(layout.has("wrapped-label"), "audit: a wrapped table label should fire");
    console.log("✓ audit rules fire on violations");
  }
}

// Levels: should-rules can be deviated from with a reason; must-rules can't; thresholds are the project's.
{
  const { classify } = await import("./config.js");
  const { levelOf, auditBusyness } = await import("./audit-browser.js");
  const issues = [{ rule: "busy-table", detail: "9 columns" }, { rule: "contrast", detail: "2.1:1" }];
  const config = { rules: {}, thresholds: {}, allow: [
    { rule: "busy-table", path: "/reports/**", reason: "Finance compares nine columns side by side" },
    { rule: "contrast", reason: "Brand guideline says so" },
  ] };
  const r = classify(issues, "/reports/q4", config, levelOf);
  assert.equal(r.accepted.length, 1, "levels: should-rule accepted with a reason");
  assert.equal(r.must.length, 1, "levels: a must-rule can't be allowed away");
  const other = classify(issues, "/dashboard", config, levelOf);
  assert.equal(other.should.length, 1, "levels: an allow entry only covers its path");
  const { loadConfig } = await import("./config.js");
  const dir = fixture({ "recanica.config.json": JSON.stringify({ allow: [{ rule: "busy-table", reason: "ok" }] }) });
  assert.equal(loadConfig(dir).allow.length, 0, "levels: an allow entry without a real reason is ignored");
  console.log("✓ must / should levels and accepted deviations");
}

// Kickoff questionnaire: answers become config, a readable record and the first decisions; a changed answer supersedes.
{
  const proj = fixture({ "package.json": JSON.stringify({ dependencies: { next: "16.0.0", react: "19", tailwindcss: "^4.1.0" } }), "app/globals.css": '@import "tailwindcss";\n' });
  run(proj, "init", "--yes", "--skip-install");
  writeFileSync(join(proj, "app/page.tsx"), "<p>Orders</p>\n");
  assert.match(run(proj, "check", "app"), /No project brief recorded/, "brief: a project set up with init but no brief is flagged as advice");
  const answers = { name: "Kedai admin", role: "guest", owns: ["src/ui/**"], approver: "Aina", stack: "nextjs", flexibility: "guided", openZones: ["src/ui/campaign/**"] };
  writeFileSync(join(proj, "answers.json"), JSON.stringify(answers));
  run(proj, "kickoff", "--answers", "answers.json", "--date", "2026-11-26");
  const cfg = JSON.parse(readFileSync(join(proj, "recanica.config.json"), "utf8"));
  assert.equal(cfg.project.role, "guest", "kickoff: role recorded");
  assert.deepEqual(cfg.scope.owns, ["src/ui/**"], "kickoff: guest scope recorded");
  assert.equal(cfg.zones[0].flexibility, "open", "kickoff: open zone recorded");
  assert.ok(existsSync(join(proj, "docs/ui/KICKOFF.md")) && existsSync(join(proj, "docs/ui/PROPOSALS.md")), "kickoff: record and proposals log written");
  assert.equal((readFileSync(join(proj, "docs/ui/DECISIONS.md"), "utf8").match(/^## D-/gm) ?? []).length, 3, "kickoff: role, flexibility and stack seeded as decisions");
  assert.doesNotMatch(run(proj, "check", "app"), /No project brief recorded/, "kickoff: brief flag cleared");
  writeFileSync(join(proj, "answers.json"), JSON.stringify({ ...answers, flexibility: "locked" }));
  run(proj, "kickoff", "--answers", "answers.json", "--date", "2026-11-27");
  const list = run(proj, "decisions", "list");
  assert.match(list, /D-002\s+superseded by D-004/, "kickoff: a changed answer supersedes the old decision");
  assert.equal((list.match(/^D-/gm) ?? []).length, 4, "kickoff: unchanged answers add nothing");
  assert.match(run(proj, "decisions", "lint"), /0 must-fix/, "kickoff: the seeded log is valid");
  assert.match(run(proj, "kickoff", "--questions"), /flexibility/, "kickoff: questions printable for agents");
  console.log("✓ kickoff questionnaire → config, record, decisions; re-run supersedes");
}

// Guest scope, flexibility zones and decision-log guards in `recanica check`.
{
  const proj = fixture({
    "recanica.config.json": JSON.stringify({ project: { role: "guest", flexibility: "guided" }, scope: { owns: ["src/ui/**"] }, zones: [{ files: "src/ui/campaign/**", flexibility: "open" }] }),
    "src/ui/form.tsx": '<button className="px-4">Save</button>\n',
    "src/ui/campaign/hero.tsx": '<button className="px-4">Shop the sale</button>\n',
    "src/server/admin.tsx": '<button className="bg-blue-500">Go</button>\n',
    "docs/ui/DECISIONS.md": "# UI\n\n## T-001 · Raw tables in reports\n- Date: 2026-11-26\n- Status: active\n- Seen as: hand-styled tables\n- Cause: copied from the old app\n- Decision: Reports use ReferenceTable\n- Guard: pattern:/<table/ in src/ui/**\n",
    "src/ui/report.tsx": "<table>{rows}</table>\n",
  });
  let r; try { r = JSON.parse(run(proj, "check", "--json")); } catch (e) { r = JSON.parse(e.stdout); }
  const at = (f, rule) => r.hits.filter((h) => h.file === f && h.rule === rule);
  assert.equal(at("src/ui/form.tsx", "hand-built")[0]?.level, "warn", "scope: reuse advice never blocks the build by itself");
  assert.equal(at("src/ui/campaign/hero.tsx", "hand-built")[0]?.level, "warn", "zones: an open zone also reports reuse as advice");
  assert.ok(!r.hits.some((h) => h.file.startsWith("src/server")) && r.advisory === 2, "scope: outside the UI scope findings are advisory only");
  assert.equal(at("src/ui/report.tsx", "T-001")[0]?.level, "error", "decisions: a trap's pattern guard fails the build");
  console.log("✓ guest scope, flexibility zones and trap guards");
}

// Decision-log lint: the log stays usable (reasons, alternatives, real guards).
{
  const proj = fixture({
    "recanica.config.json": JSON.stringify({ project: { role: "owner" } }),
    "docs/ui/DECISIONS.md": [
      "# UI", "",
      "## D-001 · Cards for settings", "- Date: 2026-11-26", "- Status: active", "- Decision: Settings use cards", "- Why: better UX", "- Guard: rule:not-a-rule", "",
      "## T-001 · Margins on blocks", "- Date: 2026-11-26", "- Status: active", "- Seen as: uneven gaps", "- Cause: blocks spaced themselves", "- Decision: containers own spacing", "- Guard: review", "",
      "## D-002 · Tables scroll", "- Date: 2026-11-26", "- Status: superseded by D-009", "- Decision: Unleash seamless tables", "- Why: Finance compares nine columns side by side on laptops", "- Rejected: cards", "- Guard: rule:busy-table", "",
    ].join("\n"),
  });
  let out; try { out = run(proj, "decisions", "lint"); } catch (e) { out = e.stdout; }
  for (const [re, what] of [[/D-001\s+"Why" is too vague/, "vague why"], [/rule:not-a-rule doesn't exist/, "unknown rule"], [/T-001\s+a trap needs a mechanical guard/, "trap without guard"],
    [/superseded by D-009, which isn't in the log/, "dangling supersede"], [/D-001\s+no "Rejected"/, "missing alternatives"], [/D-002\s+decision: .*seamless/i, "slop in the log"]]) assert.match(out, re, `decisions lint: ${what}`);
  assert.match(run(proj, "decisions", "brief"), /D-001 Cards for settings/, "decisions: brief lists entries in force");
  assert.doesNotMatch(run(proj, "decisions", "brief"), /D-002/, "decisions: brief leaves out superseded entries");
  console.log("✓ decision log lint and brief");
}

// Slop: text mode for agents' own words, and source mode with a score.
{
  const dir = fixture({ "a.tsx": '<p>Experience the future ✨</p>\n<div className="absolute -top-40 h-96 rounded-full bg-foreground/10 blur-3xl" />\n', "b.tsx": "<p>Most invoices are paid within 3 days.</p>\n" });
  let failed = false, out = "";
  try { out = run(dir, "slop", "--text", "Great question! Unleash the power of our next-gen, seamless platform. Replace this with your value proposition here."); } catch (e) { failed = true; out = e.stdout; }
  assert.ok(failed && /assistant voice/.test(out) && /next-gen/.test(out) && /placeholder copy left in/.test(out), "slop: warns on hype and blocks on placeholder copy");
  assert.match(run(dir, "slop", "--text", "Most invoices are paid within 3 days."), /100\/100/, "slop: plain, specific copy scores 100");
  let r; try { r = JSON.parse(run(dir, "slop", "--json")); } catch (e) { r = JSON.parse(e.stdout); }
  const a = r.byFile.find((f) => f.file === "a.tsx");
  assert.ok(a && a.hits.some((h) => /Emoji/.test(h.message)) && a.hits.some((h) => /blur blob/.test(h.message)), "slop: design defaults found (emoji, blur blob)");
  assert.ok(!r.byFile.some((f) => f.file === "b.tsx"), "slop: clean file not listed");
  console.log("✓ slop checker: copy and design");
}

// Any stack: non-React web frameworks get the rc-* parts; guests get the guest rules.
{
  for (const [deps, stack, css] of [[{ vue: "3.5", vite: "7" }, "vue", "src/assets/main.css"], [{ svelte: "5", "@sveltejs/kit": "2" }, "svelte", "src/app.css"], [{ astro: "5" }, "astro", "src/styles/global.css"], [{ "@angular/core": "20" }, "angular", "src/styles.css"]]) {
    const d = fixture({ "package.json": JSON.stringify({ dependencies: deps }) });
    assert.match(run(d, "init", "--yes", "--skip-install"), new RegExp(`stack\\s+.*${stack}`), `${stack}: detected`);
    assert.match(readFileSync(join(d, css), "utf8"), /@import "@recanica\/css";/, `${stack}: css wired`);
    const agents = readFileSync(join(d, "AGENTS.md"), "utf8");
    assert.match(agents, /`rc-page-header`/, `${stack}: AGENTS.md names the rc-* parts`);
    assert.doesNotMatch(agents, /`PageHeader`/, `${stack}: AGENTS.md doesn't name React parts`);
    writeFileSync(join(d, "src/Form.vue"), '<template><button class="rc-btn rc-btn--brand">Save</button><button class="px-4">Raw</button></template>\n');
    let r; try { r = JSON.parse(run(d, "check", "src", "--json")); } catch (e) { r = JSON.parse(e.stdout); }
    assert.equal(r.hits.filter((h) => h.rule === "hand-built").length, 1, `${stack}: an rc-* element is the part; a raw one is hand-built`);
  }
  const g = fixture({ "package.json": JSON.stringify({ dependencies: { next: "16", react: "19", tailwindcss: "^4.1.0" } }), "app/globals.css": '@import "tailwindcss";\n' });
  run(g, "init", "--yes", "--skip-install", "--role", "guest", "--owns", "src/ui/**");
  const agents = readFileSync(join(g, "AGENTS.md"), "utf8");
  assert.match(agents, /guest in this codebase/, "guest: AGENTS.md carries the guest rules");
  assert.ok(agents.length < 4000, `guest: AGENTS.md stays short (${agents.length})`);
  assert.deepEqual(JSON.parse(readFileSync(join(g, "recanica.config.json"), "utf8")).scope.owns, ["src/ui/**"], "guest: init records the scope");
  console.log("✓ vue, svelte, astro, angular get rc-* parts; guest init");
}

// One start point, and guards that run on their own.
{
  const d = fixture({ "package.json": JSON.stringify({ dependencies: { next: "16", react: "19", tailwindcss: "^4.1.0" } }), "app/globals.css": '@import "tailwindcss";\n' });
  assert.match(run(d, "start"), /not set up in this project yet[\s\S]*npx recanica init/, "start: points an empty project at init");
  execFileSync("git", ["init", "-q"], { cwd: d });
  run(d, "init", "--yes", "--skip-install");
  assert.match(run(d, "start"), /no project brief is recorded/, "start: after init, the next step is a short brief");
  const settings = JSON.parse(readFileSync(join(d, ".claude/settings.json"), "utf8"));
  assert.match(JSON.stringify(settings.hooks.SessionStart), /recanica start/, "init: SessionStart hook");
  assert.match(JSON.stringify(settings.hooks.Stop), /recanica guard --hook claude/, "init: Stop hook");
  assert.match(readFileSync(join(d, ".githooks/pre-commit"), "utf8"), /recanica guard --staged/, "init: pre-commit hook");
  run(d, "init", "--yes", "--skip-install");
  assert.equal(JSON.parse(readFileSync(join(d, ".claude/settings.json"), "utf8")).hooks.Stop.length, 1, "init: hooks not duplicated");
  assert.match(readFileSync(join(d, "AGENTS.md"), "utf8"), /npx recanica start/, "AGENTS.md: names the start point");
  // guard: clean when nothing UI changed; style advice is reported but never blocks the turn.
  assert.match(run(d, "guard"), /clean|no changed/, "guard: clean project passes");
  writeFileSync(join(d, "app/page.tsx"), 'export default () => <div className="bg-gradient-to-r p-[13px]">Hi</div>;\n');
  let result = spawnSync(process.execPath, [cli, "guard", "--hook", "claude"], { cwd: d, input: JSON.stringify({ session_id: `advice-${Date.now()}` }), encoding: "utf8" });
  assert.equal(result.status, 0, "guard --hook claude: style advice does not block");
  assert.match(result.stderr, /not blocking/, "guard: says why advice does not block");
  // An objective defect still blocks with evidence and a fix.
  writeFileSync(join(d, "app/globals.css"), ':root {\n  --ring: var(--ring);\n}\n');
  result = spawnSync(process.execPath, [cli, "guard", "--hook", "claude"], { cwd: d, input: JSON.stringify({ session_id: `blocker-${Date.now()}` }), encoding: "utf8" });
  assert.equal(result.status, 2, "guard --hook claude: objective defects block the turn");
  assert.match(result.stderr, /CSS variable defined from itself/, "guard: names the evidence-backed finding");
  console.log("✓ start points to the next step; init installs guards; only objective defects block");
}

// The AI-slop list: each mechanical item is caught; the real thing it's mistaken for is not.
{
  const d = fixture({ "recanica.config.json": "{}", "src/bad.tsx": [
    '<p className="text-xs uppercase tracking-wide">Features</p>',
    "<h2>Everything you get</h2>",
    '<span>01</span> <span>§3 Pricing</span>',
    '<TableHead>Status <Badge>New</Badge></TableHead>',
    '<div className="rounded-2xl border border-l-4 border-l-brand">Note</div>',
    '<button className="rounded-full" onClick={() => setFilter("paid")}>Paid</button>',
    '<div className="transition-all hover:scale-105">x</div>',
  ].join("\n") + "\n", "src/good.tsx": [
    '<time className="text-xs text-muted-foreground">{post.date}</time>',
    "<h2>Release notes</h2>",
    '<span className="text-xs">{i + 1}</span>',
    '<blockquote className="border-l-2 pl-4">Quote</blockquote>',
    '<p>Tan Wei Ming</p><span>{String(t.m).padStart(2, "0")}</span>',
  ].join("\n") + "\n" });
  let r; try { r = JSON.parse(run(d, "check", "src", "--json", "--all")); } catch (e) { r = JSON.parse(e.stdout); }
  const rules = (f) => new Set(r.hits.filter((h) => h.file === f).map((h) => h.rule));
  for (const id of ["eyebrow", "numbered-label", "section-sign", "badge-in-header", "accent-border", "pill-filter", "transition-all", "hover-zoom"])
    assert.ok(rules("src/bad.tsx").has(id), `slop: ${id} caught`);
  assert.deepEqual([...rules("src/good.tsx")], [], `slop: dates, step numbers, quotes, names and clocks pass (${[...rules("src/good.tsx")]})`);
  assert.match(run(d, "slop", "--list"), /01, 02, 03[\s\S]*Tabs/, "slop --list prints the list");
  console.log("✓ AI-slop list: caught and not over-caught");
}

// Kickoff in plain words: "who's building this" decides what else is asked and the defaults.
{
  const { QUESTIONS, questionsFor } = await import("./kickoff.js");
  for (const q of QUESTIONS) {
    assert.ok(q.type === "text" && !q.options ? ["name", "purpose"].includes(q.id) : q.options?.length, `kickoff: ${q.id} has fixed options`);
    assert.doesNotMatch(q.q, /\b(glob|token|flexib|owner|guest|stack|locale|scope|UI work)\b/i, `kickoff: ${q.id} asks without jargon`);
  }
  const soloAsked = questionsFor({ team: "solo" }).map((q) => q.id);
  for (const id of ["owns", "approver", "openZones"]) assert.ok(!soloAsked.includes(id), `kickoff: solo isn't asked ${id}`);
  assert.ok(questionsFor({ team: "guest" }).some((q) => q.id === "owns"), "kickoff: guest is asked which parts are theirs");
  const d = fixture({ "pubspec.yaml": "name: app\n" });
  writeFileSync(join(d, "a.json"), JSON.stringify({ team: "solo", name: "Klinik app" }));
  run(d, "kickoff", "--answers", "a.json");
  const p = JSON.parse(readFileSync(join(d, "recanica.config.json"), "utf8")).project;
  assert.equal(p.role, "owner"); assert.equal(p.done.reviewer, "me", "kickoff: solo → you check the pages");
  assert.match(readFileSync(join(d, "docs/ui/KICKOFF.md"), "utf8"), /You have looked at it/);
  writeFileSync(join(d, "a.json"), JSON.stringify({ team: "team" }));
  run(d, "kickoff", "--answers", "a.json");
  assert.equal(JSON.parse(readFileSync(join(d, "recanica.config.json"), "utf8")).project.flexibility, "locked", "kickoff: a bigger team defaults to very strict");
  console.log("✓ kickoff: plain questions, fixed options, team-aware defaults");
}

// Consistency over time: the guard looks at changed pages on the dev server; report and upgrade exist.
{
  const { routesFor } = await import("./guard.js");
  assert.deepEqual(routesFor(["app/(marketing)/pricing/page.tsx", "app/orders/[id]/page.tsx", "src/routes/blog/+page.svelte"]), ["/pricing", "/blog"], "guard: routes from changed files, groups dropped, dynamic skipped");
  assert.deepEqual(routesFor(["src/components/Button.tsx"]), ["/"], "guard: a changed shared part → look at the home page");
  const { createServer } = await import("node:http");
  const d = fixture({ ".gitignore": "node_modules\n", "package.json": "{}", "index.html": '<html><body style="margin:0"><nav style="width:180px;height:300px;overflow-y:auto"><a href="/a" style="display:block;white-space:nowrap">Breadcrumb and pagination with a long label</a></nav></body></html>' });
  const server = createServer((req, res) => { res.setHeader("content-type", "text/html"); res.end(readFileSync(join(d, "index.html"))); });
  await new Promise((r) => server.listen(0, r));
  writeFileSync(join(d, "recanica.config.json"), JSON.stringify({ devUrl: `http://localhost:${server.address().port}` }));
  execFileSync("git", ["init", "-q"], { cwd: d });
  // The fixture uses the repo's Playwright (apps/docs), as a project would use its own.
  const { symlinkSync, realpathSync } = await import("node:fs");
  try { mkdirSync(join(d, "node_modules/@playwright"), { recursive: true }); symlinkSync(realpathSync(join(import.meta.dirname, "../../../apps/docs/node_modules/@playwright/test")), join(d, "node_modules/@playwright/test")); } catch {}
  let code = 0, out = "";
  // Async: the test's own web server has to keep answering while the guard runs.
  const { execFile } = await import("node:child_process");
  await new Promise((r) => execFile(process.execPath, [cli, "guard", "--render"], { cwd: d, encoding: "utf8" }, (e, so) => { code = e ? e.code : 0; out = so; r(); }));
  server.close();
  if (/Playwright isn't installed/.test(out)) console.log("  (skipped rendered guard: no Playwright)");
  else { assert.equal(code, 1, `guard --render: a sideways-scrolling page fails (${out})`); assert.match(out, /sideways-scroll/, "guard --render: names the rule"); }
  const rep = JSON.parse(run(d, "report", "--offline", "--json"));
  assert.equal(rep.kickoff, false); assert.notEqual(rep.status, "on track", "report: no kickoff is not on track");
  assert.match(run(d, "report", "--offline"), /## Next[\s\S]*kickoff/, "report: says what to do next");
  assert.match(run(d, "help"), /recanica upgrade/, "help lists upgrade");
  console.log("✓ guard looks at changed pages; report scores the project; upgrade is available");
}
