/**
 * recanica kickoff — the questionnaire every new project starts with.
 *
 *   npx recanica kickoff                       ask in the terminal (defaults in brackets; Enter accepts)
 *   npx recanica kickoff --questions [--json]  print the questions, for an AI agent to ask the human
 *   npx recanica kickoff --answers a.json      write the result from answers an agent collected
 *   npx recanica kickoff --yes                 accept every default (CI, quick trials)
 *
 * Writes:
 *   recanica.config.json   "project" (role, flexibility, stack, surfaces), "scope", "zones", rule levels
 *   docs/ui/KICKOFF.md     the answers, readable, with the reasons
 *   docs/ui/DECISIONS.md   the first decisions (stack, role, flexibility), seeded from the answers
 *   docs/ui/PROPOSALS.md   guest projects: where UI suggestions for the wider team go
 *
 * Re-running it is safe: it updates the project block and appends new decisions that supersede changed ones.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";
import { FLEXIBILITY, loadConfig } from "./config.js";
import { appendEntries, loadDecisions } from "./decisions.js";

/**
 * The questions, in plain words. Each: id, group, q (ask it exactly like this), why (one plain line), type, options, default.
 * Every question has fixed options, so no agent has to invent people, teams or choices. An option with `free: true`
 * means "the person types their own answer". `when` skips a question that doesn't apply; `askIf` says the same in words.
 * Defaults are what Recanica recommends when the person has no opinion; `defaultFor` adjusts them to earlier answers.
 */
