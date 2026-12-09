# Visuals: Photo, Illustration, Both or Neither

Decide in this order: **lead → job → medium → subject → style → fit**. No lead is the default. Illustration is not better craft than a photo, and neither is better than none.

## 1. What leads this site?
**If the user names a direction (“image heavy”, “portal”, “no illustration”), that is the answer.** Otherwise score each lead on facts from the brief, not on taste:

| Lead | Choose it when | Rule it out when |
| --- | --- | --- |
| **Photo** | Visitors must see real people, places, events or goods, **and** the owner has photos or keeps making them | Only generic stock exists, or the slots will not be refilled (ask first where photos can come from; not having them yet is not a reason) |
| **Illustration** | The idea is invisible or cannot be photographed, or the brand already draws | A real photo would be believed more; nobody can make the next one in the same style |
| **Mixed** | Photo and drawing each have their **own** job (photos prove, drawings explain) | Both do the same job; then keep one |
| **Interface** | People come to use something: search, pay, book, check | They need to want it first |
| **Type** | The words are the product: law, policy, writing, records | The reader does not yet know why to read |

**Guidance, not a gate.** A page for one reader can follow this directly; a page that serves many readers (a company homepage) uses a lead for its main impression and the others by section. Weigh it and explain it; do not treat it as a rule that gives each page a single reader or lead. A reader usually comes for several jobs (an investor also reads strategy, governance, risk and the transition plan, not only figures). List them, ranked. The top job picks the lead; the others get their own sections, not a smaller copy of the lead. State who the reader is and what they do, and mark it *unchecked* if it is your guess; ask the user when they may know better. Each job picks its lead, from what the reader must do:
- *believe a real thing exists* (a place, people, goods, an event) → **photo**
- *compare, check or read a record* (figures, rules, dates, long text) → **type** (numerals, tables, set text)
- *do something* (search, book, pay, sort, find a contact) → **interface**
- *grasp a process, system or relationship that cannot be photographed* → **illustration or diagram**
- *both believe and understand* → **mixed**, with each part keeping its own job
How easy a lead is to make is not a reason. A set of pages for different readers that all end on the same lead needs a stated reason for each, and a set where no page uses a photo, though readers must see real places or people and photos can be had, is a sign the choice was made by habit.

Never rule a lead out because *you* lack its pictures: use free open-licence photos by default, generated images only if the user asks (`art-direction.md` §0), or leave marked slots. Three questions settle most cases: **What must the visitor see to believe it? What pictures really exist? Who will make the next one?** Write the winner, the runner-up and the fact that decided it. If two are close, show both. One section may differ from the lead when its job does.

A section needs a picture only if *“Without it, the visitor would not ___”* has an ending. Setting a mood or showing a place counts on a photo-led site.

## 2. Pick the medium by its job

| The visitor needs to… | Use | Avoid |
| --- | --- | --- |
| Believe it is real (people, places, food, property, goods) | **Photo** of the actual thing | Illustration, AI people, generic stock |
| See how the product works | **Real UI**, cropped to one moment | Whole dashboards shrunk until unreadable |
| Understand a process or relationship | **Diagram** | Decorative 3D |
| Feel an idea with no physical form (trust, flow, security) | **Abstract or symbolic illustration** | Literal clip-art: shields, padlocks, handshakes |
| Find their way in a list | **Icons**, one family | Illustrations at icon size |

Two close? Take the one only this brand could use. Generated images must not pass as real customers, staff, premises or results.

## 3. Find the subject
Write the section’s claim, list its **verbs** (join, hold, pass, protect), then draw the verb rather than the noun. “We keep food cold from farm to shop” → *one unbroken passage*, not *a lorry*. Make three candidates from different verbs, drop the one a competitor could paste in, keep the one that still reads at 120px wide.

## 4. How to make it
- **Photo:** crop to one focal point; leave quiet space where copy sits; one grade across the set (same warmth, contrast, light direction). `srcset` + `sizes`, AVIF/WebP, `width`/`height` set, `loading="lazy"` below the fold (never on the hero).
- **SVG (for drawings and diagrams):** sharp at any width, recolours from tokens, usually under 60 KB.
- **Isometric:** systems with parts and places. One angle and one scale for every piece.
- **Real 3D (pre-rendered, or WebGL):** only if turning or touching it teaches something. Always a still fallback.
- **Motion:** only if movement *is* the message (flow, sync, progress). One moving thing per screen, still under `prefers-reduced-motion`.

## 5. One visual family per site
Lock these once (for photos: subject, light, crop and grade), as one `Visuals:` line in `DESIGN.md`, then reuse everywhere:
**motif** (one or two shapes that recur) · **material** · **light direction** · **palette with one reserved accent, or none** · **line or edge weight** · **corner and end style** · **shadow**.
- Drawings: build later pictures **from the first one’s own parts**. Photos: one grade and one kind of subject.
- The accent always means the same thing. If yellow marks “the part you picked” in the hero, it is never decoration later.
- One illustration style plus one icon family. Photos may join if graded to the palette.
- **Lineup test:** put all the pictures side by side. Could a stranger pick out the one that does not belong? Redraw it.

### Choose the style from the subject
Take it from what this business really handles, the pictures it already has, and what its visitors are used to. Make candidates that differ in **lead**, not three drawings. **Last project’s style is neither copied nor avoided:** if the facts point there again, use it and say why.

### When the user asks for a style (“like X”, “thin lines”, “3D device”)
Take the **traits**, never the reference’s drawings. Write five words before drawing, then build from them:
**line or mass** · **how depth is faked** · **where light comes from** · **what moves, and why** · **what carries over from this brand** (motif, accent meaning).
A new style changes the *material*. The motif and meaning stay, so it still belongs to this brand. If the rest of the site uses another style, say so: either convert the set or keep it on its own page.

## 6. Fit: no accidental cuts
Choose the edge behaviour before drawing. A straight cut in the middle of open space always looks like a bug.

| Edge | When | How |
| --- | --- | --- |
| **Full bleed** | Lines, scenes, textures | Draw well past the viewBox; `overflow: visible` on the SVG, `overflow: hidden` on the section, so it meets the *screen* edge even at 2560px |
| **Contained** | Objects with a silhouette | Whole shape inside its box with at least 8% margin |
| **Fade** | Art must end in open space | `mask-image: linear-gradient(...)` over 20–30%, on that edge only |
| **Framed crop** | Photos, panels | A visible frame does the cutting; focal point set with `object-position` |

- **Copy wins.** Art never runs under words, links or the header. When it would, stack it below the copy: choose that breakpoint from the collision, not from a device list.
- Recompose for phones (crop tighter, fewer parts) rather than only shrinking. Fine detail must survive 375px.
- Anchor art to the container, not the window, so it keeps its distance from the copy on wide screens.
- Meaningful art gets `role="img"` + `aria-label` (or `alt`); decoration gets `aria-hidden` / `alt=""`.

## 7. Check
`node <skill>/scripts/media-check.mjs <dir>` opens every page at 375, 768, 1024, 1280, 1728 and 2560px and fails on cut-off art, art under text and broken images. It cannot judge taste or consistency: do the lineup test by eye.
