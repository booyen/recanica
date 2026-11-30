// Runs `recanica init` against throwaway fixture projects and checks the method-only result.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const data = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("@recanica/mcp/data"), "utf8"));
const cli = join(import.meta.dirname, "index.js");
const env = { ...process.env, NO_COLOR: "1" };
const run = (dir, ...args) => execFileSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8", env });
const runFail = (dir, ...args) => {
  const r = spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8", env });
  assert.notEqual(r.status, 0, `${args.join(" ")} should fail`);
  return r;
};
const fixture = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "recanica-"));
  for (const [f, c] of Object.entries(files)) {
    mkdirSync(join(dir, f, ".."), { recursive: true });
    writeFileSync(join(dir, f), c);
  }
  return dir;
};
const walk = (dir, base = "") => readdirSync(join(dir, base), { withFileTypes: true }).flatMap((entry) => {
  const p = join(base, entry.name);
  return entry.isDirectory() ? walk(dir, p) : [p];
});
const assertNoReferenceParts = (dir) => {
  const oldFile = /(^|\/)(ui|tokens|css|templates|components)(\/|$)|recanica[_-]?tokens|RecanicaTokens|(^|\/)recanica\.css$/i;
  const oldImport = /@recanica\/(ui|tokens|css)|@import\s+["']@recanica\/|\brc-[a-z][\w-]*|catalog\.json|anatomy\.json/;
  for (const file of walk(dir)) {
    assert.doesNotMatch(file, oldFile, `no reference-part file: ${file}`);
    const content = readFileSync(join(dir, file), "utf8");
    assert.doesNotMatch(content, oldImport, `no reference-part import in ${file}`);
  }
};

const CSS = '@import "tailwindcss";\n\nbody {}\n';
const cases = [
  ["nextjs", { dependencies: { next: "16.0.0", react: "19", tailwindcss: "^4.1.0" } }, { "app/globals.css": CSS }, ["app/globals.css"]],
  ["vite-react", { dependencies: { react: "19", vite: "7", tailwindcss: "4.1.0" } }, { "src/index.css": CSS }, ["src/index.css"]],
  ["tailwind-v3", { devDependencies: { tailwindcss: "^3.4.0" } }, { "src/index.css": "@tailwind base;\n" }, ["src/index.css"]],
  ["html", {}, { "index.html": "<html></html>" }, ["index.html"]],
  ["flutter", {}, { "pubspec.yaml": "name: app\n" }, ["pubspec.yaml"]],
  ["swiftui", {}, { "Package.swift": "// swift\n" }, ["Package.swift"]],
  ["compose", {}, { "app/build.gradle.kts": "android { buildFeatures { compose = true } }\n" }, ["app/build.gradle.kts"]],
  ["vue", { dependencies: { vue: "3.5", vite: "7" } }, { "src/assets/main.css": "body {}\n" }, ["src/assets/main.css"]],
  ["svelte", { dependencies: { svelte: "5", "@sveltejs/kit": "2" } }, { "src/app.css": "body {}\n" }, ["src/app.css"]],
  ["astro", { dependencies: { astro: "5" } }, { "src/styles/global.css": "body {}\n" }, ["src/styles/global.css"]],
  ["angular", { dependencies: { "@angular/core": "20" } }, { "src/styles.css": "body {}\n" }, ["src/styles.css"]],
];

for (const [stack, pkgFields, extra, untouched] of cases) {
  const fixtureFiles = { "package.json": JSON.stringify({ name: "fixture", ...pkgFields }), ...extra };
  const originals = Object.fromEntries(untouched.map((f) => [f, fixtureFiles[f]]));
  const dir = fixture(fixtureFiles);
  const out = run(dir, "init", "--yes", "--skip-install");
  assert.match(out, new RegExp(`stack\\s+.*${stack}`), `${stack}: detection`);

  const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
  assert.match(agents, /<!-- recanica:start -->[\s\S]*# UI: Recanica/);
  assert.match(agents, /Recanica supplies checks, not a house style/);
  assert.match(agents, /old kit is archived outside the product/);
  assert.doesNotMatch(agents, /optional reference material|reference kit|@recanica\/(ui|tokens|css)|\brc-[a-z]/);
  assert.ok(agents.length < 4000, `${stack}: AGENTS.md stays short (${agents.length} chars)`);
  assert.equal(readFileSync(join(dir, "CLAUDE.md"), "utf8"), "@AGENTS.md\n");

  for (const [name, files] of Object.entries(data.skills)) {
    for (const f of Object.keys(files)) assert.ok(existsSync(join(dir, ".claude/skills", name, f)), `${stack}: ${name}/${f}`);
  }
  const config = JSON.parse(readFileSync(join(dir, "recanica.config.json"), "utf8"));
  assert.equal(config.rules["hand-built"], "should", `${stack}: advisory config`);
  assert.ok(existsSync(join(dir, ".github/workflows/recanica.yml")), `${stack}: CI check`);
  assert.ok(existsSync(join(dir, ".claude/settings.json")), `${stack}: Claude hooks`);
  const writtenPkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  assert.equal(writtenPkg.scripts["check:ui"], "recanica check", `${stack}: check script`);
  assert.doesNotMatch(JSON.stringify(writtenPkg), /"@recanica\//, `${stack}: no reference packages installed`);

  for (const [f, content] of Object.entries(originals)) {
    assert.equal(readFileSync(join(dir, f), "utf8"), content, `${stack}: init does not wire ${f}`);
  }
  assertNoReferenceParts(dir);

  run(dir, "init", "--yes", "--skip-install"); // idempotent
  assert.equal((readFileSync(join(dir, "AGENTS.md"), "utf8").match(/recanica:start/g) ?? []).length, 1, `${stack}: AGENTS.md duplicated`);
  console.log(`✓ ${stack}: method-only init`);
}

const dry = fixture({ "pubspec.yaml": "name: app\n" });
run(dry, "init", "--dry-run");
assert.ok(!existsSync(join(dry, "AGENTS.md")), "dry run writes no AGENTS.md");
assert.ok(!existsSync(join(dry, "recanica.config.json")), "dry run writes no config");
assert.ok(!existsSync(join(dry, ".claude")), "dry run writes no skills or hooks");
console.log("✓ dry-run writes nothing");

const rules = run(dry, "rules");
assert.match(rules, /Recanica — working rules/);
assert.doesNotMatch(rules, /\{\{COLOR_TABLE\}\}|@recanica\/(ui|tokens|css)|get_tokens|list_components/);
assert.doesNotMatch(run(dry, "help"), /recanica (add|tokens)\b/);
console.log("✓ rules and help are method-only");

const bad = fixture({ "site.css": ":root {\n  --ring: var(--ring);\n}\n" });
const failed = runFail(bad, "check", "--json");
const report = JSON.parse(failed.stdout);
assert.ok(report.hits.some((h) => h.rule === "self-reference" && h.level === "error"), "check: a self-referencing variable blocks with evidence");
const good = fixture({ "app/page.tsx": "<p>Invoices</p>\n" });
assert.match(run(good, "check"), /0 must-fix/, "check: a clean project reports no blockers");
console.log("✓ check still blocks defects and reports advice");

const { suggestPatterns } = await import("./review.js");
const form = suggestPatterns({ path: "/settings/billing", title: "Billing settings", tables: 0, formFields: 14, bigNumbers: 0 });
assert.ok(form.some((s) => s.label === "Form page"), "review: a long form suggests a form page");
const table = suggestPatterns({ path: "/orders", title: "Orders", tables: 3, formFields: 0, bigNumbers: 0 });
assert.ok(table.some((s) => s.label === "Table with detail"), "review: tables suggest a detail view");
const overview = suggestPatterns({ path: "/", title: "Overview", tables: 0, formFields: 0, bigNumbers: 4 });
assert.ok(overview.some((s) => s.label === "Overview"), "review: metrics suggest an overview");
const reading = suggestPatterns({ path: "/about", title: "About", tables: 0, formFields: 0, bigNumbers: 0 });
assert.ok(reading.some((s) => s.label === "Reading page"), "review: a plain page suggests a reading structure");
for (const s of [...form, ...table, ...overview, ...reading]) {
  assert.doesNotMatch(JSON.stringify(s), /href|@recanica|catalog|demo/i, "review: suggestions carry no kit link");
}
console.log("✓ review suggests method-only page structures");

const hooked = fixture({ "package.json": JSON.stringify({ name: "fixture" }) });
execFileSync("git", ["init", "-q"], { cwd: hooked });
assert.match(run(hooked, "start", "--offline"), /not set up in this project yet[\s\S]*npx recanica init/);
run(hooked, "init", "--yes", "--skip-install");
const settings = JSON.parse(readFileSync(join(hooked, ".claude/settings.json"), "utf8"));
assert.match(JSON.stringify(settings.hooks.SessionStart), /recanica start/, "init: SessionStart hook");
assert.match(JSON.stringify(settings.hooks.Stop), /recanica guard --hook claude/, "init: Stop hook");
assert.match(readFileSync(join(hooked, ".githooks/pre-commit"), "utf8"), /recanica guard --staged/, "init: pre-commit hook");
run(hooked, "init", "--yes", "--skip-install");
assert.equal(JSON.parse(readFileSync(join(hooked, ".claude/settings.json"), "utf8")).hooks.Stop.length, 1, "init: hooks not duplicated");
assert.match(run(hooked, "start", "--offline"), /no project brief is recorded/, "start: after init, the next step is a brief");
console.log("✓ generated hooks and start point");

// The finish gate: one command, every stage, and no DONE without the rendered check.
const gate = fixture({
  "package.json": JSON.stringify({ name: "gate" }),
  "recanica.config.json": JSON.stringify({ project: { name: "Gate", brief: "docs/ui/BRIEF.md", flexibility: "guided", stack: "nextjs" } }),
  "docs/ui/BRIEF.md": "# Brief\n\nPurpose: test the finish gate.\n",
  "app/page.tsx": "<p>Invoices</p>\n",
});
const gateRun = runFail(gate, "verify");
const gateOut = gateRun.stdout + gateRun.stderr;
assert.match(gateOut, /NOT DONE/, "verify: no rendered check means not done");
assert.match(gateOut, /no url/, "verify: names the missing rendered check");
assert.ok(existsSync(join(gate, "docs/ui/VERIFY.md")), "verify: writes the record next to the decisions");
assert.match(readFileSync(join(gate, "docs/ui/VERIFY.md"), "utf8"), /verdict: NOT DONE/, "verify: records the verdict");
assert.match(run(gate, "start", "--offline"), /Last record: NOT DONE/, "start: shows the last verification");
console.log("✓ verify runs every stage and blocks DONE without rendered evidence");
