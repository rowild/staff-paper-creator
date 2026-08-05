# Sidebar Shell and Footer Drawer Redesign

> Status: completed and subsequently refined. As of v0.2.5 the right drawer starts closed, is limited to 80% of the mobile viewport width, and contains the **Cookies** link in its footer. The Quick Presets toggle sits beside the app title and controls a separate left drawer.

## Summary
Rebuild the right sidebar as a fixed full-height shell with three permanent regions: a top header bar for document actions, a middle content section with fixed tabs plus a scrollable body, and a bottom footer bar for view/render utilities. Keep one persistent sidebar toggle fixed on the main page so it does not move when the sidebar opens or closes.

The new footer uses two icon buttons: `%` for zoom controls and a render-mode button for `Canvas / SVG`. Each button opens a drawer upward over the sidebar content area. Only one drawer can be open at a time. Clicking the active footer button closes its drawer, clicking the other switches drawers, and each drawer has its own explicit close button. There is no outside-click close behavior.

## Implementation Changes
- Refactor `BaseSidebar.vue` from a ribbon + slot wrapper into a shell component with:
  - fixed-height top header region
  - fixed-height tab bar directly below header
  - `min-h-0 flex-1 overflow-y-auto` content body
  - fixed-height bottom footer region
  - horizontal separators between header/body and body/footer
- Move the current `Save`, `Print`, and `Debug` controls out of the floating top-right cluster in `App.vue` and render them inside the sidebar header.
  - Keep them compact and icon-first.
  - Visually demote `Debug` relative to `Save` and `Print`.
- Keep exactly one sidebar open/close toggle on the main page, fixed above the preview area.
  - It stays in the same viewport position in both states.
  - The sidebar slides under it; the button does not shift with `drawerOpen`.
  - Remove the current `right: drawerOpen ? '412px' : '12px'` positioning logic.
- Remove the current always-visible render-mode and zoom controls from the main preview header in `App.vue`.
- Add footer utilities to the sidebar:
  - `%` icon button with tooltip for zoom
  - render icon button with tooltip for render mode
- Add sidebar footer drawer state in `App.vue` or a small sidebar-specific composable:
  - `null | 'zoom' | 'render'`
  - clicking one footer button toggles its drawer
  - clicking the other switches drawers
  - clicking the drawer close button closes it
  - no outside-click dismissal
  - `Escape` may close the active drawer for keyboard support
- Render footer drawers as anchored panels that open upward from the footer and overlay the sidebar body area, without moving the body layout.
  - Drawer chrome includes title + close button on the right
  - drawer content for `zoom`: existing slider, zoom presets
  - drawer content for `render`: existing `Canvas / SVG` toggle
- Tighten the `Canvas / SVG` control styling into a compact segmented control with reduced horizontal padding.
- Preserve the existing sidebar tab behavior (`Configuration`, `Marginalia`, `Presets`) but place it in the fixed middle tab bar so the body below is the only scrollable section.
- Add responsive styling in `app.css` only where Tailwind utilities are not enough, focused on:
  - mobile-safe spacing for the persistent toggle
  - compact action buttons in the sidebar header
  - footer drawer sizing and max-height
  - ensuring the preview header no longer carries utility controls that crowd the mobile viewport

## Public/UI Behavior
- Sidebar becomes a stable application shell:
  - header actions always visible at top
  - tabs always visible below header
  - content scrolls independently
  - footer actions always visible at bottom
- One fixed toggle controls the sidebar globally.
- Footer drawers behave like mutually exclusive panels:
  - only one open at a time
  - same button closes its own drawer
  - explicit close button inside each drawer
  - no close on outside click

## Test Plan
- Visual verification in desktop and mobile-width browser views:
  - sidebar open/close behavior
  - fixed toggle position does not jump
  - header actions remain pinned
  - tab bar remains fixed while body scrolls
  - footer remains pinned at bottom
  - drawers open upward and overlay correctly
- Interaction checks:
  - `%` button opens zoom drawer
  - render button opens render drawer
  - opening one closes the other
  - clicking active button closes it
  - drawer close button closes it
  - outside click does nothing
  - `Escape` closes active drawer if implemented
- Regression checks:
  - save preset flow still works
  - print still works
  - debug overlay toggle still works
  - tab switching still works
  - canvas/svg switching still works
  - zoom slider and zoom preset buttons still work
- Run `pnpm test` and `pnpm build`.
- Browser-check both desktop and mobile layouts after implementation.

## Assumptions
- No dedicated frontend skill is needed; this is a direct Vue/Tailwind/sidebar-shell refactor.
- `Save`, `Print`, and `Debug` remain icon buttons rather than becoming labeled buttons.
- The persistent sidebar toggle remains on the main page, not duplicated inside the sidebar.
- Footer drawers include an explicit close button and do not close on outside click.
- `Voice and Piano` / `Piano Solo` preset work and rendering logic are unaffected; this is a shell/UI layout change only.
