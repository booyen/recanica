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
    assert.deepEqual(r.same, ["palette", "content", "opening picture", "section order"]);
  });

  it("accepts a page with a new look, content and structure", () => {
    const [r] = JSON.parse(run(join(root, "old.html"), join(root, "fresh.html"), "--json"));
    assert.equal(r.tooClose, false);
  });

  it("does not call a black page and a white page the same just because neither uses colour", () => {
    writeFileSync(join(root, "black.html"), '<style>body{background:#000;color:#fff;font-family:"Inter"}h1{font-size:4rem}</style><section><h1>Alpha page one</h1></section>');
    writeFileSync(join(root, "white.html"), '<style>body{background:#fff;color:#111;font-family:"Public Sans"}h1{font-size:3rem}</style><section><h1>Beta other words</h1></section>');
    const [r] = JSON.parse(run(join(root, "black.html"), join(root, "white.html"), "--json"));
    assert.equal(r.result.palette, "new");
    assert.equal(r.tooClose, false);
  });

  it("flags one skeleton in five hues: same headline type, layout and effects", () => {
    const hero = (accent, other, words) => `<style>body{background:#05060d;font-family:"Inter"}h1{font-size:clamp(2.4rem,5vw,4.1rem);letter-spacing:-.02em}.hero{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}.g{background:linear-gradient(90deg,${accent},${other});-webkit-background-clip:text;background-clip:text}</style><div class=hero><h1>${words} <span class=g>here</span></h1></div>`;
    writeFileSync(join(root, "blue.html"), hero("#60a5fa", "#a78bfa", "Orbit brief"));
    writeFileSync(join(root, "lime.html"), hero("#a3e635", "#22d3ee", "Neon pipeline"));
    const [r] = JSON.parse(run(join(root, "blue.html"), join(root, "lime.html"), "--json"));
    assert.deepEqual(r.same, ["fonts", "palette", "headline type", "layout", "effects"]);
    assert.equal(r.tooClose, true);
  });

  it("does not count two plain pages as close only because neither has effects or a split", () => {
    writeFileSync(join(root, "plain-a.html"), page("Nunito Sans", "#007a74", [["Where are you in your career?", "<p>x</p>"], ["Places to study", LIST]]).replace("<style>", "<style>body{background:#fbf6ec}"));
    writeFileSync(join(root, "plain-b.html"), page("Inter", "#f2f2f2", [["Net zero by 2050", "<p>x</p>"], ["Read the detail", LIST]]).replace("<style>", "<style>body{background:#141414}"));
    const [r] = JSON.parse(run(join(root, "plain-a.html"), join(root, "plain-b.html"), "--json"));
    assert.equal(r.result.effects, "unknown");
    assert.equal(r.tooClose, false);
  });

  it("leaves out what the user fixed, so a required font does not count against a direction", () => {
    const [r] = JSON.parse(run(join(root, "blue.html"), join(root, "lime.html"), "--fixed", "fonts", "--json"));
    assert.equal(r.result.fonts, "fixed by user");
    assert.ok(!r.same.includes("fonts"));
  });

  it("reads a look saved by an older version without failing", () => {
    const legacy = join(root, "legacy.json");
    writeFileSync(legacy, JSON.stringify({ name: "old", fonts: ["inter"], colours: ["hue 210"], words: [], lead: "photo", sections: ["photo"] }));
    const [r] = JSON.parse(run(legacy, join(root, "fresh.html"), "--json"));
    assert.equal(r.result.palette, "unknown");
  });

  it("remembers the old look of a React project and compares later work with it", () => {
    const dir = join(root, "app");
    mkdirSync(join(dir, "node_modules"), { recursive: true });
    writeFileSync(join(dir, "node_modules", "x.css"), 'body{font-family:"Ignored"}');
    writeFileSync(join(dir, "Home.tsx"), 'import { Inter } from "next/font/google";\nexport default () => <main><section className="bg-blue-600"><h1>Fresh bread daily</h1><Image src="a" /></section><section><h2>Our bakers</h2><ul /></section></main>');
    const saved = join(root, "old-look.json");
    assert.match(run(dir, "--save", saved), /fonts: inter\n\s+palette: unknown ground, one colour\n[\s\S]*opens with: photo/);
    const [r] = JSON.parse(run(saved, dir, "--json"));
    assert.equal(r.tooClose, true);
  });
});