const solo = (a) => (a.team ?? "solo") === "solo";
export const QUESTIONS = [
  { id: "team", group: "You", q: "Who's building this?", why: "So we only ask what matters for how you work.", type: "choice",
    options: [
      { value: "solo", label: "Just me, with AI helping" },
      { value: "small", label: "Me and a few other people" },
      { value: "team", label: "A bigger team" },
      { value: "guest", label: "I'm doing the design part of someone else's project" },
    ], default: "solo" },

  { id: "name", group: "The project", q: "What's the project called?", why: "Used as the title of the project notes.", type: "text", default: "" },
  { id: "purpose", group: "The project", q: "What is it, and who is it for? One sentence is enough.", why: "Every page is written for this person.", type: "text",
    example: "A booking app for clinic patients in the Klang Valley.", default: "" },
  { id: "surfaces", group: "The project", q: "What are you making? Pick all that apply.", why: "Each kind has its own building blocks and checks.", type: "multi",
    options: [
      { value: "app", label: "A web app people log into" },
      { value: "site", label: "A website" },
      { value: "mobile", label: "A phone app" },
      { value: "docs", label: "Help pages or documentation" },
      { value: "email", label: "Emails" },
      { value: "marketing assets", label: "Ads, social posts or slides" },
    ], default: ["app"] },
  { id: "locale", group: "The project", q: "Where are most of the people who'll use it?", why: "Money, dates and sample names follow it.", type: "choice",
    options: [
      { value: "en-MY", label: "Malaysia, in English" },
      { value: "ms-MY", label: "Malaysia, in Bahasa Melayu" },
      { value: "en-SG", label: "Singapore" },
      { value: "id-ID", label: "Indonesia" },
      { value: "", label: "Somewhere else (type the country and language)", free: true },
    ], default: "en-MY" },

  { id: "owns", group: "Your part", q: "Which parts of the project are yours to change?", why: "Recanica only enforces its rules in your part. Elsewhere it gives advice.", type: "list",
    when: (a) => a.team === "guest", askIf: "they're doing the design part of someone else's project",
    options: [
      { value: ["src/components/**", "src/styles/**"], label: "The screens' building blocks and the styling" },
      { value: ["src/**"], label: "Everything on screen, but not the server side" },
      { value: null, label: "I'll name the folders", free: true },
    ], default: ["src/components/**", "src/styles/**"] },
  { id: "approver", group: "Your part", q: "Who do you ask before changing anything outside your part?", why: "Suggestions for their code go to them instead of being changed.", type: "text",
    when: (a) => a.team === "guest", askIf: "they're doing the design part of someone else's project",
    options: [
      { value: "the tech lead", label: "The project's tech lead" },
      { value: "the client", label: "The client" },
      { value: "", label: "Someone else (type their name)", free: true },
    ], default: "the tech lead" },

  { id: "stack", group: "How it's built", q: "What is it being built with?", why: "If it isn't decided, we start in a way that works with anything later.", type: "choice",
    options: [
      { value: "detected", label: "What's already in the project (Recanica found it)" },
      { value: "nextjs", label: "Next.js" },
      { value: "vite-react", label: "React with Vite" },
      { value: "react-other", label: "Another React setup" },
      { value: "vue", label: "Vue or Nuxt" },
      { value: "svelte", label: "Svelte" },
      { value: "astro", label: "Astro" },
      { value: "angular", label: "Angular" },
      { value: "html", label: "Plain HTML, WordPress, Laravel or similar" },
      { value: "tailwind-v3", label: "An older Tailwind (version 3) setup" },
      { value: "flutter", label: "Flutter" },
      { value: "swiftui", label: "iPhone app (SwiftUI)" },
      { value: "compose", label: "Android app (Jetpack Compose)" },
      { value: "unknown", label: "Not decided yet" },
    ], default: "detected" },

  { id: "flexibility", group: "How strict", q: "How strict should Recanica be?", why: "Colours and type stay fixed either way. This is about how much freedom pages get.", type: "choice",
    options: [
      { value: "guided", label: "Balanced (recommended): the basics are enforced; small exceptions are fine with a reason" },
      { value: "locked", label: "Very strict: every exception needs a written reason. Good for big teams." },
      { value: "open", label: "Relaxed: for campaign or one-off creative pages. Layout is free." },
    ], default: "guided" },
  { id: "openZones", group: "How strict", q: "Is there a part that should be more relaxed than the rest, like campaign pages?", why: "That part can be art-directed while the rest stays consistent.", type: "list",
    when: (a) => !solo(a), askIf: "more than one person is building it",
    options: [
      { value: [], label: "No" },
      { value: null, label: "Yes (name the folder, e.g. src/campaigns)", free: true },
    ], default: [] },
  { id: "brand", group: "How strict", q: "Do you have a brand colour and font yet?", why: "The brand colour is the one colour meant to change.", type: "text",
    options: [
      { value: "later", label: "Not yet, use the defaults for now" },
      { value: "", label: "Yes (type the colour code and the font)", free: true },
    ], default: "later" },

  { id: "reviewTarget", group: "When it's done", q: "How polished must a page be before it counts as done?", why: "Recanica scores each page; this is the bar.", type: "number",
    options: [
      { value: 85, label: "Polished (recommended)" },
      { value: 75, label: "Good enough for a first version" },
      { value: 95, label: "Very polished" },
    ], default: 85 },
  { id: "reviewer", group: "When it's done", q: "Who checks a page before it counts as finished?", why: "The automatic checks catch broken rules. A person judges whether it feels right.", type: "text",
    options: [
      { value: "me", label: "Me" },
      { value: "the client", label: "The client" },
      { value: "", label: "Someone else (type their name)", free: true },
      { value: "nobody", label: "Nobody for now, just the automatic checks" },
    ], default: "me" },
  { id: "references", group: "When it's done", q: "Any apps or websites you like the look of, and any you don't?", why: "Knowing why you like them helps every new page.", type: "text",
    options: [
      { value: "later", label: "Later" },
      { value: "", label: "Yes (name them, with a few words on why)", free: true },
    ], default: "later" },
  { id: "scale", group: "When it's done", q: "Roughly how big will it be?", why: "A small project can rely on checking each page; a big one needs templates.", type: "text",
    options: [
      { value: "small: up to 10 pages or screens", label: "Small: up to 10 pages or screens" },
      { value: "medium: 10 to 50 pages or screens", label: "Medium: 10 to 50" },
      { value: "large: more than 50 pages or screens", label: "Large: more than 50" },
    ], default: "" },
];

