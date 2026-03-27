# Release 0.1.0

Date: 2026-03-27

## Overview

This release is the first substantial feature expansion after the initial `0.0.x` groundwork. The application has moved from a basic single-page staff-paper generator into a much broader score-layout tool with:

- built-in score templates
- browser-saved presets
- multi-system and multi-page layout
- configurable barline span behavior
- per-staff and per-group vertical spacing controls
- dedicated marginalia editing
- improved sidebar navigation and scrolling

It also includes a significant amount of VexFlow-specific research and one exploratory OSMD planning note.

## Version Change

- Previous version: `0.0.3`
- New version: `0.1.0`
- Reason for minor bump:
  - many new user-facing capabilities
  - new persisted data structures
  - new preset system
  - large layout/rendering changes

## Detailed Change Summary

### 1. Presets and Template Infrastructure

New preset infrastructure was added to support both built-in templates and user-saved browser presets.

Files:
- `src/utils/builtInPresets.js`
- `src/utils/presetStorage.js`
- `src/components/SavePresetDialog.vue`

Capabilities:
- built-in examples for different staff counts
- ensemble templates such as:
  - String Orchestra
  - Classical Orchestra
  - chamber groups such as string quartet/quintet and woodwind quintet
- template-driven initial marginalia defaults
- browser-local save/load through IndexedDB
- saved preset list with timestamps

Data model impact:
- preset payload now stores paper, layout, instrument-name settings, marginalia, staves, and systems
- systems are stored explicitly, which supports multi-system rendering and future system-specific editing

### 2. Multi-System Layout and Pagination

The rendering model was expanded from a single vertical staff stack to repeated systems on the same page and, when needed, on additional canvases/pages.

Main behavior:
- configurable `Systems per page`
- configurable `System spacing`
- automatic creation of page 2, page 3, and so on when the requested systems do not fit on one page
- overflow pages are rendered as separate canvases placed to the right in the editor and as separate pages in print

Important internal change:
- layout code now reasons about page slots for systems instead of assuming one full-page system

Known limitation:
- the bracket interaction/editing model is not yet page-aware; rendering is multi-page, editing is still effectively centered on the first page/system interaction path

### 3. Barline and Connector Behavior

The barline model was substantially refined.

New behavior:
- left and right barlines are controlled independently
- the left thin full-score barline can span the entire system
- the right barline can be configured to draw:
  - through groups only
  - through the full score

Connector geometry adjustments:
- the thin full-score left barline sits directly on the staff start
- thicker bracket/brace connectors remain offset with a visible gap
- small pixel-level tuning was applied to the bracket/brace horizontal offset

Important note:
- after regressions during clef work, the right barline was explicitly restored to the staff end position

### 4. Staff and Group Spacing Controls

Vertical spacing is now controlled at several levels:

- global inter-staff spacing / auto spacing
- per-staff `Space after staff`
- per-group `Space after group`
- even distribution mode via `Spread staves evenly`

Behavior details:
- group spacing writes to the same underlying gap override that affects the final staff in that group
- staff/group spacing therefore stays synchronized when they target the same gap
- `Spread staves evenly` is now authoritative:
  - it sets all custom gap overrides to zero while active
  - it locks the per-staff/per-group controls
  - it restores the previous values when turned off
- a reset action was added to clear all custom gap overrides

Why this matters:
- the earlier implementation allowed custom overrides to silently defeat even spreading
- the new implementation makes that interaction explicit and predictable

### 5. Instrument Metadata and Repeated-System Naming

Instrument handling became more structured.

Files:
- `src/utils/instruments.js`
- `src/utils/instruments.spec.js`

New capabilities:
- built-in instrument preset catalog
- abbreviation lookup
- fuzzy-ish preset matching and autocomplete support
- default-clef inference by instrument family/type

Layout behavior changes:
- only the first system may use full instrument names
- later systems automatically use abbreviations
- left indentation for later systems is calculated from those abbreviations

This matters for orchestral templates because repeated systems should consume less left-side width than the opening system.

### 6. Marginalia

Marginalia is now a first-class feature with its own sidebar tab.

Fields:
- title
- subtitle
- lyricist
- composer
- arranger

