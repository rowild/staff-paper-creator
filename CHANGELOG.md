# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Barline styles for the right barline — invisible, tick, single, double, and
  final (thin + thick) — chosen from an icon row. The outermost stroke sits on
  the same x a single barline uses, so switching style never shifts the line.
- The tick barline is one spatium long and sits centred on each staff's own top
  line — half above, half below — rather than running through the gaps between
  staves, so it is drawn per staff and not per group. The spatium is derived
  from each staff's own height, so a staff with a spatium override gets a
  matching tick.
- The invisible barline draws nothing, which makes "no right barline except a
  final bar at the end" reachable in one setting.
- "Final bar at end of score" toggle: the last system of the last page carries
  a final barline. It works **independently of the Right barline toggle** — the
  end of a piece is its own statement, not a variation on the right barline —
  and replaces the ordinary style on that one system rather than doubling up.
- Measures per system. Type a total into "Spread evenly over the whole score"
  and press Spread; the app divides it across the systems, giving the remainder
  to the earlier ones. Individual systems can be overridden by hand, and the
  panel always shows the actual total rather than the requested one.
- Re-pressing Spread with hand-edited systems present asks whether to keep those
  overrides and share the rest, or reset everything and spread evenly.
- Per-group "Barlines span this group" checkbox. It defaults to on for bracket
  and brace groups and off for single/double-line groups, which reproduces the
  previous behaviour exactly, and it now lets a thin-line group carry barlines
  or a bracket group opt out.
- Reusable `IconPickerRow` component, extracted from the bracket type row so the
  barline style row and future bracket variants share one control.
- `ConfirmModal` accepts an optional second action button. Existing callers are
  unaffected.

- Semantic design-token system (`src/css/tokens.css`) of 22 required colour
  tokens plus a deliberately unthemed `paper` token, with automated WCAG
  contrast enforcement in `src/css/tokens.spec.js`: every text/surface pair
  meets AA (4.5:1) and every control boundary meets 1.4.11 (3:1), in both
  themes.
- A `warning` token (amber, `#92400e` light / `#fcd34d` dark) for the
  brackets mid-placement banner, which previously borrowed the accent colour
  for lack of a dedicated one.
- Light/dark theme toggle (System / Light / Dark), applied before first
  paint by an inline head script so there is no flash of the wrong theme,
  and kept in sync afterward by `useTheme`.
- An application top bar (`TopBar.vue`) carrying the quick-format rail
  toggle, wordmark and document summary, zoom controls, theme toggle, Save,
  and Print, replacing the previous sidebar-header placement for those
  actions.
- A palette guard (`paletteGuard.spec.js`) that fails the build if a raw
  Tailwind colour utility or a raw CSS colour literal (hex, `rgb()`,
  `hsl()`, `oklch()`, `oklab()`, `lch()`, `lab()`, `hwb()`, `color()`) shows
  up anywhere outside `tokens.css`.
- A small WCAG contrast-math utility (`src/utils/contrast.js`) backing the
  token tests.

### Changed

- **"Groups only" now means exactly that.** Previously, if no group existed at
  all, the right barline quietly fell back to a full-height line. That fallback
  is gone: no group, no barline. The old behaviour meant adding your *first*
  bracket silently deleted barlines from every staff outside it.
- **The barline span default is now "Full score"** (was "Groups only"). Without
  this, a bracket-free sheet would draw nothing when the right barline is
  switched on, which reads as a broken toggle. Presets that saved a span mode
  explicitly are unaffected.
- When "Groups only" is selected and no bracket is set to span barlines, the
  sidebar now explains why nothing is drawn and names both ways forward.
- "Right barline span" is relabelled "Barline span", since measure dividers use
  the same setting.
- Barline geometry moved out of `App.vue` into `src/utils/barlines.js`, covered
  by unit tests that need no canvas.
- Typography moved to IBM Plex Sans Variable and IBM Plex Mono on a defined
  type scale (11px–22px); numeric fields now use tabular figures.
- The font-weight ramp is remapped one step lighter than Tailwind's
  defaults (light 250, normal 300, medium 400, semibold 500, bold 600), so
  every existing `font-medium` / `font-semibold` utility renders thinner
  without any template changes.
- The dark palette was softened to an anthracite scale (surface `#2a2f38`,
  surface-muted `#333945`, surface-sunken `#22262e`) instead of near-black,
  and light-mode ink softened from near-black to `#232b36`.
