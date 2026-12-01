# Components, Libraries & Design System Reuse

Inspect `package.json` and `components/` before creating any UI component.

## 1. The Component Ladder (Strict Precedence)
1. **Existing project component** (`components/ui/`, `components/`) — reuse first; extend with a variant instead of duplicating.
2. **Installed UI / primitive library** (shadcn/ui, Radix, Base UI, Headless UI, Ariakit, MUI, Chakra) — **always use** for complex widgets: `Select`, `Combobox`, `Dialog`, `Popover`, `DropdownMenu`, `Tooltip`, `Tabs`, `Toast`, `DatePicker`. Never hand-roll portals, focus traps, ARIA roles, or arrow-key navigation when a library is installed.
3. **Native HTML** — when no library is installed and the control is simple (`<button>`, `<select>`, `<dialog>`, `<details>`).
4. **Custom component** — only for domain-specific UI no library provides; extract into a shared part once a pattern repeats twice.

## 2. Using a Library Without "Stock Library Slop"
- **Library owns behavior & accessibility plumbing** (keyboard nav, focus traps, portals).
- **Recanica owns taste & theme:** override the library's theme tokens (`--background`, `--card`, `--border`, `--primary`, `--ring`, `--radius`, fonts, density) from `DESIGN.md` and the 4 dials so the app has its own identity instead of untouched stock defaults.

## 3. Mixing Custom + Pre-Built Components
Custom components sitting next to library components must look like **one system**:
- **Shared Token Contract:** Consume the library's exact semantic tokens (`--border`, `--ring`, `--radius`, `--muted-foreground`), never hardcoded hexes or one-off arbitrary values.
- **Shared Control Geometry:** Match control height (`h-9`/`h-10`), border width, radius, font scale, and `:focus-visible` ring.
- **Compose, don't re-implement:** Wrap library primitives (e.g. `Popover` or `Dialog`) around custom inner layouts instead of building custom overlays.
