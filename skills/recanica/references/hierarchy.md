# Visual hierarchy: what leads, what supports, what recedes

Hierarchy is the order in which a reader's eye takes in the page. A page without one gives every element the same weight, so nothing is found quickly. These are defaults you scale to the job; break one when the page is better for it and say why (`recanica-allow: <rule> (reason)` on the page).

## 1. State a scale up front
Before styling, write one line in `DESIGN.md`: `Scale: 15 · 20 · 28 · 44 sizes, weights 400 / 700`. **3 to 6 sizes, 2 or 3 weights.** Neighbouring sizes differ by **1.25× or more**; two sizes within 15% read as a mistake, not a step. Fluid type (`clamp()`) counts every size it produces, so keep fewer steps, not more. Use the scale everywhere; one-off sizes are for a single display moment (a big number), never a new step.

## 2. Headings lead
Main heading at least **1.6×** body text on desktop and **1.4×** on phones. Section headings at least **1.25×**, or clearly heavier (weight 600+ against 400). A card has a title at least 1.4× its text (`craft.md`). Weight and size do the work; colour and effects add nothing here.

## 3. One focal point per screen
Each screen has one thing the eye lands on first: a heading, a number, a picture, an action. Everything else gets quieter, not louder. Count what is loud on the first screen (big headings, filled buttons, pictures filling a quarter of it); more than about four competing is a crowd.

## 4. One primary action
In a section, one button is filled; the rest are outlined or plain. The same action repeated in cards (one per branch, level or plan) is one action offered several times, not competition. The main action is more noticeable than nav links: bigger or heavier than them, and filled.

## 5. Cards you can scan
A card with several lines has at least a title and a key fact that stands out (price, time, age range), distinct from the supporting text in size, weight or colour. A card of one grey paragraph cannot be scanned. Put facts on their own line.

## 6. Reading order and rhythm
Trace the order: heading, key fact, action (the squint test, below), then support. Space groups by their relation: gaps **between** groups at least **2×** the gaps **within** them (`craft.md` §2). Equal spacing everywhere erases grouping.

## 7. Squint test (critique)
Blur the screenshot, or look at the page from a distance. Name the first three things you notice. They should be the headline, the key fact and the main action, in that order. If they are not, fix the weights before anything else.

## What `visual-gate.mjs` measures
- **FAIL:** more than 8 text sizes; two or more pairs of near-equal sizes; main heading under 1.6× body (1.4× on phones) or section headings under 1.25× and not heavier; two or more different filled buttons of one style in a section; a card with 3+ lines in one style.
- **WARN:** 7–8 sizes or one near-equal pair; more than 4 loud things on the first screen; space between sections under 1.5× the space inside them; a main action with no fill or border.
It confirms a hierarchy exists. Whether it leads the reader to the right thing still needs your eyes.