- Solid buttons (accent, success, danger, neutral) invert in dark mode:
  bright fill with a dark label, rather than a white label on a bright
  fill. This is a forced consequence of the anthracite surface, not a
  stylistic choice — no single fill colour can be both a legible white-text
  background and 3:1-distinct from a `#2a2f38` surface at the same time.
- Every component migrated from raw Tailwind colour utilities and
  hard-coded hex values onto the semantic tokens (400+ call sites across
  `src/`).
- The configuration drawer widened to 440px. It overlays the canvas without
  displacing it below the 1024px breakpoint, and pushes the canvas aside
  (via `padding-right` on `<main>`) at 1024px and wider — verified live:
  opening it at 1024×800 takes `main`'s computed `padding-right` from `0px`
  to `440px` and shifts `.staff-page-frame` from `x:258.9` to `x:38.9`; at
  1600×1000 the frame shifts from `x:497.4` to `x:277.4`. Below 1024px
  (checked at 900px) `padding-right` stays `0px` and the drawer overlays
  instead.
- The quick-format rail is docked to the window edge instead of floating,
  and pushes the main content rather than overlapping it (a genuine flex
  sibling of `<main>`, unlike the drawer above, which is absolutely
  positioned and pushes only through `<main>`'s padding).
- Sidebar panels rebuilt on an 8pt spacing grid.

### Fixed

- Focus rings are now visible everywhere. The previous rule forced
  `outline: 1px solid #e5e7eb !important` on every button — 1.24:1
  contrast against white, effectively invisible — and its `!important`
  suppressed any real focus ring underneath. It is replaced by a 2px
  `var(--color-accent)` outline on `:focus-visible` only, measuring
  5.50–7.20:1 against the three app-chrome surfaces (`surface`,
  `surface-muted`, `surface-sunken`) in both themes, recomputed directly
  against the current `tokens.css` values with `src/utils/contrast.js`.
- The staff page (the print preview) now stays white in both themes. An
  early token migration mechanically turned `.staff-page-frame`'s
  `bg-white` into `bg-surface`, which would have rendered the printed page
  anthracite in dark mode; it now uses a dedicated, deliberately unthemed
  `--color-paper` token (`#ffffff`, with no `.dark` override) instead.
  Verified end-to-end for this release: identical computed backgrounds,
  identical black (`rgb(0, 0, 0)`) staff-engraving stroke colour, and
  identical black (`rgb(0, 0, 0)`) marginalia/instrument-name text fill
  between light and dark themes under emulated print media.
- A redundant configuration-drawer toggle was removed when the app shell
  was reworked around the new top bar (`a8ade4d`). Before that commit, a
  second `position: fixed; right: 12px; top: 8px; z-index: 50` button with
  the same "Open configuration" / "Close configuration" label floated
  directly over the drawer's own header region whenever the drawer was
  open; the top bar's drawer toggle is now the only one.
- Stepper hit targets (page-margin directional controls) raised from
  24×24 to 28×28.
- A toggle-switch track (e.g. the "Show names" switch) failed WCAG 1.4.11
  at 1.23:1 light / 1.31:1 dark when it was found; it now carries a
  `border-control` border that clears 3:1 in both themes.
- Several dead `hover:` rules removed (states that changed nothing
  visible) across `BracketsSidebar`, `SidebarConfigPanel`,
  `StaffAssignmentCard`, and `App.vue`. (One further instance,
  `TextStyleToggleGroup.vue`'s `hover:border-border-control`, was
  identified but deliberately left in place — cosmetic, and its sibling
  `hover:bg-surface-muted` still gives real feedback.)
- Closed palette-guard bypasses that let raw colour literals through via
  CSS colour functions other than `rgb()`/hex (`oklch()`, `oklab()`,
  `lch()`, `lab()`, `hwb()`, `color()`).

## [0.2.6] - 2026-08-05

### Changed
- Restyled the configuration drawer toggle as a neutral white button with a black icon and subtle gray border.
- Reduced focused and pressed button outlines to a single light-gray pixel and removed the stronger blue focus ring.

### Fixed
- Vertically centered staff-paper pages when they fit inside the score viewport while preserving top-origin scrolling and drag-to-pan when zoom makes them overflow.

## [0.2.5] - 2026-08-05

### Added
- Explicit, consent-gated Matomo tracking for site ID 8 with equal accept/reject choices, Do Not Track support, six-month preference renewal, and a persistent withdrawal/settings control.
- Visitor-facing analytics, cookie, data-processing, and rights information in the consent dialog.
- Unit coverage proving that Matomo is not loaded before consent and that withdrawal requests cookie deletion.
- A narrow, icon-first Quick Presets drawer for orientation, paper size, and a 1–40 stave-count control, with the app version rotated at the drawer base.
- Reusable fixed popover vertical sliders that update the preview immediately without reflowing the surrounding drawer layout.
- Requested-versus-rendered feedback for page-constrained spatium, system spacing, and inter-stave spacing.

### Changed
- Updated all direct dependencies and development dependencies to their latest compatible releases, including Vue 3.5.41, Tailwind CSS 4.3.3, XState 5.32.5, Vitest 4.1.10, and Vite 8.2.0.
- Converted the Vite and Vitest configuration files to explicit ESM and updated the Vite path resolution for native config-loader compatibility.
- Replaced compact plus/input/minus controls with vertical sliders for stave count, systems, system spacing, spatium, staff headroom/footroom, and inter-stave spacing; page margins retain directional steppers.
- Increased staff headroom and footroom controls to a maximum of 30 line units.
- Made vertical layout parameters respond bidirectionally through reversible requested and effective values, preserving user intent when constraints later relax.
- Changed page fitting to preserve the requested number of staves and systems on every supported format and orientation by compressing gaps first and staff geometry only when required.
- Moved the Quick Presets toggle beside the app title, made both drawers initially closed, constrained the mobile configuration drawer to 80% of the viewport, and moved the renamed **Cookies** link into its lower-right footer.
- Normalized compact text sizing and right alignment across action buttons, accordion headings, select fields, modal headings, configuration rows, and responsive header/footer controls.
- Restored consistent square icon controls and flex-centered plus/minus glyphs while keeping readable regular-sized field values.
- Simplified zoom and render-option popovers and gave the active render choices their own button state without a surrounding group border.
- Removed dead paper and geometry helpers, unreachable interaction states, unused composable APIs, stale watchers, debug logging, and redundant connector controls.
- Consolidated serializable cloning, marginalia defaults, coordinate conversion, render-context adapters, connector defaults, and stepper hold-repeat behavior.
- Simplified print CSS, removed obsolete HTML metadata, and replaced external Google Fonts with a local system-font stack.
- Removed the unused Vue Test Utils dependency and its 48-package transitive dependency chain.

### Fixed
- Prevented A5, B-series, Letter, Legal, Tabloid, and other constrained layouts from silently dropping requested staves or letting the final stave collide with the page edge.
- Clarified that `0px` inter-stave spacing means no extra gap beyond each stave's requested headroom and footroom, which still contribute visible separation.
- Kept effective layout values synchronized after changing stave count, system count, page format, orientation, margins, or related spacing controls.
- Prevented slider popovers from displacing nearby fields and corrected mobile header/footer rules that stacked buttons or allowed the Cookies control to cover view utilities.
- Aligned Number of Systems and System indentations values with the other right-aligned configuration controls and normalized spacing below the inter-stave label.

### Security
- Removed tracked machine-specific settings, an obsolete settings backup, and a plaintext MCP credential file; local versions of those files are now ignored.
- Removed pre-consent requests to Google Fonts and prevented Matomo script or tracking requests before explicit opt-in.

## [0.2.4] - 2026-04-06

### Added
- Preset install/uninstall system: built-in templates can be hidden from the sidebar and reinstalled via a modal.
- `ConfirmModal` component based on `BaseModal` for uninstall confirmation dialogs.
- `InstallPresetModal` component listing uninstalled presets with per-item "Install" and "Install All" buttons.
- Trash icon button on each built-in preset card (gray, turns red on hover) to uninstall presets.
- "Install presets" button in the presets panel header (hidden when all presets are installed).
- IndexedDB `preset-installations` store to track which built-in presets are installed (database version bumped to 2).
- Auto-install all built-in presets on first load when no installations are recorded.

### Changed
- Default startup configuration changed from 4 staves to **12 staves** with spread-evenly layout enabled.
- Added `12` to the staff count preset options.
- Built-in preset folders now only show presets that are currently installed.
- Uninstalling an active preset clears the active preset selection while keeping the rendered staff data.
- `CHANGELOG.md` now documents the preset handling and install/uninstall workflow.

### Changed (technical)
- Database version bumped from `1` to `2` with automatic migration for existing installations.
- New utility functions in `presetStorage.js`: `getInstalledPresetIds`, `installPreset`, `uninstallPreset`, `installAllPresets`.
- Preset install/uninstall state provided through sidebar panel context.

## [0.2.3] - 2026-03-31

### Added
- Quick-format bar between the sidebar header and tab ribbon with one-click buttons for A3, A4, A5, B3, B4, B5, Letter, Legal, and Tabloid paper sizes.
- B3, B4, and B5 paper sizes added to `PAPER_SIZES` in `paperUtils.js`.
- Orientation toggle icon button in the sidebar header (leftmost position) — switches between portrait and landscape with a tooltip indicating the current state.
- `QuickFormatBar` component that injects `selectedPaperSize` from the sidebar panel context.
- `#format-bar` named slot in `BaseSidebar` for injecting the quick-format bar between header and tabs.
- Presets panel accessible via a tab-styled "Presets" button in the sidebar footer (left side, separated from zoom/render controls by `justify-between`).
- `strokeDashedRect` helper that draws a rectangle as four explicit path segments so that `stroke-dasharray` is respected in VexFlow's SVG context.

### Changed
- Removed "Presets" from the tab ribbon; it now lives as a toggle button in the footer.
- Debug overlay and frame border rects now use `strokeDashedRect` instead of `strokeRectOnContext`, fixing a bug where dashes were silently ignored in SVG render mode.
- Debug overlay staff-height rect colour changed from solid blue to dashed orange, consistent with the page margin and system border style.

### Fixed
- Dashed orange style not appearing on debug overlay and frame border rects in SVG mode — `strokeRect` on VexFlow's SVG context creates a `<rect>` element that bypasses `stroke-dasharray`; replaced with explicit path drawing.

## [0.2.2] - 2026-03-31

### Changed
- Updated `xstate` from 5.29.0 to 5.30.0.

## [0.2.1] - 2026-03-31

### Changed
- Renamed project from `paper-formats-vexflow` to `staff-paper-creator` across all documentation, configuration, and internal references.
- Updated IndexedDB database name from `paper-formats-vexflow` to `staff-paper-creator`.

## [0.1.4] - 2026-03-27

### Added
- A connector renderer registry in `src/utils/connectors.js` so native VexFlow connectors and app-defined custom connectors can coexist.
- A reusable `custom-brace-v1` connector variant with a per-group options API (`width`, `lineWidth`, `flare`, `waist`, `inset`, `fill`, `stroke`, `xShift`).
- Reusable custom vertical-line connector variants for `SINGLE` and `DOUBLE` groups with explicit line width, offset, and double-line gap control.
- Group-level connector metadata (`connectorVariant` and `connectorOptions`) in built-in presets and normalized system-group data.
- Brackets sidebar controls for choosing connector renderers and tuning custom brace/bracket geometry per group.
- Separate full-name and abbreviated-name visibility controls for both staff labels and group labels.
- Group-level abbreviation and text-size controls in the brackets sidebar.
- Single-staff connector placement support so brackets, braces, and vertical lines can target one staff only.
- New built-in templates for `Piano Solo`, `2 Pianos`, `Voice and Piano`, `Large Orchestra`, and `Regular Orchestra`.
- External template documentation in `.claude/documentation/external-templates.md`, including JSON examples for human-authored templates.
- Extended technical documentation and copy-paste examples for the custom connector architecture and standalone reuse outside the Vue app.

### Changed
- Spread-evenly templates now load in true auto-spacing mode by default by pairing `verticalAlignment: 'spread'` with `interStaveSpacing: -1`.
- Spread-evenly layout now preserves explicit staff and group gap values and distributes only the remaining vertical space automatically.
- Staff spacing is now modeled with human-facing `gapAfter` values on staves and `spaceAfter` values on groups, with `customStaffGaps` retained only as a legacy/internal fallback.
- Instrument-name and group-name positioning now follows the rendered staff and connector geometry instead of relying on a fixed page-left anchor.
- Group property edits now synchronize across repeated systems rather than only mutating the currently selected system.
- Built-in templates now use group-level naming for keyboard and harp brace groups where appropriate, with hidden per-staff labels on those paired staves.
- Built-in connector defaults now favor custom connectors where they are visually superior, while keeping native braces for the keyboard templates that explicitly need them.
- The `Large Orchestra` template now uses merged desk labels (`Flute 1, 2`, `Oboe 1, 2`, `Horns 1, 3`, etc.), custom orchestral brace/bracket settings, explicit section gaps, and A3 spread layout defaults.
- The `Voice and Piano` template now uses a single-line voice connector, native piano brace, group-based piano naming, and larger name typography.
- The Brackets sidebar now shows single-staff groups as `Staff N` instead of `Staves N – N`.

### Fixed
- Presets and templates that requested spread-evenly layout no longer show the spread toggle as active while still rendering manual spacing.
- Group abbreviation rendering no longer crashes on repeated systems because the connector/name render loop now defines its display mode correctly.
- Clicking the same staff twice to create a single-staff connector now works reliably because the staff hit region extends into the left gutter near the preview connector.
- System indentation now moves group and instrument names with the rendered system instead of leaving them visually pinned to the page.
- Group abbreviated-name visibility now affects repeated systems consistently because group edits are propagated across all system definitions.
- Custom bracket line width now renders at the requested thickness because the custom connector renderers use VexFlow-aware canvas line-width setters.
- Desk-number spacing is normalized to `1, 2` instead of `1 ,2` in built-in presets and rendered label text.

## [0.1.3] - 2026-03-27

### Added
- A reusable icon-based multi-select text-style control with tooltips for bold, italic, underline, and strike-through.
- Text-style configuration for instrument names, marginalia content, marginalia prefixes, and bracket group names.
- Canvas-side underline and strike-through rendering for all supported text elements in the page preview.
- A top-level `Show / hide` control in the Marginalia panel so marginalia can be disabled without clearing field content.

### Changed
- The Marginalia sidebar order now places `Composer` before `Lyricist`.
- Instrument-name formatting now uses a shared icon toolbar instead of separate bold/italic dropdowns.
- Marginalia formatting now includes the same shared text-style toolbar for both main text and prefix labels.
- Bracket group names now expose text-style controls in the brackets sidebar.

### Fixed
- Underline rendering now sits below the glyph bounds with a visible gap instead of touching the text.
- Strike-through rendering now passes through the visual middle of the text instead of drawing too high.
- Built-in preset defaults now include the new text-style fields so built-in data and saved preset data keep the same shape.

## [0.1.2] - 2026-03-27

### Added
- Drag-to-pan support for oversized canvas viewports, including vertical and horizontal panning inside the staff display region.
- Overflow-aware canvas alignment that keeps the left edge of oversized staff pages reachable.

### Changed
- The canvas viewport now measures the actual `#staff-container` size instead of relying on a hard-coded window/header offset.
- The app shell is now locked to the viewport height so page-level scrolling is disabled and overflow stays inside the canvas viewport.
- Internal `#staff-container` scrollbars are now minimal: `thin` in Firefox and `1px` in Chrome/WebKit.
- The format summary under the app title now uses two lines:
  - `Format: <paper> <orientation> (<dimensions>)`
  - `Staves: <count>`

### Fixed
- Canvas wrappers now stretch with the available viewport height so the staff paper display uses the maximum available screen space while preserving the bottom gap inside the viewport.
- Oversized canvases no longer become unreachable on the left side when centered content overflows horizontally.

## [0.1.1] - 2026-03-27

### Added
- JS-based tooltips for the main action controls, zoom presets, and sidebar mode tabs.

### Changed
- The main UI now uses Rajdhani as the default application font.
- The top save control now uses a disk icon and relies on a tooltip plus `aria-label` instead of visible button text.
- Documented the pnpm-based project setup in the repository README.

### Fixed
- Removed the old `package-lock.json` from version control so `pnpm-lock.yaml` is the only lockfile source of truth.

## [0.1.0] - 2026-03-27

### Added
- Built-in ensemble and orchestral presets, including templates for string and classical orchestra layouts.
- Browser-saved presets backed by IndexedDB, with a dedicated save dialog and preset browser.
- Multi-system page layout with configurable `Systems per page` and `System spacing`.
- Automatic multi-page canvas rendering when requested systems no longer fit on a single page.
- Dedicated sidebar tabs for `Configuration`, `Marginalia`, and `Presets`.
- Horizontal drag / touch-drag support for the sidebar tab ribbon.
- Marginalia support for title, subtitle, lyricist, composer, and arranger.
- Per-field marginalia controls for content, alignment, font family, text size, and x/y offsets.
- Prefix controls for lyricist, composer, and arranger labels, including independent font and offset settings.
- Marginalia/system frame debug borders.
- Group-level spacing controls (`Space after group`) in the brackets sidebar.
- Staff-level spacing controls (`Space after staff`) in the staff editor.
- Built-in instrument preset lookup with abbreviation autocomplete and default-clef inference.
- Per-staff symbol controls for clef, clef annotation, and time signature.
- VexFlow documentation research saved to `.claude/documentation/vexflow-docu.md`.
- OSMD evaluation notes saved to `.claude/plans/osmd-usage.md`.

### Changed
- Version bumped from `0.0.3` to `0.1.0`.
- Default page margins are now `80` on all four sides.
- Left barline and right barline are now controlled independently.
- The first system draws a full-score left barline spanning all staves, and subsequent systems now do the same when the left barline is enabled.
- Right barlines can now be drawn either per group or across the full score.
- Repeated systems automatically use abbreviated instrument names; only the first system may show full names.
- Instrument-name indentation now distinguishes between the first system and later systems.
- Spread-evenly behavior was inverted to be authoritative:
  - enabling it clears custom staff/group gap overrides temporarily and locks those controls
  - disabling it restores the previous custom spacing values
- Added a reset action for all custom spacing overrides.
- Sidebar scrolling is now handled by a proper flex-based scroll region instead of a fixed viewport-height calculation.
- Main canvas layout now fills the available browser height through flex layout instead of depending on an inner `maxHeight` constraint.
- Top toolbar, app header, zoom controls, and canvas padding were tightened and realigned.
- Left-side connector geometry was tuned so the thin full-score line sits on the stave start while heavy brackets/braces stay offset.

### Fixed
- `Systems per page` now rerenders the layout when changed.
- A reactive clone bug that prevented the systems-per-page counter from changing was fixed.
- Repeated systems now reduce left spacing correctly by measuring abbreviations instead of full names.
- The left full-score barline now persists on systems after the first one.
- The right barline is again drawn at the actual staff end after earlier regressions during clef work.
- Sidebar scroll clipping at the bottom was fixed.

### Technical Details
- Introduced new utility modules:
  - `src/utils/builtInPresets.js`
  - `src/utils/instruments.js`
  - `src/utils/presetStorage.js`
- Added unit coverage for instrument preset matching and default clef inference in `src/utils/instruments.spec.js`.
- Added `src/components/SavePresetDialog.vue` for preset persistence UI.
- Refactored the sidebar to support tabbed panel content and draggable tab navigation.
- Expanded the application state model in `src/App.vue` to include:
  - systems-per-page and system-spacing layout data
  - marginalia field data and prefix data
  - per-staff gap overrides and spacing lock/restore state
  - per-staff symbol metadata
  - preset save/load state

### Known Limitations
- Clef rendering is currently disabled in the stave rendering path. The sidebar still exposes clef controls, but they do not yet affect the rendered page.
- Bracket editing remains effectively first-page only under the current interaction model, even though overflow pages render correctly.

## [0.0.1] - 2025-10-15

### Added
- Staff paper generator with VexFlow 5.0 rendering engine
- Paper size selection (A4, A3, A5, Letter, Legal, Tabloid)
- Portrait and landscape orientation options
- Staves per page configuration (presets: 4, 7, 10, 13, 16, 19, 22, 24 + custom values 1-200)
- **Barline toggle control** - Show/hide barlines at the beginning and end of staves
- **Staff line spacing (spatium) control** - Adjust the vertical distance between the 5 lines within each staff (4-20px)
- Print functionality with browser print dialog integration
- Print-optimized CSS with hidden UI elements
- Responsive layout with Tailwind CSS v4
- Vue 3 reactive interface with Composition API

### Technical Details
- DPI set to 150 for optimal print quality
- Dynamic staff height calculation based on spatium value
- Automatic inter-staff spacing (proportional to staff height)
- Canvas-based rendering with VexFlow
- Named imports from VexFlow 5.0 (ESM compatibility)

### Fixed
- **Critical fix**: Changed `spacing_between_lines_px` to `spacingBetweenLinesPx` (camelCase)
  - VexFlow 5.0 uses camelCase property names (TypeScript convention)
  - Documentation showed snake_case examples (outdated)
  - Property name mismatch caused option to be silently ignored
- VexFlow import method changed from default to named imports
- Staff height calculation updated to match VexFlow's internal formula: `(numLines + spaceAboveStaffLn) × spacingBetweenLinesPx`

### Documentation
- Added comprehensive Knowledgebase.md with VexFlow 5.0 findings
- Documented the camelCase vs snake_case issue
- Added code examples and debugging tips
- Created AGENT.md with project overview and architecture
- Created CLAUDE.md pointing to AGENT.md for AI assistants

### Development
- Vue 3.5.13 with Vite 7.1.9
- VexFlow 5.0.0
- Tailwind CSS 4.1.14
- TypeScript-aware development workflow

## [0.0.3] - 2025-10-15

### Added
- Added a Print button within the configuration drawer mirroring the main print control.

### Changed
- Barlines toggle now defaults to off to prevent barlines until explicitly enabled.
- Vertical alignment toggle now defaults to top alignment for stacked staff layouts.

## [0.0.2] - 2025-10-15

### Added
- **4-direction margin controls** - Independent control for top, right, bottom, and left margins
  - Circular/compass layout with directional arrows (↑ ↓ ← →)
  - +/- buttons for 10px increments
  - **Editable input fields** for direct value entry with auto-update
  - Minimum value: 0px (no lower limit)
  - Maximum value: unlimited (removed previous 200px cap)
- **Visual margin guides** on canvas
  - Light blue dashed rectangle showing content area (inside margins)
  - Makes all four margins clearly visible in real-time
  - Helps visualize margin changes instantly
- **Auto-recalculating inter-stave spacing**
  - When margins change, staves automatically adjust their spacing
  - Maintains configured number of staves on the page
  - Both top and bottom margins always respected
  - No manual inter-stave spacing control needed
- **Enhanced print functionality**
  - Dynamic `@page` rule injection based on selected paper size/orientation
  - Print preview now shows properly formatted pages matching canvas
  - Edge-to-edge printing with zero margins in print mode
  - All UI controls hidden during printing

### Changed
- Removed manual inter-stave spacing control (now automatic)
- Margin controls now start at 0px instead of 10px
- Margin controls have no maximum limit (was 200px)
- Inter-stave spacing now calculated as: `(usableHeight - totalStavesHeight) / (numStaves - 1)`
- Margin labels changed from "XXpx" to descriptive names (Top/Bottom/Left/Right)

### Fixed
- **CRITICAL**: Bottom margin now visually affects layout
  - Visual guides make bottom margin changes clearly visible
  - Inter-stave spacing adjusts when bottom margin changes
  - Bottom margin white space now obvious on canvas
- Print dialog now shows properly formatted A4/Letter/etc. pages
  - Dynamic `@page` size based on user selection
  - Canvas scales correctly for print output
  - Maintains aspect ratio and staff rendering quality

### Technical Details
- Print styles use Vue lifecycle hooks (onMounted/onUnmounted)
- Dynamic style injection for responsive `@page` rules
- Canvas margin guide rendering with `setLineDash([5, 5])`
- Minimum spacing constraint: `max(5px, staffHeight × 0.2)`
- Input fields use `v-model.number` for automatic type conversion

### Documentation
- Updated margin system behavior in user interface
- Added explanatory text: "Adjusting margins automatically recalculates inter-stave spacing"

## [Unreleased]

### Planned Features
- Additional paper sizes
- Line thickness options
- Staff type selection (treble, bass, percussion)
- Save/load configurations
- PDF export
- Multiple page support

---

## Version History Notes

### What Works in v0.0.1
✅ Paper size and orientation selection
✅ Configurable number of staves
✅ Barline show/hide toggle
✅ **Staff line spacing (spatium) control** - Changes vertical distance between the 5 lines
✅ Print functionality
✅ Responsive UI

### Known Issues
- None currently identified

### Breaking Changes
- None (initial release)

---

[0.0.1]: https://github.com/rowild/staff-paper-creator/releases/tag/v0.0.1
