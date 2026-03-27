# paper-formats-vexflow

Printable music staff paper generator built with Vue 3, Vite, VexFlow, Tailwind CSS, and XState.

## Overview

This app renders configurable blank staff paper for print. The current codebase supports:

- Multiple paper sizes and orientations
- Page margin controls
- Adjustable staff spacing (`spatium`)
- Multiple systems per page with configurable system spacing
- Instrument names and preset storage
- Bracket and brace grouping workflows
- Browser print output
- Icon-first action controls with JS tooltips
- Viewport-constrained canvas area with internal drag-to-pan for oversized pages
- Two-line format summary showing paper, orientation, dimensions, and stave count
- Marginalia visibility toggle that hides rendered marginalia without clearing its content
- Shared icon-based text-style controls for instrument names, marginalia, and bracket group names
- Canvas-rendered underline and strike-through support in the page preview

## Stack

- Vue 3 with Composition API
- Vite 7
- VexFlow 5
- Tailwind CSS 4
- XState 5
- Vitest

## Package Manager

This repository uses `pnpm`.

- Install dependencies with `pnpm install`
- Do not add or regenerate `package-lock.json`
- Commit `pnpm-lock.yaml` when dependencies change

## Scripts

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm test
pnpm test:watch
```

The Vite root is [`src/index.html`](/Users/robertwildling/Desktop/_WWW/_PAPER-FORMAT/paper-formats-vexflow/src/index.html), so the app runs from the `src` directory rather than the repository root.

## Project Structure

```text
src/
  App.vue                    Main application shell and canvas rendering flow
  components/                Sidebar and dialog UI
  composables/               Canvas events, hit detection, app mode
  css/app.css                Tailwind entrypoint and custom CSS
  js/paperUtils.js           Paper size and staff layout calculations
  machines/                  XState interaction machine
  utils/                     Geometry, presets, instruments, storage helpers
public/                      Static assets
dist/                        Production build output
.claude/                     Local plans, agents, and project notes
```

## Testing

Current baseline:

- `pnpm test` passes with 65 tests
- `pnpm build` succeeds

Vitest specs live alongside the source under `src/`.

## Notes

- VexFlow 5 uses camelCase option names such as `spacingBetweenLinesPx`
- The application is JavaScript-only; there is no TypeScript setup
- IndexedDB preset storage uses the project key `paper-formats-vexflow`
- The main UI font is Rajdhani, with controls and tooltips using the same typeface
- The page itself does not scroll during editing; canvas overflow is contained inside `#staff-container`
- Oversized canvas layouts can be panned by dragging inside the staff viewport
- Text formatting supports multi-select bold, italic, underline, and strike-through styling
- Marginalia supports both visibility toggling and independent styling for content and prefix labels

## Related Docs

- [`CLAUDE.md`](/Users/robertwildling/Desktop/_WWW/_PAPER-FORMAT/paper-formats-vexflow/CLAUDE.md)
- [`FEATURES.md`](/Users/robertwildling/Desktop/_WWW/_PAPER-FORMAT/paper-formats-vexflow/FEATURES.md)
- [`Knowledgebase.md`](/Users/robertwildling/Desktop/_WWW/_PAPER-FORMAT/paper-formats-vexflow/Knowledgebase.md)
