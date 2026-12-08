# Applications: Workspaces, Dashboards & Mobile Screens

Inside web apps, consoles, and mobile tools, utility and speed outrank marketing drama — **but never relapse into boilerplate `Sidebar + 4 KPI cards + Filter tabs + Table` or `Top Balance Card + Action Pills + Transaction List` clones**.

## 1. Persona & 80% Loop Brief (Before Choosing Any Layout)
Answer 3 quick lines before drawing the workspace:
1. **Persona & Urgency:** Who opens this view daily and under what decision pressure?
2. **80% Loop Verb:** What action consumes 80% of their session? *(for example: triaging, monitoring, reconciling, scheduling, selling)*
3. **5-Second First Read & Direct Action:** What must they read and trigger immediately *without* navigating to a sub-page?

## 2. Earned Web Workspace Topologies (Pick or Invent Freely)
Break default left-sidebar boilerplate whenever a sharper workspace fits the 80% loop:
1. **Sidebar-Free Command Canopy / Focus Queue:** Compact top switcher + centered high-breathing-room decision stream (`J`/`K` keyboard stepping + inline expandable resolution actions).
2. **Triage Master-Detail Split:** Compact selectable queue left + **always-open live telemetry & action inspector** right (eliminates modal round-trips).
3. **Live Telemetry & Stream Workbench:** Single-line system health pulse bar + multi-zone curve/sparkline matrix + live event tail with inline row actions.
4. **Map / Schedule:** The real space or calendar is the interface, with controls directly on it.
5. **Ledger & Exception Audit:** Calm `tabular-nums` headline totals + tight reconciliation table + slide-over receipt/diagnostic `Dialog` drawer.

- **Signal Discipline:** Never stamp 4 rounded KPI cards by reflex — use borderless hero figures, single-line pulse strips, or queue counters when cleaner. Put real controls (the domain’s own verbs, plus shortcuts where people work fast) directly where decisions happen.

- **One explaining picture:** If the product moves, joins or transforms something, let the main data view *show that*, in the brand’s own illustration family (`illustration.md` §5), with real proportions. Decoration that ignores the data does not belong in an app.

## 3. Native & Responsive Mobile Overlay (SwiftUI, Flutter, Compose, Web Mobile)
When designing mobile apps or `< 768px` responsive surfaces:
- **Ergonomics & Targets:** Every tap target `>= 44×44pt` (iOS) / `48×48dp` (Android) / `>= 44px` web mobile; place primary navigation and single-thumb actions in the bottom third (`SafeArea` / `NavigationBar` bottom clearance). Never rely on hover tooltips.
- **Mobile Home Screen (decide, never stamp one skeleton):** Ask *where is this person standing when they open it, and what is in their other hand?* The home screen is the first step of that moment, not a summary of the database.
  - Doing the same act many times a day → open **on the act itself** (keypad, scanner, timer).
  - Waiting for something to happen → open on **that one status**, large.
  - Running a day → open on **now and next**.
  - Deciding on exceptions → open on **the first decision**, one thumb away.
  - None fit? Invent one. Web and mobile for the same user should usually open on *different* things, because the moment differs.
- **Dynamic Type & Viewport Fit:** Support `200%` text scaling (`Dynamic Type` / `fontScale`) without truncation, guarantee zero horizontal page overflow at `375×812`, and constrain desktop showcase phone frames cleanly (`height: min(720px, 85vh)`).
- **Platform Conventions:** Respect SF Symbols / Material Symbols, crisp haptics/state feedback, sheet detents (`ModalBottomSheet` / `.sheet`), and system Light/Dark polarity contrast.
