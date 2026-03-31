# Claude AI Assistant - Project Guide

> Read this file at the start of every session.

## Project Overview

This repository is a printable staff paper generator built around VexFlow rendering inside a Vue 3 application. It focuses on page layout controls, multi-system staff output, bracket and brace group editing, instrument labels, and browser printing.

## Current Stack

- Vue 3 with Composition API
- Vite 7
- VexFlow 5
- Tailwind CSS 4
- XState 5
- Vitest with `happy-dom`

## Package Manager

This project uses `pnpm`, not `npm`.

Use:

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm test
pnpm test:watch
```

Repo rules:

- Treat `pnpm-lock.yaml` as the source of truth
- Do not recreate or commit `package-lock.json`
- If dependencies change, update `pnpm-lock.yaml`

## App and Build Notes

- Vite uses `src` as the project root
- The entry HTML file is `src/index.html`
- The dev server runs at `http://localhost:5173`
- Production output goes to `dist/`

## Important Files

| What | Where |
| --- | --- |
| Main application | `src/App.vue` |
| Sidebar components | `src/components/` |
| Paper and staff layout calculations | `src/js/paperUtils.js` |
| Interaction state machine | `src/machines/interactionMachine.js` |
| Canvas/event composables | `src/composables/` |
| Shared utilities | `src/utils/` |
| Tailwind entry and custom CSS | `src/css/app.css` |
| Feature tracking | `FEATURES.md` |
| VexFlow implementation notes | `Knowledgebase.md` |

## Code Conventions

- Use Vue 3 Composition API with `<script setup>`
- Keep the codebase in plain JavaScript; do not introduce TypeScript unless explicitly requested
- Prefer existing composables and utilities over adding new ad hoc logic to `App.vue`
- Follow the current code style: `const`, modern ES syntax, small focused helpers

## Styling Rules

- Always inspect both template classes and [`src/css/app.css`](/Users/robertwildling/Desktop/_WWW/_STAFF-PAPER-CREATOR/staff-paper-creator/src/css/app.css) before changing visuals
- Prefer Tailwind utility classes when practical
- Remove redundant hard-coded CSS when a Tailwind equivalent is clearer

## Testing Expectations

- Run `pnpm test` after logic changes
- Run `pnpm build` after build-affecting or rendering changes
- Use browser-based verification for visual or print-sensitive changes
- Staff paper print output is a critical behavior, not a secondary polish item

Current verified baseline:

- `pnpm test` passes with 65 tests
- `pnpm build` succeeds

## VexFlow Notes

- VexFlow 5 option names are camelCase, for example `spacingBetweenLinesPx`
- See `Knowledgebase.md` before changing staff metrics or stave rendering behavior

## Project Context

- IndexedDB preset storage uses the key `staff-paper-creator`
- Multi-system rendering and bracket-group editing are already present in the codebase
- Session-specific branch notes and task status should live in `.claude/` plans, not in this file
