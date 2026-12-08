import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "fresh-check.mjs");
const root = mkdtempSync(join(tmpdir(), "recanica-fresh-"));
after(() => rmSync(root, { recursive: true, force: true }));
const run = (...args) => execFileSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
const page = (font, colour, sections) => `<style>body{font-family:"${font}",sans-serif;color:${colour}}</style><main>${sections.map(([h, x]) => `<section><h2>${h}</h2>${x}</section>`).join("")}</main>`;
const PHOTO = "<img src=a.jpg>", TABLE = "<table></table>", LIST = "<ul></ul>";

const old = page("Inter", "#1b5fa8", [["Fresh bread daily", PHOTO], ["Our bakers", LIST], ["Visit us", PHOTO]]);
writeFileSync(join(root, "old.html"), old);
writeFileSync(join(root, "recolour.html"), old.replace("#1b5fa8", "#a81b1b").replace("Inter", "Archivo"));
writeFileSync(join(root, "fresh.html"), page("Gloock", "#0b6b45", [["What time does it leave the oven?", TABLE], ["Order before six", "<p>x</p>"]]));

describe("fresh-check.mjs", () => {
  it("flags a page that only changed its colour and font", () => {
    const [r] = JSON.parse(run(join(root, "old.html"), join(root, "recolour.html"), "--json"));
    assert.equal(r.tooClose, true);
    assert.deepEqual(r.same, ["content", "opening picture", "section order"]);
  });

  it("accepts a page with a new look, content and structure", () => {
    const [r] = JSON.parse(run(join(root, "old.html"), join(root, "fresh.html"), "--json"));
    assert.equal(r.tooClose, false);
  });

  it("remembers the old look of a React project and compares later work with it", () => {
    const dir = join(root, "app");
    mkdirSync(join(dir, "node_modules"), { recursive: true });
    writeFileSync(join(dir, "node_modules", "x.css"), 'body{font-family:"Ignored"}');
    writeFileSync(join(dir, "Home.tsx"), 'import { Inter } from "next/font/google";\nexport default () => <main><section className="bg-blue-600"><h1>Fresh bread daily</h1><Image src="a" /></section><section><h2>Our bakers</h2><ul /></section></main>');
    const saved = join(root, "old-look.json");
    assert.match(run(dir, "--save", saved), /fonts: inter\n\s+colours: hue 210\n\s+opens with: photo/);
    const [r] = JSON.parse(run(saved, dir, "--json"));
    assert.equal(r.tooClose, true);
  });
});
