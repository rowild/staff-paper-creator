# Quick Format Bar

> Status: completed in v0.2.3, then superseded in v0.2.5 by the narrow vertical Quick Presets drawer. The current implementation is icon-first, includes a 1–40 stave-count slider, and starts closed; the design below records the original horizontal-bar implementation.

## Context

The sidebar currently requires opening the "Configuration" tab and using a `<select>` dropdown to change paper size or orientation. The user wants a persistent quick-access row of format buttons sitting above the three tab buttons — always visible regardless of which tab is active — so that format and orientation can be changed in one click without navigating into a panel.

Placement: between the `#header` slot and the tab ribbon in `BaseSidebar.vue`.
Layout: size buttons (A3, A4, A5, B3, B4, B5, Letter, Legal, Tabloid) + a single orientation-toggle icon button.

---

## Scope of Changes

### 1. `src/js/paperUtils.js` — add B-series sizes

Add three entries to the `PAPER_SIZES` object (ISO B-series, mm):

```js
B3: { width: 353, height: 500 },
B4: { width: 250, height: 353 },
B5: { width: 176, height: 250 },
```

Insert them after the A-series entries so the button order reads naturally: A3 A4 A5 B3 B4 B5 Letter Legal Tabloid.

### 2. `src/components/BaseSidebar.vue` — add `#format-bar` slot

Between the `sidebar-header` div (line 9) and the `sidebar-tabs` div (line 13), add:

```html
<div v-if="$slots['format-bar']" class="shrink-0 border-b border-gray-200 bg-white">
  <slot name="format-bar"></slot>
</div>
```

The `v-if` guard keeps the bar invisible when the slot is not filled (future-proofing, no visual regression if unused).

### 3. New `src/components/QuickFormatBar.vue`

A self-contained component. Injects `selectedPaperSize` and `selectedOrientation` directly via `useSidebarPanelContext()` — the same injection pattern used by `SidebarConfigPanel` and peers.

Template layout:
```
[ A3 ][ A4 ][ A5 ][ B3 ][ B4 ][ B5 ][ Ltr ][ Leg ][ Tab ]   [ ⟳ ]
```

- Each size button: `text-xs`, highlight active with `bg-gray-800 text-white`, inactive with `bg-gray-100 text-gray-700 hover:bg-gray-200` — matching the tab button style.
- The row scrolls horizontally (`overflow-x-auto`) so it works on narrow viewports.
- Orientation button: SVG icon of a page being rotated. Clicking it toggles between `'portrait'` and `'landscape'`. Tooltip via `v-tooltip` shows the current orientation and what clicking will switch to.
- Size buttons also use `v-tooltip` showing the full format name + dimensions (e.g. "A4 — 210 × 297 mm").

Label map for short button labels:
| Key | Button label |
|---|---|
| A3 | A3 |
| A4 | A4 |
| A5 | A5 |
| B3 | B3 |
| B4 | B4 |
| B5 | B5 |
| Letter | Ltr |
| Legal | Leg |
| Tabloid | Tab |

### 4. `src/App.vue` — fill the slot

In the `<BaseSidebar>` usage, add:

```html
<template #format-bar>
  <QuickFormatBar />
</template>
```

Import `QuickFormatBar` at the top of the script block alongside the other sidebar component imports.

---

## What Does NOT Change

- `selectedPaperSize` and `selectedOrientation` reactive refs in App.vue remain unchanged.
- The existing `<select>` dropdowns in `SidebarConfigPanel` remain and stay in sync automatically (they share the same refs).
- All watchers that trigger re-render and print-style update fire as before — no changes needed there.
- No changes to `calculatePaperDimensions`, `calculateStaffConfig`, or any rendering logic.

---

## Verification

1. `pnpm test` — all 84 tests should still pass (no logic touched).
2. `pnpm build` — build must succeed.
3. Browser:
   - Quick-format bar visible above the tab ribbon at all times.
   - Clicking a size button updates the canvas immediately; the active button highlights.
   - The `<select>` in Configuration tab stays in sync.
   - Orientation toggle flips the page and updates the icon/tooltip.
   - B3/B4/B5 produce correct canvas dimensions.
   - Bar scrolls on narrow viewports without breaking layout.
