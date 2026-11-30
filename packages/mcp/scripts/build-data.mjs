// Builds data/recanica.json: a method-only snapshot for the MCP server and CLI.
// Sources: docs/ai/rules.template.md, docs/ai/skills/**, and the shared CLI questions and copy rules.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repo = join(import.meta.dirname, "../../..");
const read = (...p) => readFileSync(join(repo, ...p), "utf8");

const rules = read("docs/ai/rules.template.md")
  .replace(/^<!--[\s\S]*?-->\n/, "")
  .replace(/ <!-- copy-lint-ignore[^>]*-->/g, "")
  .replace(/\{\{COLOR_TABLE\}\}/g, "");

// Shared with the CLI: the kickoff questionnaire and the copy rules.
const { QUESTIONS, ASK_RULES } = await import("../../cli/src/kickoff.js");
const { COPY_RULES_SOURCE } = await import("../../cli/src/copy-rules.js");

const data = {
  version: JSON.parse(read("packages/mcp/package.json")).version,
  builtAt: new Date().toISOString(),
  site: "https://recanica.aturanica.com",
  rules,
  kickoff: QUESTIONS.map(({ when, ...q }) => ({ ...q, options: q.options?.map((o) => (typeof o === "string" ? { value: o, label: o } : o)) })),
  kickoffHowToAsk: ASK_RULES,
  copyRules: COPY_RULES_SOURCE,
  skills: Object.fromEntries(
    readdirSync(join(repo, "docs/ai/skills")).map((name) => [
      name,
      Object.fromEntries(readdirSync(join(repo, "docs/ai/skills", name)).map((f) => [f, read("docs/ai/skills", name, f)])),
    ])
  ),
};

mkdirSync(join(import.meta.dirname, "../data"), { recursive: true });
const json = JSON.stringify(data);
writeFileSync(join(import.meta.dirname, "../data/recanica.json"), json);
console.log(`data/recanica.json ${(json.length / 1024).toFixed(0)} KB · ${Object.keys(data.skills).length} skills · method-only snapshot`);