Placement model:
- title and subtitle form a top block
- lyricist sits below on the left
- composer and arranger sit as a right-side credit block

Controls per field:
- content
- move left/right
- move up/down
- font family
- text size
- alignment where applicable

For prefixed fields:
- lyricist, composer, and arranger prefixes have independent controls for:
  - prefix text
  - prefix font
  - prefix size
  - prefix offsets

Rendering behavior:
- empty fields are hidden
- first-page system layout is pushed downward to avoid overlapping the marginalia area
- optional debug borders can show:
  - the marginalia frame
  - system frames

Template behavior:
- for built-in templates:
  - title defaults to the template name
  - subtitle defaults to `2026`
  - lyricist/composer/arranger content defaults to `unknown`

### 7. Sidebar and Top-Level UI Layout

The sidebar was refactored from a single stacked configuration drawer into a tabbed interface:

- Configuration
- Marginalia
- Presets

UI behavior:
- tab ribbon scrolls horizontally
- tab ribbon supports mouse drag and touch drag
- the content area below the ribbon is a real flex scroll region

This resolved two practical issues:
- the user can reach controls at the bottom of long panels
- the main configuration content no longer has to compete with preset and marginalia controls in one very long column

### 8. Page Geometry and Main-Canvas Layout

Several layout defaults and viewport behaviors changed.

Defaults:
- margins now default to `80` on all sides

Main viewport behavior:
- the main area now uses a vertical flex layout
- the canvas section itself fills the available browser height
- this replaces the earlier approach where only an inner canvas wrapper had a `maxHeight: calc(100vh - offset)`

Top UI refinements:
- top-right action buttons were moved upward and made smaller
- app title was tightened and repositioned
- subtitle under the app title was removed
- zoom controls were moved higher/right and made smaller
- zoom preset buttons were adjusted from square buttons to shorter buttons aligned to the slider control

### 9. VexFlow and OSMD Documentation

Two documentation additions were made during this cycle.

1. `/.claude/documentation/vexflow-docu.md`

Purpose:
- detailed VexFlow research focused on orchestral score layout
- especially barlines, brackets, braces, and connector handling

2. `/.claude/plans/osmd-usage.md`

Purpose:
- evaluate whether OpenSheetMusicDisplay is a better fit for predefined Dorico/MusicXML templates
- record a realistic assessment of where OSMD helps and where it does not replace custom interaction work

## Files Added

- `.claude/documentation/vexflow-docu.md`
- `.claude/documentation/release-0.1.0.md`
- `.claude/plans/osmd-usage.md`
- `src/components/SavePresetDialog.vue`
- `src/utils/builtInPresets.js`
- `src/utils/instruments.js`
- `src/utils/instruments.spec.js`
- `src/utils/presetStorage.js`

## Major Files Modified

- `src/App.vue`
- `src/components/BaseSidebar.vue`
- `src/components/BracketsSidebar.vue`
- `src/css/app.css`
- `CHANGELOG.md`
- `CLAUDE.md`
- `package.json`
- `package-lock.json`

## Verification

The following checks were run on the current state:

- `npm test`
- `npm run build`

At the time of release packaging:
- tests pass
- production build passes
- Vite still emits the existing large-chunk warning

## Known Limitations and Honest Current State

### Clefs

Clef controls exist in the UI and are stored in staff data, but clef rendering is currently disabled from the stave render path.

Reason:
- several attempted fixes caused regressions in visual alignment and barline geometry
- the current release keeps the controls/data path but leaves rendering off to avoid shipping broken stave starts

Practical implication:
- clef/time-signature controls are not in the same maturity state
- time-signature support remains in the data/render path, but the clef side is intentionally incomplete

### Multi-Page Bracket Editing

Rendering supports additional pages/canvases for overflow systems, but bracket editing is not yet fully page-aware.

Practical implication:
- page overflow renders correctly
- editing interactions still need another pass to become truly system/page scoped

## Recommended Next Steps

Based on the current state, the next logical work items are:

1. Reintroduce clef rendering with a stable, staff-relative placement model.
2. Finish system/page-aware bracket editing.
3. Consider splitting `src/App.vue` further now that it contains presets, marginalia, multi-system layout, rendering, and top-level UI state.

