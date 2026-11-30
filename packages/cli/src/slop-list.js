/**
 * The AI-slop list: one source for `recanica slop --list`, docs/SLOP.md, the MCP rules, and the checks.
 *
 * Each entry says what the slop looks like, what to do instead, and how it's caught:
 *   code   → `recanica check` / `slop` / `guard` (the Stop hook and pre-commit run these on every change)
 *   page   → `recanica audit <url>` on the rendered page
 *   review → no reliable pattern; the page brief and the human review catch it
 *
 * Line rules (`re`) are added to check.js RULES; file rules (`file`) run once per file in fileSlop().
 * Sources: what we've had to fix in real projects, and published slop catalogs (see docs/SLOP.md).
 */
const HUES = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

export const SLOP = [
  // ── Headers and labels
  { id: "eyebrow", group: "Headers and labels", level: "warn", check: "code",
    slop: "Small text above a heading (an eyebrow: “Features”, “Pricing”, “Overview”)",
    instead: "Delete it. The heading already says it. Keep one only when it adds a fact the heading doesn't (a date, a status, where you are), at most once per page." },
  { id: "numbered-label", group: "Headers and labels", level: "warn", check: "code",
    re: />\s*0[1-9]\.?\s*(?:<|[—–·/]\s)|\b(?:n|num|number|no|step|index|idx|order|label)\s*:\s*["'`]0[1-9]\.?["'`]|\(\s*\w+\s*\+\s*1\s*\)[^;]{0,30}padStart\(\s*2/,
    slop: "Numbers as decoration: 01, 02, 03 on sections, cards, features or calls to action",
    instead: "Drop the numbers. Number only a real sequence people follow (steps of a process), start at 1, not 01, and use the Steps part." },
  { id: "section-sign", group: "Headers and labels", level: "warn", check: "code",
    re: /§\s*\d/,
    slop: "Legal-style section signs in headings and subtitles: §3, § 4",
    instead: "Use the heading itself. People don't navigate a product page by section number." },
  { id: "badge-in-header", group: "Headers and labels", level: "warn", check: "code",
    re: /<(?:TableHead|th|h[1-6]|CardTitle|Heading|PageHeader|SectionTitle|HeroTitle)\b[^>]*>(?:(?!<\/).)*<(?:Badge|Pill|Tag)\b/,
    slop: "Pills and labels inside headings and table headers (“New”, “Beta”, “Pro”, counts)",
    instead: "Remove it. A heading names the thing; a table header names the column. Put real status in the row it belongs to." },
  { id: "too-many-badges", group: "Headers and labels", level: "warn", check: "code", file: true,
    slop: "Pills on everything: categories, metadata and labels all drawn as badges",
    instead: "A badge is only for status that changes (Paid, Overdue). Categories and metadata are plain muted text. The page audit also counts them on screen (limit 8)." },
  { id: "title-case", group: "Headers and labels", level: "warn", check: "code",
    re: />\s*(?=[^<]*\b(?:And|Or|The|To|For|With|Your|Our|Of|In|On|Is|Are|You|Get|Now)\b)(?:[A-Z][\w']* ){2,}[A-Z][\w']*\s*</,
    slop: "Title Case On Every Heading And Button",
    instead: "Sentence case. Capitals only for names." },

  // ── Layout and navigation
  { id: "pill-filter", group: "Layout and navigation", level: "warn", check: "code",
    re: /<Badge\b[^>]*\bonClick|(?=.*\brounded-full\b)(?=.*\b(?:set(?:Filter|Category|Status|Tab|Active)\b|(?:filter|category|status|tab) ===))/,
    slop: "A row of pills used to filter a table or list",
    instead: "If the project uses another filter control, use it; otherwise keep the current state visible and keyboard-accessible." },
  { id: "crowded-page", group: "Layout and navigation", level: "warn", check: "code", file: true,
    slop: "Everything on one page: every section, table, form and setting stacked in one scroll",
    instead: "One page, one job. Move details to a details page, a focused task to a Dialog or Sheet, related views into Tabs." },
  { id: "centered-everything", group: "Layout and navigation", level: "warn", check: "code", file: true,
    slop: "Everything centred: hero, headings, body text and buttons",
    instead: "Left-align text people read. Centre only a short hero or an empty state." },
  { id: "same-hero", group: "Layout and navigation", level: "warn", check: "review",
    slop: "The default hero: big centred headline, one-line subtitle, two equal buttons (“Get started”, “Learn more”), a blob behind",
    instead: "Lead with what the product does for this reader, one primary action, and real proof (a screenshot, a number with a source)." },
  { id: "identical-cards", group: "Layout and navigation", level: "warn", check: "review",
    slop: "Three or four identical cards in a row (icon, title, two lines), repeated section after section",
    instead: "Use the shape the content needs: a list, a table, a comparison, one strong example. Cards only for things people pick or open." },
  { id: "card-in-card", group: "Layout and navigation", level: "warn", check: "page",
    slop: "A card around every paragraph, cards inside cards",
    instead: "Stack surfaces in layer order (background → panel → card). Text sits on the surface; it doesn't need its own box." },
  { id: "full-height-hero", group: "Layout and navigation", level: "warn", check: "code",
    re: /(?<!min-)\bh-screen\b|\bh-\[100vh\]|\bheight:\s*100vh\b/,
    slop: "A hero sized to the viewport height (h-screen / 100vh), so mobile browser chrome makes it jump",
    instead: "Use min-h-dvh (or let the content set the height). Reserve one viewport height for a real full-screen surface." },
  { id: "equal-card-row", group: "Layout and navigation", level: "warn", check: "code", file: true,
    slop: "Three or four equal cards in a grid row, repeated as the feature section",
    instead: "Use the shape the content needs: a list, a comparison, one worked example, or an asymmetric grid where one part leads." },

  // ── Surfaces and colour
  { id: "accent-border", group: "Surfaces and colour", level: "warn", check: "code",
    re: new RegExp(`\\bborder-[lrtbse]-(?:[2-8]|\\[\\d+px\\])\\b|\\bborder-(?:left|top|right|bottom|inline-start)(?:-width)?\\s*:\\s*[2-9]px|\\bborder-[lrtbs]-(?:brand|primary|destructive|success|warning|info|${HUES})\\b`),
    slop: "A coloured or thick stripe on one side of a card, alert, pop-up, modal or guide",
    instead: "If that stripe isn't part of the project's visual language, give the surface a consistent border and say status in words." },
  { id: "icon-tile", group: "Surfaces and colour", level: "warn", check: "code",
    re: /(?=[^"'`]*\bbg-[\w-]+\/(?:5|10|15|20)\b)(?=[^"'`]*\b(?:size-(?:8|9|10|11|12|14|16)|h-(?:8|9|10|11|12|14|16))\b)(?=[^"'`]*\brounded-(?:full|md|lg|xl|2xl)\b)/,
    slop: "An icon in a tinted circle or square above every heading or feature",
    instead: "Use the icon inline at 16px in currentColor, or no icon. An icon earns its place when it helps someone find something." },
  { id: "gradient", group: "Surfaces and colour", level: "warn", check: "code",
    slop: "Gradients: purple-to-blue heroes and buttons, gradient text, rainbow borders",
    instead: "Use a gradient only when the project's brand direction calls for it; check contrast and meaning first." },
  { id: "glass-glow", group: "Surfaces and colour", level: "warn", check: "code",
    slop: "Glass cards, glows, neon accents on black, blur blobs behind the hero",
    instead: "Choose one depth model in the project's tokens and apply it consistently; keep text readable." },
  { id: "pure-black", group: "Surfaces and colour", level: "warn", check: "code",
    re: /#000(?:000)?\b|\brgb\(\s*0\s*,\s*0\s*,\s*0\s*\)|\bbg-black\b/,
    slop: "Pure black surfaces and text (#000, bg-black)",
    instead: "Use the project's darkest token (charcoal, zinc-950, an off-black). Pure black flattens depth and clips on OLED." },
  { id: "emoji-icon", group: "Surfaces and colour", level: "warn", check: "code",
    slop: "Emoji as icons, bullets or heading prefixes (🚀 ✨ 💡), and the sparkle icon for anything AI",
    instead: "Use the project's icon set, or nothing; emoji is fine when the brief asks for it." },
  { id: "fake-chart", group: "Surfaces and colour", level: "warn", check: "review",
    slop: "Decorative sparklines and mini charts with made-up data; a status dot on every row",
    instead: "Show a chart only with real data and a question it answers. Status dots only where status changes." },

  // ── Motion
  { id: "transition-all", group: "Motion", level: "warn", check: "code",
    re: /\btransition-all\b|\btransition\s*:\s*all\b/,
    slop: "transition-all on everything",
    instead: "Animate only the property that changes (colors, opacity, transform), 150 to 300ms." },
  { id: "scroll-reveal", group: "Motion", level: "warn", check: "code",
    re: /\bwhileInView\b|\bdata-aos\b|\banimate-(?:fade|slide)-(?:in|up)[\w-]*|initial=\{\{\s*opacity:\s*0,\s*y:/,
    slop: "Everything fades or slides up as you scroll",
    instead: "Content is just there. Motion explains a change someone made." },
  { id: "hover-zoom", group: "Motion", level: "warn", check: "code",
    re: /\b(?:group-)?hover:scale-1(?:0[2-9]|1\d)\b/,
    slop: "Every card and image zooms on hover",
    instead: "A hover state changes colour or border. Zoom only where the image itself is the thing being inspected." },
  { id: "decorative-motion", group: "Motion", level: "warn", check: "code",
    slop: "Bouncing arrows, pulsing dots, spinning rings that mean nothing",
    instead: "Looping motion only for loading (Skeleton, Spinner)." },

  // ── Copy and content
  { id: "ai-copy", group: "Copy and content", level: "error", check: "code",
    slop: "AI phrasing: seamless, unlock, elevate, leverage, empower, the power of, not just X it's Y, whether you're",
    instead: "Say what happens, with a number or a real noun. Check your words: npx recanica slop --text \"…\"." },
  { id: "generic-cta", group: "Copy and content", level: "warn", check: "code",
    slop: "The same vague buttons everywhere: Learn more, Get started, Read more, Try now",
    instead: "Name the action: Create invoice, See pricing, Book a demo." },
  { id: "fake-proof", group: "Copy and content", level: "warn", check: "code",
    slop: "Round-number proof: 10,000+ users, 99.9% uptime, 100% satisfaction, testimonials with no name",
    instead: "Use a real number with its source, a named customer, or nothing." },
  { id: "placeholder", group: "Copy and content", level: "error", check: "code",
    slop: "Placeholders left in: Lorem ipsum, John Doe, Acme, (555) numbers, “Coming soon”, “Vite + React”",
    instead: "Realistic local data (names, MYR amounts, real places) or remove the block." },
  { id: "throat-clearing", group: "Copy and content", level: "error", check: "code",
    slop: "Throat-clearing: “Welcome to our platform”, “We're excited to…”",
    instead: "Start with what the reader came for." },
  { id: "report-framing", group: "Copy and content", level: "warn", check: "review",
    slop: "Status, request or report framing on a page that isn't a report (PMO language, “requested by”, progress summaries on a design system page)",
    instead: "Write the page for its reader and its job. Process belongs in the tracker." },
  { id: "dead-ui", group: "Copy and content", level: "error", check: "page",
    slop: "Things that look clickable but do nothing: href=\"#\", buttons with no handler, fake search boxes",
    instead: "Build it or remove it. The page audit fails dead links." },
];

/** Line rules for check.js: [id, level, re, message, fix]. */
export const SLOP_LINE_RULES = SLOP.filter((s) => s.re).map((s) => [s.id, s.level, s.re, s.slop, s.instead]);

const PAGE_FILE = /(?:^|\/)(?:page\.(?:tsx|jsx)|\+page\.svelte|index\.(?:html|astro|vue)|[^/]+\.(?:html|astro))$|\/(?:pages|routes|views)\/[^/]+\.(?:tsx|jsx|vue|svelte|astro)$/;
const HEADING = /<(?:h[1-3]|Heading|PageHeader|HeroTitle|SectionTitle|CardTitle)\b/;
const SMALL_LABEL = /\bclass(?:Name)?=["'`{][^"'`]*\b(?:text-(?:xs|2xs|\[1[0-2]px\])|eyebrow|overline|kicker)\b|\buppercase\b[^"'`]*\btracking-/;
// Small text that carries a fact (a date, a step number) is information, not an eyebrow.
const FACT = /<time\b|\bdate\b|\bmonth\b|\b\d{4}\b|\{\s*\w+\s*\+\s*1\s*\}/i;
const byId = Object.fromEntries(SLOP.map((s) => [s.id, s]));

/** File-level slop: things one line can't show. Returns [{ rule, line, match }]. */
export function fileSlop(rel, lines) {
  const out = [];
  const add = (rule, line, match) => out.push({ rule, line, match, message: byId[rule].slop, fix: byId[rule].instead });
  lines.forEach((l, i) => {
    if (l.includes("recanica-ignore")) return;
    // Eyebrow as a prop on the parts, or a small label right above a heading.
    const prop = l.match(/\b(?:eyebrow|kicker|overline)=\{?["'`][^"'`]+["'`]/);
    if (prop) add("eyebrow", i + 1, prop[0]);
    if (HEADING.test(l)) {
      for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
        const prev = lines[j];
        if (!prev.trim() || /^\s*<\/?(?:div|header|section)\b[^>]*>\s*$/.test(prev) && !SMALL_LABEL.test(prev)) continue;
        if (SMALL_LABEL.test(prev) && !FACT.test(prev) && !prev.includes("recanica-ignore")) add("eyebrow", j + 1, prev.trim().slice(0, 70));
        break;
      }
    }
  });
  const count = (re) => lines.reduce((n, l) => n + (l.includes("recanica-ignore") ? 0 : (l.match(re) ?? []).length), 0);
  const badges = count(/<(?:Badge|Pill|Tag)\b/g);
  if (badges > 8) add("too-many-badges", 1, `${badges} badges in this file`);
  const centred = count(/\btext-center\b/g);
  if (centred > 6) add("centered-everything", 1, `${centred}× text-center`);
  const cards = count(/<Card\b/g);
  if (cards >= 3 && /\bgrid-cols-(?:3|4)\b/.test(lines.join("\n"))) add("equal-card-row", 1, `grid-cols-3/4 with ${cards} cards`);
  if (PAGE_FILE.test(rel)) {
    const sections = count(/<(?:h2|Section|SectionTitle)\b/g);
    if (sections > 7) add("crowded-page", 1, `${sections} sections on one page`);
  }
  return out;
}

/** The list as plain text (terminal) or Markdown (docs, MCP). */
export function formatSlop({ md = false } = {}) {
  const how = { code: "checked on every change", page: "checked on the rendered page (recanica audit)", review: "caught in review" };
  const groups = [...new Set(SLOP.map((s) => s.group))];
  if (md) {
    return [
      "# The AI-slop list",
      "",
      "Common defaults generated UI falls back to, with a concrete alternative. These are advisory: the project can choose any of them deliberately. `recanica check`, `slop` and `guard` report the ones marked *code*; `recanica audit` checks the *page* ones on the rendered result; *review* ones need a person.",
      "",
      "A deliberate exception gets `recanica-ignore: <reason>` on the line, so the reason is in the diff.",
      ...groups.flatMap((g) => ["", `## ${g}`, "", "| Slop | Instead | Caught |", "|---|---|---|",
        ...SLOP.filter((s) => s.group === g).map((s) => `| ${s.slop.replace(/\|/g, "\\|")} | ${s.instead.replace(/\|/g, "\\|")} | ${s.check}${s.level === "error" ? ", fails" : ""} |`)]),
      "",
    ].join("\n");
  }
  return [
    "The AI-slop list (✗ fails the check · ! reported · ○ caught on the page or in review)",
    ...groups.flatMap((g) => ["", g, ...SLOP.filter((s) => s.group === g).map((s) =>
      `  ${s.check !== "code" ? "○" : s.level === "error" ? "✗" : "!"} ${s.slop}\n      → ${s.instead}`)]),
    "",
    `Deliberate exception: add \`recanica-ignore: <reason>\` on the line. ${Object.entries(how).map(([k, v]) => `${k} = ${v}`).join(" · ")}.`,
  ].join("\n");
}
