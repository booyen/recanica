# Copy that persuades, and facts that are real

A marketing page has to inform **and** convert. These are defaults to scale to the job. A one-page tweak or an internal tool can skip any of them with a one-line reason in `DESIGN.md`; nothing here fails a build except where a script says FAIL.

## 1. Fact sheet (before copy)
From the audience questions (`audience.md`), list the facts this reader needs to decide. For a class, school, clinic or shop that is usually: who it is for (ages or level), what it costs, when and where, how big the group, who teaches or runs it, how to start (trial, enquiry), and what they get. Write `FACTS.md` beside `DESIGN.md`, one line each:
```text
- price: RM180/month | given | brief
- age range: 6–12 | site | /classes
- coach credentials: [NEED REAL] | missing
```
Mark each **given**, **site** (found on the existing site, with where) or **missing**. Before building, tell the user which are missing and what you will show instead (a `[NEED REAL: …]` slot, never a made-up value). `DESIGN.md` gets `Facts: FACTS.md · N given · N site · N missing`. `fact-check.mjs` warns on prices, phones, emails, dates and counts on the page that appear in no fact sheet or brief.

## 2. Headline and first screen
The headline answers the reader’s **question 1** (`audience.md`) in their own words: who it is for, what they get, what to do next. First-screen test: could this reader say, after five seconds, whether it is for them, what it costs or how to find out, and what the next step is? If not, rewrite before styling.

## 3. Voice
Write in the reader’s words, language and reading level, not the designer’s. Note it in one line (`Voice:`), e.g. “plain English with Malay terms parents use; short sentences; no jargon about ratings unless explained”. If the audience reads two languages, say which leads. Never invent a persona’s quote to set the tone.

## 4. Proof, honestly
A menu, not a template: real quotes with the person’s permission (ask for 2–3) · real numbers with a source and date · real photos of the place and people · or a marked slot. Never an invented name, quote, rating, result or count. A slot looks unfinished on purpose, so the owner fills it.

## 5. One goal per page
Name the conversion in `DESIGN.md` (`Goal: WhatsApp enquiry` / `trial booking` / `form`, plus `none` for a page that only informs). Every section moves towards it. The main action is reachable from the first screen and repeated after the proof and at the end, with one name and one destination (`content.md` §5).

## 6. Persuasion order (a default story)
Hook (their question) → problem (what is in their way) → proof → the offer → remove doubts → call to action. Reorder when the reader’s decision runs differently (a price-led shop, a returning customer) and say why. The structure identifier still decides (`content.md` §4).

## 7. Offer and urgency, honestly
State a real offer: a free trial class, an intake date, a price. Use only urgency that is true and dated (“Term 2 starts 3 March”). No countdown timers, “only 3 left” or “offer ends today” unless the owner confirms it is real. `audit.mjs` warns on the usual fake-urgency phrases.

## 8. Objections near the action
Take the top three doubts from the fact sheet and audience questions (price, safety, “is my child ready?”) and answer each in a line or two next to the call to action, from the facts you have. No fact, no answer: mark the slot.

## 9. SEO and sharing basics (checked)
`marketing-check.mjs <dir>` warns on what is easy to verify: a page `<title>` and meta description of sensible length, exactly one `<h1>`, `lang`, viewport, share tags (`og:title`, `og:image`), and, when the page names a place or address, local business structured data (JSON-LD). Write the title and headings in the words people search (“chess class for kids Bangi”), only where that is true of the page. Waive with `<!-- recanica-allow: seo (reason) -->` on a mockup or fragment.

## 10. Tracking slots
Mark each primary button and form with `data-track="trial_click"` (a short event name) so a developer knows what to measure. `marketing-check.mjs` warns on a primary action with none, and on a page whose one action appears only once in a long page. These are prompts, not analytics code: add no scripts or tags unless asked.
