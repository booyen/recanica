# Adopting Recanica on an existing site

Adoption is a rework, not a colour swap. Recanica does not require changing the site's look. Keep what works, decide what to change, and verify the result.

## 1. Add the method

In the project root:

```bash
npx recanica init --yes
npx recanica start
```

`init` adds the CLI, the short `AGENTS.md`, skills, config, hooks and CI. It does not install a token package, component set or theme.

If the UI is only one part of the build, use:

```bash
npx recanica init --yes --role guest --owns "src/ui/**"
```

Findings outside those paths stay advisory; suggestions go to `docs/ui/PROPOSALS.md`.

## 2. Capture the brief

Record what the site is for, who uses it, the main action on key pages, the stack, the UI scope and what done means. `npx recanica kickoff --questions` is an optional way to collect this in plain words. Read `npx recanica decisions brief` before changing pages.

## 3. See what is there

Start the dev server and run:

```bash
npx recanica review http://localhost:3000 --crawl
```

Read the plan. Each page gets a purpose, one action that matters, and a keep / change / remove table. Agree that with the human before code changes. Do not treat a score as a verdict; it measures what can be measured.

## 4. Rebuild page by page

For each agreed page, use the `recanica-page` skill: write the brief, map repeated elements to the project's parts, build in the project's system, then look at 1280px and 375px. Fix a shared part rather than patching one page. If the project has semantic tokens, map existing values onto them; if it does not, define the ones it needs in its own system. Recanica supplies no values to borrow.

## 5. Check and record

```bash
npx recanica check <files>
npx recanica audit http://localhost:3000
npx recanica slop <files>
npx recanica decisions new --title "…"
```

Fix must-findings and record why any should-finding was accepted. Add traps with mechanical guards when a mistake is caught, so it does not return. Stop when the brief, the rendered views and the checks agree.
