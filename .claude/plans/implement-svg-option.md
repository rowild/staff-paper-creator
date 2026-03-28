## Goal

Add a user-facing render mode switch so the staff paper can be rendered with either VexFlow `CANVAS` or VexFlow `SVG`, while preserving the current layout, bracket editing, instrument labels, marginalia, and multi-page output.

## Feasibility

This is feasible in the current codebase.

Confirmed locally in this repository:

- Installed dependency is VexFlow `^5.0.0`
- `Renderer.Backends` exposes both `CANVAS` and `SVG`
- VexFlow's `SVGContext` implements the path and text APIs this app depends on:
  `fillRect`, `measureText`, `fillText`, `arc`, `quadraticCurveTo`, `bezierCurveTo`, `setLineCap`

## What Already Transfers Cleanly

- Stave rendering via `Renderer`
- Native VexFlow connectors
- Custom connector shapes that already draw with VexFlow-style context methods
- Multi-page page planning and layout calculations
- Print sizing logic
- Hit detection geometry, because it is app-managed and independent of the backend

## Current App-Specific Blockers

The main blockers are not VexFlow itself. They are local assumptions that the render surface is a raw `<canvas>`:

1. `src/App.vue`
   The template mounts only `<canvas>` pages today.

2. `src/App.vue`
   Manual overlays use the raw 2D canvas context for:
   - instrument names
   - marginalia
   - hover/selection outlines
   - drag previews
   - debug overlays

3. `src/composables/useCanvasEvents.js`
   Pointer coordinate conversion assumes `canvas.width` and `canvas.height`.

4. `src/utils/connectors.js`
   Custom connector helpers partially assume a canvas-style context object and need one SVG-safe line-join path.

5. `src/css/app.css`
   Print and viewport styles target canvas-specific selectors.

## Implementation Plan

1. Add a render mode state with two options: `canvas` and `svg`.
2. Add a compact segmented control near the existing zoom controls.
3. Replace per-page hardcoded `<canvas>` nodes with backend-dependent page surfaces:
   - `<canvas>` for canvas mode
   - `<div>` host for SVG mode
4. Generalize page refs from canvas-only refs to render-surface refs.
5. Generalize pointer coordinate mapping so the first interactive page works for both backends.
6. Move manual overlay drawing to backend-aware helpers that can target:
   - raw 2D canvas contexts
   - VexFlow `SVGContext`
7. Update custom connector helpers for SVG-safe line join handling.
8. Update print/view CSS to style both surface types consistently.
9. Run `pnpm test` and `pnpm build`.

## Expected Caveats

- Text measurement for auto-indent can keep using an offscreen canvas even in SVG mode. That affects layout calculation only, not the rendered output.
- The SVG page host should force the generated `<svg>` to `width: 100%` and `height: 100%` so viewport zoom behaves like the current scaled canvas.
- The first implementation should preserve current interaction behavior by continuing to use the app's geometry registry, not DOM hit-testing on SVG nodes.
