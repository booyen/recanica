(() => {
  const PRESETS = {
    default: { label: "Recanica Default", variance: 6, density: 5, motion: 4, warmth: 7 },
    polar: { label: "Polar-inspired Dark", variance: 6, density: 5, motion: 3, warmth: 2 },
    editorial: { label: "Warm Editorial", variance: 8, density: 3, motion: 5, warmth: 9 },
    console: { label: "Dense Console", variance: 2, density: 9, motion: 2, warmth: 3 },
  };

  const FILES = {
    skill: {
      path: "skills/recanica/SKILL.md",
      title: "Core operating loop & 4 craft dials",
      summary:
        "Stays concise (~110 lines) so AI agents read every rule instead of skimming. Defines the 4 tunable dials, brief lock, web-first craft rules, complete interactive state checklist, and the screenshot-first Honesty Rule.",
      points: [
        "Sets default dials (6 / 5 / 4 / 5) overridable in chat or DESIGN.md.",
        "Routes agents to references/*.md only when the task calls for it.",
        "Forbids claiming visual sign-off without inspecting rendered screenshots.",
      ],
    },
    content: {
      path: "skills/recanica/references/content.md",
      title: "Content architecture by project archetype",
      summary:
        "Stops agents from vomiting generic SaaS sections onto every site. Guides them to mine real project facts first, match sections to the project type, and run every section through the 3-Question Cut Test.",
      points: [
        "Concrete blueprints for dev tools, SaaS, portfolios, dashboards, and docs.",
        "Bans fabricated testimonials, fake logo walls, and invented user counts.",
        "Uses explicit [NEED REAL: ...] slots when only the human has the proof.",
      ],
    },
    inspiration: {
      path: "skills/recanica/references/inspiration.md",
      title: "Reference & inspiration protocol (e.g. “like Polar.sh”)",
      summary:
        "Translates a named reference site into 6 transferable structural DNA layers (surface polarity, typography, rhythm, accent discipline, proof format, motion) without cloning logos or breaking contrast.",
      points: [
        "Maps reference traits directly into the 4 dials + DESIGN.md with an intentional differentiation.",
        "Non-negotiables (contrast, focus, real states, honest copy) always win; advisory defaults yield to reference DNA.",
        "Adds a dual Critique check: Craft & Discipline + Identity Fidelity.",
      ],
    },
    "anti-slop": {
      path: "skills/recanica/references/anti-slop.md",
      title: "Visual, structural & copy slop ban list",
      summary:
        "Concrete table of generated-UI defaults — purple-blue glow blobs, 3 identical cards, glassmorphism over noise, hype verbs, vague CTAs — paired with exact replacements.",
      points: [
        "Covers Surface/Visual, Layout/Structural, and Copy/Proof categories.",
        "Advisory visual rules yield to a locked DESIGN.md; honesty and accessibility never yield.",
      ],
    },
    states: {
      path: "skills/recanica/references/states.md",
      title: "Interactive states, accessibility & motion",
      summary:
        "Ensures AI-built views don't stop at the happy path. Covers populated, empty, loading, error, and feedback states plus keyboard focus, touch targets, responsive tables, and reduced-motion discipline.",
      points: [
        "Semantic HTML first: buttons for actions, real links for navigation, explicit labels for fields.",
        "Zero horizontal page overflow at 375px and 1280px; tables scroll inside their own frame.",
        "Calibrates transition timing strictly to MOTION_INTENSITY (1–10).",
      ],
    },
    critique: {
      path: "skills/recanica/references/critique.md",
      title: "Screenshot-first visual critique & redesign",
      summary:
        "Replaces fake DOM-only sign-off with a 7-point visual rubric graded on real 1280px and 375px screenshots, plus a structured Keep / Change / Cut workflow for redesigning existing sites.",
      points: [
        "Uses whatever browser tool the agent already has — zero Playwright package required.",
        "Enforces the Honesty Rule whenever screenshots cannot be captured.",
      ],
    },
    mobile: {
      path: "skills/recanica/references/mobile.md",
      title: "Native mobile craft overlay",
      summary:
        "Optional overlay for SwiftUI, Flutter, and Jetpack Compose so native apps respect platform navigation idioms, safe areas, Dynamic Type scaling, and touch ergonomics instead of web marketing layouts.",
      points: [
        "Platform-native navigation, 44pt/48dp touch targets, and tabular digits.",
        "Simulator screenshot inspection across compact phone and tablet widths.",
      ],
    },
  };

  // --- Dial Studio ---
  const inputs = {
    variance: document.getElementById("dial-variance"),
    density: document.getElementById("dial-density"),
    motion: document.getElementById("dial-motion"),
    warmth: document.getElementById("dial-warmth"),
  };
  const outputs = {
    variance: document.getElementById("val-variance"),
    density: document.getElementById("val-density"),
    motion: document.getElementById("val-motion"),
    warmth: document.getElementById("val-warmth"),
  };
  const specimen = document.getElementById("specimen");
  const presetLabel = document.getElementById("specimen-preset-label");
  const snippetEl = document.getElementById("dial-snippet");
  const copyDialsBtn = document.getElementById("copy-dials-btn");
  const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));

  function applyDials(labelText) {
    const v = Number(inputs.variance.value);
    const d = Number(inputs.density.value);
    const m = Number(inputs.motion.value);
    const w = Number(inputs.warmth.value);

    outputs.variance.textContent = v;
    outputs.density.textContent = d;
    outputs.motion.textContent = m;
    outputs.warmth.textContent = w;

    // Warmth: 1–3 matte dark obsidian (Polar/console), 4–6 crisp neutral light, 7–10 warm archival paper
    if (w <= 3) {
      specimen.style.setProperty("--sp-bg", "#0e0f12");
      specimen.style.setProperty("--sp-surface", "#16181d");
      specimen.style.setProperty("--sp-ink", "#f1f3f5");
      specimen.style.setProperty("--sp-muted", "#949aa6");
      specimen.style.setProperty("--sp-border", "#262932");
      specimen.style.setProperty("--sp-accent", "#3b82f6");
      specimen.style.setProperty("--sp-accent-ink", "#ffffff");
    } else if (w <= 6) {
      specimen.style.setProperty("--sp-bg", "#ffffff");
      specimen.style.setProperty("--sp-surface", "#f6f7f9");
      specimen.style.setProperty("--sp-ink", "#111318");
      specimen.style.setProperty("--sp-muted", "#5b616e");
      specimen.style.setProperty("--sp-border", "#e2e5eb");
      specimen.style.setProperty("--sp-accent", "#17191f");
      specimen.style.setProperty("--sp-accent-ink", "#ffffff");
    } else {
      specimen.style.setProperty("--sp-bg", "#fbf9f5");
      specimen.style.setProperty("--sp-surface", "#f1ece1");
      specimen.style.setProperty("--sp-ink", "#171614");
      specimen.style.setProperty("--sp-muted", "#5b564e");
      specimen.style.setProperty("--sp-border", "#dcd6c8");
      specimen.style.setProperty("--sp-accent", "#c84b31");
      specimen.style.setProperty("--sp-accent-ink", "#fffaf7");
    }

    // Density: padding & gap
    const pad = Math.round(38 - d * 2.2);
    const gap = Math.round(28 - d * 1.4);
    specimen.style.setProperty("--sp-pad", `${pad}px`);
    specimen.style.setProperty("--sp-gap", `${gap}px`);

    // Variance: layout mode + radius
    specimen.dataset.variance = v <= 3 ? "low" : v >= 8 ? "high" : "mid";
    specimen.style.setProperty("--sp-radius", v >= 8 ? "18px" : v <= 3 ? "8px" : "13px");

    // Motion: transition speed
    specimen.style.setProperty("--sp-dur", `${Math.round(80 + m * 36)}ms`);

    if (labelText) presetLabel.textContent = `Direction · ${labelText}`;

    const snippet = `DESIGN_VARIANCE: ${v}\nVISUAL_DENSITY: ${d}\nMOTION_INTENSITY: ${m}\nWARMTH: ${w}`;
    snippetEl.textContent = snippet;
    copyDialsBtn.dataset.copy = snippet;
  }

  Object.values(inputs).forEach((el) => {
    el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      applyDials("Custom");
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      inputs.variance.value = p.variance;
      inputs.density.value = p.density;
      inputs.motion.value = p.motion;
      inputs.warmth.value = p.warmth;
      applyDials(p.label);
    });
  });

  applyDials(PRESETS.default.label);

  // --- Skill File Inspector ---
  const fileTabs = Array.from(document.querySelectorAll(".file-tab"));
  const panelPath = document.getElementById("panel-path");
  const panelLink = document.getElementById("panel-link");
  const panelTitle = document.getElementById("panel-title");
  const panelSummary = document.getElementById("panel-summary");
  const panelPoints = document.getElementById("panel-points");

  fileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const item = FILES[tab.dataset.file];
      if (!item) return;
      fileTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panelPath.textContent = `skills/recanica/${item.path.replace(/^skills\/recanica\//, "")}`;
      panelLink.href = `https://github.com/booyen/recanica/blob/main/${item.path}`;
      panelTitle.textContent = item.title;
      panelSummary.textContent = item.summary;
      panelPoints.innerHTML = "";
      item.points.forEach((pt) => {
        const li = document.createElement("li");
        li.textContent = pt;
        panelPoints.appendChild(li);
      });
    });
  });

  // --- Copy buttons with explicit feedback ---
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Select & copy";
      }
      window.setTimeout(() => {
        btn.textContent = original;
      }, 1600);
    });
  });
})();
