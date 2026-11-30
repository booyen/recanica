/**
 * Recanica copy rules: AI jargon, filler, clichés and placeholder text.
 * One list, used by the repo copy lint (scripts/copy-lint.mjs), `recanica check` (source files)
 * and `recanica audit` / the docs audit (text actually rendered on the page).
 * Reasoning: docs/COPY_AUDIT.md. Each rule: [pattern, message, level].
 */
export const COPY_RULES = [
  [/\bseamless(ly)?\b/i, "“seamless”: say what actually happens", "warn"],
  [/\bunlock(s|ing)?\b/i, "“unlock”: name the concrete benefit", "warn"],
  [/\belevate(s|d)?\b/i, "“elevate”: vague; say what improves", "warn"],
  [/\bleverag(e|es|ing)\b/i, "“leverage”: use “use”", "warn"],
  [/\bempower(s|ing)?\b/i, "“empower”: say what people can do", "warn"],
  [/\beffortless(ly)?\b/i, "“effortless”: claims, not facts", "warn"],
  [/\bcutting[- ]edge\b|\bstate[- ]of[- ]the[- ]art\b|\bbest[- ]in[- ]class\b|\bworld[- ]class\b|\bnext[- ]level\b/i, "superlative filler", "warn"],
  [/\bgame[- ]chang/i, "“game-changer”: filler", "warn"],
  [/\brevolutioni[sz]/i, "“revolutionize”: filler", "warn"],
  [/\bsupercharg/i, "“supercharge”: filler", "warn"],
  [/\bstreamlin(e|ed|es|ing)\b/i, "“streamline”: say what gets faster or shorter", "warn"],
  [/\bdelve\b|\btapestry\b|\bembark\b|\bsynerg/i, "LLM tell-tale word", "warn"],
  [/\bin today'?s (fast[- ]paced|digital|ever)/i, "“in today's … world” opener", "warn"],
  [/\bever[- ]evolving\b|\bdigital landscape\b/i, "cliché", "warn"],
  [/\bwhether you'?re\b/i, "“whether you're X or Y”: pick the actual audience", "warn"],
  [/\b(it'?s )?not just (a|an|another)\b/i, "“not just X, it's Y” construction", "warn"],
  [/\bsay goodbye to\b|\blook no further\b|\bat your fingertips\b|\btake .{1,20} to the next level\b/i, "ad cliché", "warn"],
  [/\blorem ipsum\b|\breplace this with\b|\byour (value proposition|tagline) here\b/i, "placeholder copy left in", "error"],
  [/\bbuilt for the way you\b|\bon autopilot\b|\bexplains itself\b|\bevery (number|detail) that matters\b/i, "cliché found in the 2026-11 audit", "warn"],
  [/\bin (minutes|seconds|days), not (hours|days|weeks|months)\b/i, "“in X, not Y” rhythm: state the fact once", "warn"],
  [/\bactually wants?\b|\bthat never happens\b/i, "filler intensifier", "warn"],
  // LLM tells added 2026-11-26 (slop checker). Errors: phrases that are never the most specific way to say it.
  [/\bunleash(es|ing)?\b|\bharness(es|ing)? the power\b|\bthe power of\b/i, "“unleash / harness the power of”: name what it does", "warn"],
  [/\bnavigat(e|ing) the (complexit|world|landscape)/i, "“navigate the complexities”: LLM tell", "warn"],
  [/\ba testament to\b|\bin the realm of\b|\bbeacon of\b|\bbustling\b|\bever[- ]changing\b/i, "LLM tell-tale phrase", "warn"],
  [/\bit'?s (important|worth) (to note|noting)\b|\bin conclusion\b|\bI hope this helps\b|\bas an AI\b|\bgreat question\b/i, "assistant voice left in the copy", "warn"],
  [/\bnext[- ]gen(eration)?\b|\bexperience the (future|power|difference)\b/i, "hype phrase", "warn"],
  [/(?<![-\w])click here\b/i, "“click here”: the link text should say where it goes", "warn"],
  [/\btransformative\b|\breimagin(e|ed|ing)\b|\bredefin(e|es|ing)\b/i, "hype verb: say what changed", "warn"],
  [/\bmeticulous(ly)?\b|\bcrafted\b|\bcurated\b|\bpivotal\b|\bfoster(s|ing)?\b|\bvibrant\b/i, "LLM-flavoured adjective: use a plain word or a fact", "warn"],
  [/\b(deep[- ])?dive (in|into)\b|\blet'?s dive\b/i, "“dive into”: filler", "warn"],
  [/\beverything you need\b|\ball-in-one\b|\bone[- ]stop\b/i, "catch-all claim: list the two or three things", "warn"],
  [/\b(John|Jane) (Doe|Smith)\b|\bexample@example\.com\b/i, "placeholder sample data: use realistic, local names", "warn"],
  [/\brobust\b/i, "“robust”: say what it survives", "warn"],
  [/\binnovative\b|\bunparalleled\b|\bholistic\b/i, "self-praise", "warn"],
  [/\bAI[- ]powered\b|\bmagic(al)?\b/i, "hype; describe the result", "warn"],
  [/\bboost\b|\bskyrocket\b/i, "growth-hack verb; give a number", "warn"],
  [/\bjourney\b/i, "“journey”: usually filler", "warn"],
  [/ — .* — /, "two em dashes in one line: tell-tale rhythm; split the sentence", "warn"],
  // Added 2026-11-30 with the slop list (slop-list.js, docs/SLOP.md).
  [/\bwelcome to (our|the|your) (platform|app|website|dashboard|site)\b|\bwe(?:'re| are) (excited|thrilled|delighted) to\b/i, "throat-clearing opener: start with what the reader came for", "warn"],
  [/<title>\s*Vite \+ React|>\s*Vite \+ React\s*<|\bget started by editing\b|\[insert [^\]]*\]/i, "scaffold or placeholder text left in", "error"],
  [/\bAcme( Inc| Corp)?\b|\bTechCorp\b|\(555\) ?\d{3}|\b555-\d{4}\b|\btest@example\.com\b/, "placeholder company or contact: use realistic local data", "warn"],
  [/\b[\d.,]+[kKmM]?\+ (happy |satisfied |active )?(users|customers|teams|companies|developers|businesses)\b|\b100% (satisfaction|secure|uptime)\b|\b99\.9+% uptime\b/i, "round-number proof: a real number with its source, or nothing", "warn"],
  [/(?<![\w-])(learn more|read more|try (it )?now)(?![\w-])/i, "vague button: name the action (See pricing, Create invoice)", "warn"],
];

/** Serializable form for passing into a browser page. */
export const COPY_RULES_SOURCE = COPY_RULES.map(([re, msg, level]) => [re.source, re.flags, msg, level]);
