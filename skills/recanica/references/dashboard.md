# Dashboards, Admin Panels & App Workspaces

Inside an authenticated app or dashboard, utility and clarity outrank marketing drama. Skip hero banners and backdrop plates.

## 1. Shell & Hierarchy
- **Suggested dials:** `DESIGN_VARIANCE: 3–4`, `VISUAL_DENSITY: 6–8`, `MOTION_INTENSITY: 2–3`.
- **App shell:** Persistent sidebar (or compact top bar) with clear active state + real mobile drawer (`>= 44×44px` Iconoir menu trigger) at `<= 768px`.
- **Page header:** Compact title + **one** primary action button (`New invoice`, `Invite member`) on the right.

## 2. Information Architecture
- **KPI strip (optional, max 3–5 metrics):** Label + large `tabular-nums` value + delta/context. Only show numbers that drive a decision.
- **Primary workspace:** Filter/search toolbar + primary data table, chart, or board. Keep secondary fields inside a **slide-over detail drawer or modal** instead of cramming 12 columns onto one row.
- **Tables:** Sticky header, right-aligned numbers (`tabular-nums`), clear status badges, row hover + keyboard focus, and horizontal scroll *inside* the table frame on mobile.

## 3. Mandatory App States
- Always ship **populated**, **empty** (with primary create/import CTA), **skeleton loading** (matching row height to prevent layout shift), **error + retry**, and **no-filter-matches** (with *Clear filters* action).
- Follow `references/components.md` — use the installed UI library (shadcn/Radix/MUI) for `Select`, `DatePicker`, `Dialog`, `DropdownMenu`, and `Popover`.