/** The default for a question, given the answers so far. */
export function defaultFor(q, a = {}) {
  if (q.id === "flexibility" && a.team === "team") return "locked";
  if (q.id === "reviewer" && a.team === "guest") return "the client";
  return q.default;
}
const optLabel = (o) => (typeof o === "string" ? o : o.label);
const optValue = (o) => (typeof o === "string" ? o : o.value);

const SURFACE_CHECKS = {
  app: "page anatomy + recanica-page briefs", site: "web recipes + WebSection parts", docs: "reading column + reference tables",
  email: "table-based HTML (inline hex is an accepted deviation)", mobile: "tokens for Flutter / SwiftUI / Compose", "marketing assets": "open zone + slop check on every headline",
};

export function questionsFor(answers = {}) { return QUESTIONS.filter((q) => !q.when || q.when(answers)); }

function normalise(a, detected) {
  const out = { ...a };
  // Older answer files set role directly; newer ones answer "who's building this".
  if (!out.team) out.team = out.role === "guest" ? "guest" : "solo";
  for (const q of QUESTIONS) {
    let v = out[q.id];
    if (v === undefined || v === "" || v === null) { const d = defaultFor(q, out); v = d === "detected" ? detected : d; }
    if (v === "detected") v = detected;
    if (q.type === "list" && typeof v === "string") v = v.split(",").map((s) => s.trim()).filter(Boolean);
    if (q.type === "multi" && typeof v === "string") v = v.split(",").map((s) => s.trim()).filter(Boolean);
    if (q.type === "number") v = Number(v) || q.default;
    out[q.id] = v;
  }
  out.role = out.team === "guest" || out.role === "guest" ? "guest" : "owner";
  if (!FLEXIBILITY[out.flexibility]) out.flexibility = "guided";
  if (out.role !== "guest") { delete out.owns; delete out.approver; }
  return out;
}

const ASK_RULES = `How to ask (for AI agents):
- Ask in these exact words, one group at a time, and offer exactly these options. Use your multiple-choice tool where you have one.
- Never invent options, people, teams or roles. Don't guess names from the codebase or git history.
- "(type …)" options mean the person types their own answer.
- Skip a question whose "ask only if" doesn't hold. Never answer for the person.
- Save the answers as JSON keyed by id (use the option's value), then run \`npx recanica kickoff --answers <file>\`.`;

export { ASK_RULES };
export function printQuestions(log, json) {
  const pub = QUESTIONS.map(({ when, ...q }) => ({ ...q, options: q.options?.map((o) => ({ value: optValue(o), label: optLabel(o), ...(o.free ? { free: true } : {}) })) }));
  if (json) { process.stdout.write(JSON.stringify({ howToAsk: ASK_RULES, questions: pub }, null, 2) + "\n"); return; }
  log(`Recanica kickoff\n\n${ASK_RULES}`);
  let g = "";
  for (const q of pub) {
    if (q.group !== g) { g = q.group; log(`\n## ${g}`); }
    log(`- ${q.id}: ${q.q}${q.askIf ? `  (ask only if ${q.askIf})` : ""}\n   why: ${q.why}${q.example ? `\n   e.g. ${q.example}` : ""}`);
    for (const o of q.options ?? []) log(`   · ${o.label}${o.free ? "" : `  → ${JSON.stringify(o.value)}`}`);
    log(`   default: ${JSON.stringify(q.default)}`);
  }
}

