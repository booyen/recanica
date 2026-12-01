# Visual Media, Photography & Stage Craft

Flat solid backgrounds with text and code boxes always look like developer READMEs. Top-tier sites (Polar.sh, PayloadCMS, Linear, Stripe) use **art-directed visual media as a stage** that frames the product UI.

## 1. The 4-Tier Media Ladder
1. **Real project assets first:** Inspect `public/`, `assets/`, `images/` for existing product screenshots, photos, or brand art.
2. **Generate bespoke art-directed visuals (whenever an image generation tool is available, e.g. `generate_image`):**
   - Never leave a flat empty void when you can generate bespoke visuals matched to `DESIGN.md`.
   - **Atmospheric backdrop plates (Polar.sh-style):** Generate high-contrast monochrome architectural light waves, brushed silver/charcoal ribbons, or subtle macro glass/metal textures to sit *behind* floating UI windows.
   - **Cinematic hero backdrops (PayloadCMS-style):** Generate dark moody diagonal light beams, sculptural folds, or subtle editorial textures that blend seamlessly into the page canvas color.
   - **Match the canvas:** Prompt the generator with the exact background polarity and mood so edges fade cleanly into the page (`mask-image` / radial vignette) with zero harsh rectangular seams.
3. **High-craft SVG / procedural art (when no image generator is available):**
   - Build layered geometric SVG line-art, dot/constellation meshes, architectural grid backdrops, SVG fractalNoise paper/film grain, and **multi-window layered product UI collages** that overlap or bleed cleanly past container edges.
4. **Honest media slots (when only the human has the real asset):**
   - Never use broken image URLs or generic cheesy stock photos. For real founder photos or customer logos, either omit or mark `[NEED REAL MEDIA: subject, aspect ratio, mood]`.

## 2. Stage + Frame Composition Patterns
- **Framed Stage (Polar.sh move):** Place a crisp dark/light UI window centered inside a wider `16:7` atmospheric backdrop plate with subtle `1px` specular inner border (`inset 0 1px 0 rgba(255,255,255,0.08)`).
- **Bleed & Overlap (PayloadCMS move):** Let real multi-panel UI windows overlap and bleed cleanly off the right edge of a cinematic hero backdrop, or stack a 3-column asymmetric product collage across the viewport width.
- **Image hygiene:** Always set explicit `width`/`height` or `aspect-ratio`, `object-cover`, `alt` text, and optimize/compress local assets so there is zero layout shift and zero broken 404s.
