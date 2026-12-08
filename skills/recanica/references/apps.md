# Applications: Workspaces, Dashboards & Mobile Screens

Inside web apps, consoles, and mobile tools, utility and speed outrank marketing drama — **but never relapse into boilerplate `Sidebar + 4 KPI cards + Filter tabs + Table` or `Top Balance Card + Action Pills + Transaction List` clones**.

## 1. Persona & 80% Loop Brief (Before Choosing Any Layout)
Answer 3 quick lines before drawing the workspace:
1. **Persona & Urgency:** Who opens this view daily and under what decision pressure?
2. **80% Loop Verb:** What action consumes 80% of their session? *(Triaging queues · Monitoring live telemetry · Auditing ledgers · Scheduling zones · Editing configuration)*
3. **5-Second First Read & Direct Action:** What must they read and trigger immediately *without* navigating to a sub-page?

## 2. Earned Web Workspace Topologies (Pick or Invent Freely)
Break default left-sidebar boilerplate whenever a sharper workspace fits the 80% loop:
1. **Sidebar-Free Command Canopy / Focus Queue:** Compact top switcher + centered high-breathing-room decision stream (`J`/`K` keyboard stepping + inline expandable resolution actions).
2. **Triage Master-Detail Split:** Compact selectable queue left + **always-open live telemetry & action inspector** right (eliminates modal round-trips).
3. **Live Telemetry & Stream Workbench:** Single-line system health pulse bar + multi-zone curve/sparkline matrix + live event tail with inline row actions.
4. **Architectural Schedule / Zone Atlas:** Interactive spatial room/region matrix with direct inline target steppers, mode switches, and capacity load bars.
5. **Ledger & Exception Audit:** Calm `tabular-nums` headline totals + tight reconciliation table + slide-over receipt/diagnostic `Dialog` drawer.

- **Signal Discipline:** Never stamp 4 rounded KPI cards by reflex — use borderless hero figures, single-line pulse strips, or queue counters when cleaner. Put real controls (*Dispatch*, *Hold*, *Boost*, *Retry*, `⌘K`/`J`/`K`) directly where decisions happen.

## 3. Native & Responsive Mobile Overlay (SwiftUI, Flutter, Compose, Web Mobile)
When designing mobile apps or `< 768px` responsive surfaces:
- **Ergonomics & Targets:** Every tap target `>= 44×44pt` (iOS) / `48×48dp` (Android) / `>= 44px` web mobile; place primary navigation and single-thumb actions in the bottom third (`SafeArea` / `NavigationBar` bottom clearance). Never rely on hover tooltips.
- **Mobile Home Screen IA Variety (Never Stamp One Skeleton):** Match the home canvas to the user's real moment:
  - *Hero Focus Dial / Spatial Canvas:* Large interactive thermostat/energy dial or status ring surrounded by generous breathing room + bottom pill dock.
  - *Split-Day Timeline:* Vertical chronological schedule strip showing active climate transitions and tariffs across hours.
  - *Live Telemetry Feed:* Ultra-clean dense readouts + sparklines for fleet engineers on the move.
  - *Room / Zone Matrix:* Tactile architectural room tiles with direct `+`/`−` steppers and whisper-quiet acoustic badges.
  - *Decision Triage Deck:* Urgent anomaly card front-and-center with one-thumb *Approve / Override / Snooze* actions.
- **Dynamic Type & Viewport Fit:** Support `200%` text scaling (`Dynamic Type` / `fontScale`) without truncation, guarantee zero horizontal page overflow at `375×812`, and constrain desktop showcase phone frames cleanly (`height: min(720px, 85vh)`).
- **Platform Conventions:** Respect SF Symbols / Material Symbols, crisp haptics/state feedback, sheet detents (`ModalBottomSheet` / `.sheet`), and system Light/Dark polarity contrast.