async function ask(detected) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const a = {};
  let g = "";
  for (const q of QUESTIONS) {
    if (q.when && !q.when(a)) continue;
    if (q.group !== g) { g = q.group; console.log(`\n\x1b[1m${g}\x1b[0m`); }
    let def = defaultFor(q, a);
    if (def === "detected") def = detected;
    const opts = q.options ?? [];
    opts.forEach((o, i) => console.log(`  ${i + 1}. ${optLabel(o)}${optValue(o) === "detected" ? ` (${detected})` : ""}`));
    const defIdx = opts.findIndex((o) => JSON.stringify(optValue(o)) === JSON.stringify(def) || (optValue(o) === "detected" && def === detected));
    const shown = defIdx >= 0 ? String(defIdx + 1) : Array.isArray(def) ? def.join(", ") : def;
    const r = (await rl.question(`${q.q} \x1b[2m${q.why}\x1b[0m\n> ${shown !== "" ? `[${shown}] ` : ""}`)).trim();
    if (!r) { a[q.id] = def; continue; }
    const pick = async (o) => (o?.free ? (await rl.question("  Type it: ")).trim() : optValue(o));
    if (opts.length && q.type === "multi" && /^[\d,\s]+$/.test(r)) { a[q.id] = r.split(",").map((n) => optValue(opts[Number(n.trim()) - 1])).filter((v) => v != null); continue; }
    if (opts.length && /^\d+$/.test(r) && opts[Number(r) - 1]) { const v = await pick(opts[Number(r) - 1]); a[q.id] = v === "detected" ? detected : v; continue; }
    a[q.id] = r;
  }
  rl.close();
  return a;
}

function renderKickoff(a, date, zones = []) {
  const strict = FLEXIBILITY[a.flexibility];
  const list = (v) => (Array.isArray(v) && v.length ? v.join(", ") : "none");
  return `# Kickoff · ${a.name || "this project"}

Recorded ${date} by \`recanica kickoff\`. Re-run it when one of these answers changes; the decision log keeps the history.

**Purpose and reader:** ${a.purpose || "_to fill in_"}

**Surfaces:** ${list(a.surfaces)}
${(a.surfaces ?? []).map((s) => `- ${s}: ${SURFACE_CHECKS[s] ?? "agree its patterns before the first page"}`).join("\n")}

**Locale:** ${a.locale}

${(a._assumed ?? []).length ? `> **Assumed, not yet confirmed by a person:** ${a._assumed.join(", ")}. Confirm them and re-run \`recanica kickoff\`.\n` : ""}
## Role
${a.role === "guest"
    ? `**Guest.** The UI work is one part of a bigger build. It owns: ${list(a.owns)}.
- Inside those paths, Recanica's checks block the build.
- Outside them, findings are advice: raise them in \`docs/ui/PROPOSALS.md\` for ${a.approver || "the code owners"} to decide. Don't change that code.
- Build config, routing, data, state, dependencies and CI belong to the wider team.`
    : `**Owner** (${{ solo: "just you, with AI helping", small: "you and a few others", team: "a bigger team" }[a.team] ?? "you"}). The checks apply to the whole project.`}

## Stack
**${a.stack}.** ${a.stack === "unknown" ? "Start CSS-first: tokens + `@recanica/css` (`rc-*` classes) in plain HTML or Vite. The classes are the contract, so moving to React, Vue or Svelte later swaps the adapter, not the design. See docs/STACKS.md." : "See docs/STACKS.md for what Recanica ships for this stack."}

## Flexibility
**${a.flexibility}.** Fixed in every mode: tokens only (no raw colours, no palette hues), valid CSS variables, no placeholder copy.
Must in this mode: ${Object.entries(strict).filter(([, v]) => v === "must").map(([k]) => `\`${k}\``).join(", ")}.
${(a.openZones ?? []).length ? `Open zones (tokens fixed, composition free): ${a.openZones.map((z) => `\`${z}\``).join(", ")}.` : "No open zones."}
${zones.filter((z) => !z.$kickoff).length ? `Other zones (recanica.config.json "zones"):\n${zones.filter((z) => !z.$kickoff).map((z) => `- \`${z.files}\`: ${z.flexibility}${z.reason ? `. ${z.reason}` : ""}`).join("\n")}` : ""}

**Brand:** ${a.brand}

## Done means
- A brief exists (recanica-page skill) and the page was looked at at 375px and 1280px.
- \`recanica review\` scores ${a.reviewTarget}+ with nothing under 70; \`recanica audit\` and \`recanica check\` show 0 must-fix; \`recanica slop\` shows 0 must-fix.
- ${a.reviewer === "me" ? "You have looked at it (the AI built it; you judge it)." : a.reviewer === "nobody" ? "_Nobody reviews by eye yet: only the automatic checks. Taste isn't checked._" : `${a.reviewer || "_someone other than the author_"} has looked at it.`}
- Any UI/UX decision made on the way is in \`docs/ui/DECISIONS.md\`.

**References (right / wrong, and why):** ${a.references}

**Scale:** ${a.scale || "_to fill in_"}

## Still to decide with the team (from the kickoff skill)
- Which repeated things (filters bar, empty states, detail panels) become shared parts before the first page.
- The content extremes for each shared part (shortest and longest text, numbers, empty, 1 vs 1,000 items, other languages).
`;
}

