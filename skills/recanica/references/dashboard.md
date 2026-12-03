# Dashboards, Admin Panels & App Workspaces

Inside an authenticated app, utility and speed outrank marketing drama — **but never relapse into generic `Sidebar + 4 KPI Cards + Filter Tabs + Table` boilerplate**. Derive every workspace, detail page, and sub-page from the operator's actual loop.

## 1. Persona & Primary Loop First (Mandatory 3-Line Brief)
Before choosing any layout, write 3 lines in your notes or `DESIGN.md`:
1. **Operator Persona & Urgency:** Who opens this daily (e.g., *on-call SRE*, *treasury controller*, *support lead*, *AI founder*) and under what pressure?
2. **80% Loop Verb:** What single activity consumes 80% of their session? *(Triaging exceptions · Auditing ledger entries · Monitoring live streams · Managing timelines · Editing/configuring)*
3. **5-Second First Read & Direct Action:** What must they see and act on immediately *without* clicking into a sub-page?

## 2. Signal Discipline (Earn Every Metric & Control)
- **No Obligatory 4-KPI-Card Strip:** Never emit 4 rounded metric cards by reflex. Use KPI cards only when comparing headline figures truly helps this operator; otherwise favor a compact pulse bar, borderless hero numbers, inline sparklines, or queue counts.
- **Actionable Controls Over Passive Chrome:** Put real workflow actions where decisions happen (approve, retry, cap overage, reconcile, command jump `⌘K`, keyboard `↑`/`↓` stepping).
- **Scoped Filtering Over Tab Soup:** Match filtering to the job (saved operator views, search + focused facets, or inline controls) instead of pasting 6 generic pill tabs everywhere.

## 3. Earned Spatial Topologies (Starting Inspirations — Break the Default)
Don't default reflexively to `left sidebar + topbar + 4-stat bar + chart + table` when a cleaner workspace solves the operator's loop better. Adapt or invent freely without hurting everyday speed:
1. **Focus-Mode Decision Queue** *(Exceptions, Approvals, Margin Alerts — Superhuman style):* Sidebar-free top pill switcher + calm centered action stream (`J`/`K` keyboard stepping) with inline expandable resolution controls and active whitespace.
2. **Triage Master-Detail Split** *(Alerts, Support Inbox, Webhooks):* Compact rail + selectable stream left + **always-open live telemetry & action inspector** right.
3. **Live Telemetry & Stream Workbench** *(Workers, AI Inference, CI):* Single-line health bar + sparkline matrix + live streaming event tail with inline row actions.
4. **Ledger & Exception Audit** *(Billing, Treasury, Payouts):* Clear headline balances + `tabular-nums` ledger + dedicated settlement/reconciliation rail and slide-over receipt drawer.
5. **Sidebar-Free Floating Command Canvas / Timeline** *(Deployments, Agent Traces, Sprints):* Full-viewport visual workflow/stage lanes + floating dock + quick-inspect sheet.

## 4. App Surface Craft & Mandatory States
- **Authored Surfaces (Light or Dark):** Use intentional brand color palettes (tinted darks, warm paper, mineral ivory, obsidian) — zero muddy default `slate-*` card stacks or loud rainbow status pills. Keep numbers `tabular-nums`, contrast AA, and alignment crisp.
- **Responsive Mobile (`<= 768px`):** Real slide-over nav drawer (`>= 44×44px` Iconoir trigger), horizontal scroll *inside* table frames (`min-width: 0`), and clean vertical stacking of split panes with zero `375px` overflow.
- **All 5 States + Library Precedence:** Ship populated, empty (+ primary CTA), height-matched skeleton loading, error + retry, and no-filter-matches (+ *Clear filters*). Follow `references/components.md` for `Select`, `Dialog`, `DropdownMenu`, `Popover`, and `Tooltip`.
