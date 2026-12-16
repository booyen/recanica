/**
 * The one list of what Recanica's QC checks, by layer and severity. Every finding from every script is
 * classified here, so the same kind of problem always has the same weight, whichever script found it.
 *
 * Layers (what is being protected, and the standard it leans on):
 *   defects      things that are simply broken or cut off (WCAG 1.4.10 reflow, 1.4.4 resize)
 *   access       contrast, tap targets, focus, labels, motion (WCAG 1.4.3, 1.4.11, 2.4.7, 2.5.8, 2.3.3)
 *   hierarchy    focal point, main action, type scale, rhythm (Nielsen heuristics 4, 6, 8: consistency, recognition, minimalism)
 *   content      the reader's questions answered, real actions, facts and place (Nielsen 1, 2, 5: visibility, real-world match, error prevention)
 *   originality  stacked defaults, sameness between mockups (slop.md)
 *   brand        supplied assets used (brand.md)
 *   process      evidence missing, stale or unreviewed
 *
 * Severity: blocker fails the run; major needs a fix or a written acknowledgement; minor is reported only.
 */
export const LAYERS = ["defects", "access", "hierarchy", "content", "originality", "brand", "process"];
export const SEVERITIES = ["blocker", "major", "minor"];

const L = (layer, rules, ref) => Object.fromEntries(rules.split(/\s+/).filter(Boolean).map((r) => [r, { layer, ref }]));
export const RULES = {
  ...L("defects", "image-broken image-unloaded overflow-x viewport-meta-missing console-error http-error art-cut-off art-behind-text edge-flush image-blurry image-stretched join-mismatch text-orphan text-busy text-misaligned control-covered heading-squeezed header-pushed-down header-too-tall header-rail-mismatch rail-drift stacked-headline sibling-vertical-drift logo-stretched first-screen-empty remote-image duplicate-id reveal-hidden-without-js typography-punctuation section-lost section-new section-repeat missing-design-md exceeds-line-cap invalid-dial invalid-fidelity placeholder-text", "WCAG 1.4.10 reflow"),
  ...L("access", "text-contrast drawer-contrast tap-target-too-small missing-focus-visible missing-reduced-motion img-missing-alt unlabeled-input seo-lang", "WCAG 1.4.3, 2.4.7, 2.5.8"),
  ...L("hierarchy", "type-sizes-too-many type-steps-too-close heading-ratio-weak heading-below-fold buttons-compete card-flat-text focal-crowded spacing-flat cta-looks-like-link spacing-lopsided cta-adrift cta-crowded missing-scale", "Nielsen 4, 8"),
  ...L("content", "action-is-link location-no-visual info-orphan grid-stray-text hours-scope-unclear placeholder-contact unsourced-detail seo-title seo-description seo-h1 seo-share seo-local-data seo-viewport cta-dead cta-echo cta-many-names cta-same-name cta-untracked cta-not-repeated section-no-job said-twice label-repeat icon-filler drawn-photo-slot fake-urgency missing-audience audience-few-questions audience-no-evidence missing-goal missing-facts missing-voice missing-structure-id learned-no-evidence too-many-learned missing-dial", "Nielsen 1, 2, 5"),
  ...L("originality", "habit-stack habit-warm-ground habit-serif-headline habit-accent-border habit-default-font habit-layout-animation mockup-sameness too-close", "slop.md"),
  ...L("brand", "brand-logo-missing brand-font missing-brand-id", "brand.md"),
  ...L("process", "qc-not-run qc-stale qc-missing-shots qc-critique-missing qc-rubric-missing qc-weak-section qc-major-unacknowledged qc-no-report", "evidence"),
};

/** Warnings that are worth saying once but never worth stopping for. */
const MINOR = new Set(["first-screen-empty", "remote-image", "seo-share", "seo-local-data", "cta-untracked", "cta-not-repeated", "typography-punctuation", "label-repeat", "icon-filler", "spacing-flat", "seo-viewport", "text-busy"]);

const TOOL_LAYER = { audit: "defects", "media-check": "defects", "flow-check": "content", "design-check": "content", "fact-check": "content", "marketing-check": "content", "brand-check": "brand", "reason-check": "content", "fresh-check": "originality", "visual-gate": "defects" };

/** level is what the script printed (FAIL or WARN). The same rule always lands in the same layer; severity follows the level, except that known minor warnings stay minor. */
export function classify(rule, level, tool) {
  const meta = RULES[rule] ?? { layer: /^habit-/.test(rule) ? "originality" : /^qc-/.test(rule) ? "process" : TOOL_LAYER[tool] ?? "defects", ref: "" };
  const severity = level === "FAIL" ? "blocker" : MINOR.has(rule) ? "minor" : "major";
  return { layer: meta.layer, severity, ref: meta.ref };
}
