# Staff Paper Creator — Agent Guide

Read this file at the start of every session. `CLAUDE.md` and `QWEN.md` are compatibility pointers to this guide; keep shared project instructions here.

## Project Overview

This repository is a printable staff paper generator built around VexFlow rendering in a Vue 3 application. It supports configurable page layouts, multi-page and multi-system staff output, instrument and group labels, bracket/brace editing, built-in and browser-saved presets, Canvas/SVG previews, and browser printing.

## Current Stack

- Vue 3 with the Composition API
- Vite 8
- VexFlow 5
- Tailwind CSS 4
- XState 5
- Vitest 4 with `happy-dom`
- Plain JavaScript (no TypeScript setup)

## Package Manager and Commands

Use `pnpm`, not `npm`. `pnpm-lock.yaml` is the dependency source of truth; do not create or commit `package-lock.json`. Update the pnpm lockfile whenever dependencies change.

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm test
pnpm test:watch
```

The repository declares pnpm 10 in `package.json`.

## App and Build Notes

- Vite uses `src/` as its project root.
- The entry HTML file is `src/index.html`.
- The development server defaults to `http://localhost:5173` when that port is available.
- Production output goes to `dist/`.

## Important Files

| Purpose | Location |
| --- | --- |
| Main application and render flow | `src/App.vue` |
| Sidebar and dialog components | `src/components/` |
| Canvas/event composables | `src/composables/` |
| Paper dimensions | `src/js/paperUtils.js` |
| Staff fitting and effective metrics | `src/utils/staffGapUtils.js`, `src/utils/staffMetrics.js` |
| Interaction state machine | `src/machines/interactionMachine.js` |
| Presets, storage, geometry, and rendering helpers | `src/utils/` |
| Tailwind entry and custom CSS | `src/css/app.css` |
| Feature tracking | `FEATURES.md` |
| VexFlow and implementation notes | `Knowledgebase.md` |
| Release history | `CHANGELOG.md` |

## Code Conventions

- Use Vue 3 Composition API with `<script setup>`.
- Keep the codebase in plain JavaScript unless TypeScript is explicitly requested.
- Prefer existing components, composables, and utilities over adding ad hoc logic to `App.vue`.
- Follow the existing style: `const`, modern ES syntax, and small focused helpers.
- Before changing visuals, inspect both the component's template classes and `src/css/app.css`.
- Prefer Tailwind utility classes when practical; remove redundant hard-coded CSS when a utility is clearer.

## Testing and Verification

- Run `pnpm test` after logic changes.
- Run `pnpm build` after build-affecting or rendering changes.
- Use browser-based verification for visual, Canvas/SVG, or print-sensitive changes.
- Treat printed staff-paper output as critical behavior.

Verified on 2026-08-05: `pnpm test` passes 120 tests in 11 files, and `pnpm build` succeeds. The build currently emits a non-fatal large-chunk warning. Re-run the commands instead of assuming this baseline remains current.

## Domain Notes

- VexFlow 5 option names are camelCase; for example, use `spacingBetweenLinesPx`.
- Read `Knowledgebase.md` before changing staff metrics, stave rendering, connectors, or spacing behavior.
- IndexedDB preset storage uses the database name `staff-paper-creator`; its current schema version is 2 and includes preset-installation tracking.
- Matomo analytics must remain gated behind explicit consent through `src/utils/analyticsConsent.js`; never load tracking before opt-in.
- Multi-system rendering and score-wide group synchronization already exist. Preserve propagation across repeated systems when editing group behavior.
- Page-height fitting preserves the requested staff and system counts. Requested spacing values remain the source of truth while render plans expose smaller effective values when the page constrains them; preserve that reversible relationship.
- Keep durable feature status in `FEATURES.md`, implementation knowledge in `Knowledgebase.md`, and release-facing changes in `CHANGELOG.md`.
- Store task-specific plans and walkthroughs under `.claude/`, not in this guide.

## Project Commands

The following commands are repository workflows. Follow every step in order and stop for user direction if a required file is missing, repository state is unexpected, or a command fails.

### `/finPatch` — Finish a Patch Release

Run this workflow when the user invokes `/finPatch` or says “finish patch”.

1. Increment the patch version.
   - Read the `version` in `package.json` and increment only its patch segment (for example, `0.2.4` to `0.2.5`).
   - Stop if `package.json` or a valid version is missing.
   - Write the new version and read the file again to verify it.

2. Update `CHANGELOG.md`.
   - Require an existing `## [Unreleased]` section; stop if it is absent.
   - Leave a fresh, empty `## [Unreleased]` section at the top.
   - Move the previous Unreleased content beneath a new `## [<new-version>] - <YYYY-MM-DD>` heading using today's date.
   - Preserve every older release section; do not replace or remove the version heading that previously followed Unreleased.

3. Review related documentation.
   - Read `README.md` and update version references or feature lists only when needed.
   - Read `FEATURES.md` and mark newly completed work only when supported by the repository changes.
   - Review relevant files in `.claude/plans/` and mark completed checkpoints when appropriate.
   - Do not force documentation changes when nothing needs updating.

4. Review and prepare the commit.
   - If `pnpm test` and `pnpm build` have not run recently in the session, suggest running them before committing.
   - Run `git status`, `git diff HEAD`, and `git log -n 3 --format="%B"`.
   - Do not absorb unrelated pre-existing work. Use `git add -A` only when all visible changes belong to the release; otherwise stage the release files explicitly.
   - Propose `release: cut v<new-version>` to the user and wait for confirmation.
   - Do not commit without that confirmation. After approval, run `git commit -m "release: cut v<new-version>"`.

5. Verify the result.
   - Run `git status` and confirm the expected working-tree state.
   - Report the new version, changelog entry, and commit hash.

### `/merge` — Merge the Current Branch into `main`

Run this workflow when the user invokes `/merge` or says “merge”.

1. Verify the working tree.
   - Run `git status` and `git diff HEAD`.
   - If there are uncommitted changes, stop and tell the user to commit or stash them first.

2. Identify the branches.
   - Get the source branch with `git branch --show-current`; the target is `main`.
   - If already on `main`, stop with “Already on main. Nothing to merge.”

3. Check the relationship.
   - Run `git log main..HEAD --oneline`.
   - If it is empty, stop with “No new commits to merge into main.”
   - Show the commits to the user.

4. Refresh remote state.
   - Run `git fetch origin main`.
   - Fetch the source branch only when it has a configured remote/upstream branch.
   - Stop and explain any network or authentication failure.

5. Merge.
   - Switch to `main` and run `git merge <source-branch>`; do not rebase.
   - If conflicts occur, stop immediately, list the conflicted files, and ask the user how to proceed. Never force the merge.

6. Verify the merge.
   - Run `git status` and `git log --oneline -5`.
   - Report the merge summary, merge commit hash when one was created, and working-tree state.

7. Offer remote cleanup separately.
   - Ask before pushing `main` to `origin`; never push without approval.
   - Ask separately before deleting the source branch.
   - With approval, delete it remotely with `git push origin --delete <source-branch>` and locally with `git branch -d <source-branch>`.
