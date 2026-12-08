import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { judge } from "./flow-check.mjs";

const sec = (name, extra = {}) => ({ name, job: `${name}?`, from: [], heading: name, buttons: 0, primaries: 0, ...extra });
const page = (file, fidelity, sections, extra = {}) => ({ page: file, fidelity, sections, ctas: [], dead: [], ...extra });
const rules = (...pages) => judge(pages).map((f) => f.rule).sort();

describe("flow-check.mjs", () => {
  it("accepts sections that are kept or openly merged", () => {
    assert.deepEqual(rules(page("a", "wireframe", [sec("hero"), sec("x"), sec("y")]), page("b", "hifi", [sec("hero"), sec("z", { from: ["x", "y"] })])), []);
  });
  it("flags lost, new, unexplained and repeated sections", () => {
    assert.deepEqual(rules(page("a", "midfi", [sec("hero"), sec("x")]), page("b", "hifi", [sec("hero"), sec("new")])), ["section-lost", "section-new"]);
    assert.deepEqual(rules(page("a", "hifi", [sec("one"), sec("two", { job: "one?" }), sec("", { job: "" })])), ["section-no-job", "section-repeat"]);
  });
  it("flags dead, clashing and crowded CTAs", () => {
    const ctas = [{ label: "Talk to sales", href: "#c" }, { label: "Contact us", href: "#c" }, { label: "Start", href: "/a" }, { label: "Start", href: "/b" }];
    assert.deepEqual(rules(page("a", "", [sec("hero", { buttons: 3 })], { ctas, dead: ["Go → #gone"] })), ["cta-crowded", "cta-dead", "cta-many-names", "cta-same-name"]);
  });
});
