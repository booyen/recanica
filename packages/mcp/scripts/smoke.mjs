// Starts the server over stdio and calls every tool once.
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { join } from "node:path";

const client = new Client({ name: "smoke", version: "0.0.0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(import.meta.dirname, "../src/index.js")] }));

const expectedTools = ["get_rules", "get_start", "get_checks", "get_kickoff_questions", "check_copy", "get_setup"];
const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  const t = r.content[0].text;
  console.log(`✓ ${name}(${JSON.stringify(args)}) → ${t.length} chars · ${t.split("\n")[0].slice(0, 70)}`);
  return t;
};

const { tools } = await client.listTools();
assert.deepEqual(tools.map((t) => t.name).sort(), [...expectedTools].sort(), "MCP serves only method tools");
console.log("tools:", tools.map((t) => t.name).join(", "));

const rules = await call("get_rules");
assert.match(rules, /Recanica — working rules/);
assert.doesNotMatch(rules, /\{\{COLOR_TABLE\}\}|list_components|get_tokens|anatomy\.json/);
const start = await call("get_start", { stack: "flutter" });
assert.match(start, /npx recanica start/);
const checks = await call("get_checks");
assert.match(checks, /npx recanica check/);
const setup = await call("get_setup", { stack: "nextjs" });
assert.match(setup, /npx recanica init/);
assert.doesNotMatch(setup, /install tokens|install components|@recanica\/(ui|tokens|css)/);
const kq = await call("get_kickoff_questions");
assert.match(kq, /flexibility/);
assert.match(kq, /role/);
const slop = await call("check_copy", { text: "Unleash the power of seamless invoicing" });
assert.match(slop, /(must-fix|should):/);

const { prompts } = await client.listPrompts();
assert.deepEqual(prompts.map((p) => p.name).sort(), ["apply-recanica", "recanica-page"]);
console.log("prompts:", prompts.map((p) => p.name).join(", "));
for (const name of ["apply-recanica", "recanica-page"]) {
  const p = await client.getPrompt({ name, arguments: name === "apply-recanica" ? { stack: "nextjs" } : { route: "/invoices" } });
  const body = p.messages[0].content.text;
  assert.doesNotMatch(body, /install tokens|install components|get_page_anatomy|list_components|@recanica\/(ui|tokens|css)|\brc-[a-z]/);
  console.log(`✓ ${name} → ${body.length} chars`);
}
await client.close();