const PROPOSALS = `# UI proposals

Suggestions for code the UI work doesn't own (recanica.config.json "scope"). The UI work raises them here; the owners decide.
Keep each one short and specific, with evidence. At most three new ones per task, raised at the end of the task.

| # | Date | Where | What we saw | Suggestion | Evidence | Effort | Status |
|---|---|---|---|---|---|---|---|
`;

export async function runKickoff(root, flags, log, { detectStack }) {
  if (flags.questions) { printQuestions(log, !!flags.json); return 0; }
  const detected = detectStack();
  let raw = {};
  if (typeof flags.answers === "string") raw = JSON.parse(readFileSync(join(root, flags.answers), "utf8"));
  else if (!flags.yes && process.stdin.isTTY) raw = await ask(detected);
  const a = normalise(raw, detected);
  const date = flags.date ?? new Date().toISOString().slice(0, 10);
  const dry = !!flags["dry-run"];
  const changes = [];
  const put = (rel, content, onlyIfMissing = false) => {
    const p = join(root, rel);
    if (onlyIfMissing && existsSync(p)) return;
    changes.push(`${existsSync(p) ? "update" : "create"} ${rel}`);
    if (!dry) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, content); }
  };

  // 1. Config: project block, scope, zones. Explicit rules the project already set are kept.
  const cfgPath = join(root, "recanica.config.json");
  let cfg = {};
  if (existsSync(cfgPath)) { try { cfg = JSON.parse(readFileSync(cfgPath, "utf8")); } catch {} }
  const before = cfg.project ?? null;
  cfg.project = {
    name: a.name || before?.name || "", kickoffDate: date, kickoff: "docs/ui/KICKOFF.md",
    team: a.team, role: a.role, flexibility: a.flexibility, stack: a.stack, surfaces: a.surfaces, locale: a.locale,
    ...((a._assumed ?? []).length ? { assumed: a._assumed } : {}),
    done: { reviewTarget: a.reviewTarget, reviewer: a.reviewer || null },
  };
  if (a.role === "guest") cfg.scope = { owns: a.owns };
  else delete cfg.scope;
  const zones = (cfg.zones ?? []).filter((z) => z.flexibility !== "open" || !z.$kickoff);
  for (const z of a.openZones ?? []) if (!zones.some((x) => x.files === z)) zones.push({ files: z, flexibility: "open", reason: "Open zone chosen at kickoff", $kickoff: true });
  if (zones.length) cfg.zones = zones; else delete cfg.zones;
  cfg.decisions = cfg.decisions ?? "docs/ui/DECISIONS.md";
  // The presets carry the levels; drop init's defaults that only restate the guided preset, so changing flexibility later works.
  if (cfg.rules) {
    for (const [k, v] of Object.entries(cfg.rules)) if (FLEXIBILITY.guided[k] === v && !before) delete cfg.rules[k];
    if (!Object.keys(cfg.rules).length) delete cfg.rules;
  }
  const { $comment, project, scope, zones: z2, decisions, ...rest } = cfg;
  const ordered = { $comment: $comment ?? "How strict Recanica is in this project. Set by `recanica kickoff`; must = fails the build, should = reported. Loosen a rule only with a reason; record accepted deviations in allow.",
    project, ...(scope ? { scope } : {}), ...(z2 ? { zones: z2 } : {}), decisions, ...rest };
  put("recanica.config.json", JSON.stringify(ordered, null, 2) + "\n");

  // 2. The readable record.
  put("docs/ui/KICKOFF.md", renderKickoff(a, date, cfg.zones ?? []));

  // 3. The first decisions, so the log starts with the choices everything else depends on.
  const conf = loadConfig(root);
  const { entries } = loadDecisions(conf);
  const seeds = [];
  const changed = (k) => !before || before[k] !== cfg.project[k];
  const seed = (key, title, decision, why, rejected, guard = "review") => {
    if (!changed(key)) return;
    const prev = [...entries].reverse().find((e) => e.active && e.fields["kickoff"] === key);
    seeds.push({ kind: "decision", title, date, area: key === "stack" ? "stack" : "process", decision, why, rejected, guard, prev, extra: { Kickoff: key, Supersedes: prev?.id } });
  };
  seed("role", a.role === "guest" ? "The UI work is a guest in this codebase" : "We own this whole codebase",
    a.role === "guest" ? `Change only ${a.owns.join(", ")}; propose everything else in docs/ui/PROPOSALS.md for ${a.approver}.` : "Recanica's checks apply to the whole codebase.",
    a.role === "guest" ? "The UI is one part of a bigger build; changing other teams' code from a UI task breaks their work and their trust." : "The people building it decide the UI end to end, so one set of rules can apply everywhere.",
    a.role === "guest" ? "Applying the checks everywhere (would fail other teams' builds); no scope at all (UI changes leak into routing and data code)." : "Guest mode (nobody else owns the UI code).");
  seed("flexibility", `Flexibility is ${a.flexibility}`, `Run Recanica in ${a.flexibility} mode${(a.openZones ?? []).length ? `, with open zones ${a.openZones.join(", ")}` : ""}.`,
    a.flexibility === "locked" ? "Many contributors and agents build pages; every deviation needs to be a visible, reviewable decision." : a.flexibility === "open" ? "The work is art-directed per piece; composition has to be free while tokens keep it on brand." : "Reuse and structure must hold from day one; style deviations happen and need a reason, not a fight.",
    ["locked", "guided", "open"].filter((x) => x !== a.flexibility).map((x) => `${x} mode`).join("; ") + " (see KICKOFF.md).", "rule:hand-built");
  seed("stack", `Stack: ${a.stack}`, a.stack === "unknown" ? "Build CSS-first with tokens + rc-* classes until the stack is chosen." : `Use Recanica's ${a.stack} path (docs/STACKS.md).`,
    a.stack === "unknown" ? "The stack isn't chosen yet; the rc-* classes are the contract every adapter renders, so CSS-first work carries over." : "Chosen at kickoff; the adapter maps Recanica's parts onto this stack.",
    a.stack === "unknown" ? "Defaulting to Next.js (locks the project in before the decision is made)." : "Starting framework-free and porting later (slower for this team).");
  if (seeds.length && !dry) {
    const ids = appendEntries(conf, seeds.map(({ prev, ...s }) => s));
    // An answer that changed supersedes the decision the last kickoff recorded for it.
    const p = join(conf.dir, conf.decisions);
    let text = readFileSync(p, "utf8");
    seeds.forEach((s, i) => {
      if (s.prev) text = text.replace(new RegExp(`(## ${s.prev.id} [^\\n]*\\n(?:- [^\\n]*\\n)*?)- Status: active\\n`), `$1- Status: superseded by ${ids[i]}\n`);
    });
    writeFileSync(p, text);
    changes.push(`update ${conf.decisions} (${ids.join(", ")})`);
  }

  // 4. Guests get a place to put suggestions.
  if (a.role === "guest") put("docs/ui/PROPOSALS.md", PROPOSALS, true);

  if (flags.json) { process.stdout.write(JSON.stringify({ answers: a, changes }, null, 2) + "\n"); return 0; }
  log(`\nKickoff recorded (${a.team}, ${a.flexibility}, ${a.stack}).`);
  for (const ch of changes) log(`  • ${ch}`);
  log(`\nNext: build the shared parts the kickoff skill lists, then start pages with the recanica-page skill.`);
  return 0;
}
