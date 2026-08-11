# Feature Tracking

## Completed Features ✅

### Unreleased — barlines
- [x] Barline styles for the right barline (invisible, tick, single, double,
  final) chosen from an icon row; the outermost stroke sits on the
  single-barline x so switching style never shifts the line
- [x] Tick barline drawn per staff — one spatium long, centred on each staff's
  own top line — instead of running through the gaps between staves. The
  spatium is derived per staff, so a staff with a spatium override gets a tick
  scaled to match
- [x] Invisible barline style, making "nothing except a final bar at the end"
  reachable in one setting
- [x] "Final bar at end of score" toggle, applied to the last system of the
  last page, working independently of the Right barline toggle
- [x] Measures per system: a score-wide total spread across the systems, with
  the remainder going to the earlier ones
- [x] Per-system measure overrides, with a three-way dialog on re-spread
  (Cancel / Keep my overrides / Reset everything) and an always-truthful
  "actual total" readout
- [x] Per-group "Barlines span this group" checkbox, defaulting from connector
  type so existing presets render unchanged
- [x] "Groups only" no longer falls back to a full-height line when no group
  spans barlines; span-mode default flipped to Full score and an explanatory
  hint added so the strict rule is visible rather than mysterious
- [x] Barline geometry extracted from `App.vue` to `src/utils/barlines.js`
  with 29 unit tests that need no canvas
- [x] Reusable `IconPickerRow` component and an optional second action on
  `ConfirmModal`

### Unreleased — design-system overhaul
- [x] Semantic design-token system (`src/css/tokens.css`, 22 required colour
  tokens plus a deliberately unthemed `paper` token) with contrast enforced
  by `src/css/tokens.spec.js`: every text/surface pair meets WCAG AA and
  every control boundary meets 1.4.11, checked in both themes
- [x] `warning` token added for the brackets mid-placement banner (token
  count 21 → 22)
- [x] Light/dark theme with a three-state System / Light / Dark toggle,
  persisted to localStorage and applied before first paint via an inline
  head script, with no flash of the wrong theme
- [x] The staff page stays white in both themes via a dedicated, unthemed
  `paper` token, because it is a print preview and not app chrome; verified
  end-to-end with identical computed backgrounds, identical black
  staff-engraving stroke colour, and identical black marginalia/
  instrument-name text fill under emulated print media in both themes
- [x] Application top bar carrying the quick-format rail toggle, wordmark
  and document summary, zoom controls, theme toggle, Save, and Print
- [x] Typography moved to IBM Plex Sans Variable and IBM Plex Mono on a
  defined type scale, with tabular figures for numeric fields, and a
  font-weight ramp shifted one step lighter than Tailwind's defaults
- [x] Dark palette softened to an anthracite scale rather than near-black;
  solid buttons (accent/success/danger/neutral) invert to a bright fill
  with a dark label in dark mode as a forced consequence of that palette
- [x] Whole app migrated from raw Tailwind colour utilities and hard-coded
  hex values onto the semantic tokens, guarded by an automated palette-guard
  test that fails on any raw colour literal outside `tokens.css`
- [x] Visible keyboard focus rings everywhere: a 2px accent
  `:focus-visible` outline replaces the previous near-invisible 1.2:1
  `!important` outline
- [x] Configuration drawer widened to 440px; it overlays the canvas below
  the 1024px breakpoint and pushes it aside at 1024px and wider (verified:
  `main`'s computed `padding-right` goes from `0px` to `440px` and the page
  frame shifts left by 220px when opened at both 1024×800 and 1600×1000)
- [x] Quick-format rail docked to the window edge instead of floating, and
  closes on Escape
- [x] Sidebar panels rebuilt on an 8pt spacing grid

### v0.2.6
- [x] Safe vertical score-page centering with top-origin overflow behavior at high zoom
- [x] Neutral white-and-black configuration drawer toggle
- [x] Subtle 1px light-gray focus and pressed outlines for buttons

### v0.2.5
- [x] Release documentation for external template structure and connector architecture
- [x] Consent-first Matomo analytics with no tracker load before explicit opt-in
- [x] Equal accept/reject actions, six-month consent renewal, Do Not Track support, and in-app consent withdrawal
- [x] Removal of pre-consent Google Fonts requests in favour of a local system-font stack
- [x] Dead-code, duplicate-utility, CSS, dependency, and repository-artifact cleanup
- [x] Adaptive page-height fitting that preserves requested stave and system counts for every supported paper size and orientation
- [x] Reversible requested/effective spacing controls with constrained-value feedback for spatium, system spacing, and inter-stave spacing
- [x] Fixed popover vertical sliders for numeric layout settings, including 1–40 staves and 0–30 line-unit staff headroom/footroom
- [x] Narrow icon-first Quick Presets drawer with paper, orientation, and stave-count controls
- [x] Responsive configuration drawer, header, and footer controls with both drawers initially closed
- [x] Compact, consistent typography and alignment across actions, accordions, selects, popovers, and mobile layouts

### v0.2.4
- [x] Preset install/uninstall system: built-in templates can be removed from the sidebar and reinstalled via a modal
- [x] IndexedDB `preset-installations` store for tracking installed presets (database version 2)
- [x] Auto-install all built-in presets on first load when no installations exist
- [x] `ConfirmModal` component based on `BaseModal` for uninstall confirmation
- [x] `InstallPresetModal` component with per-item "Install" and "Install All" buttons
- [x] Trash icon on built-in preset cards (gray, red on hover) for uninstalling presets
- [x] "Install presets" button in presets header (hidden when all presets installed)
- [x] Default startup configuration: 12 staves, spread-evenly layout

### v0.2.0
- [x] Sidebar rebuilt as a full-height shell with fixed header, fixed tab bar, scrollable panel body, and fixed footer
- [x] Save, print, and debug actions moved into the sidebar header
- [x] Zoom and render-mode controls moved into mutually exclusive footer drawers
- [x] Single fixed sidebar toggle retained on the main page across open and closed states
- [x] Sidebar sizing and spacing tuned for cleaner desktop and mobile presentation
- [x] Footer drawers and utility buttons visually tightened and de-rounded for a more compact UI
- [x] Canvas / SVG selector condensed into the new sidebar utility workflow
- [x] Reusable sidebar components added for accordions, field rows, toggle rows, steppers, directional margin controls, offset rows, staff symbol panels, staff preset pickers, and staff assignment cards
- [x] `SidebarPanelContent` split into dedicated `Config`, `Marginalia`, and `Presets` panel components
- [x] Shared sidebar input utility classes added to remove repeated Tailwind input styling
- [x] Marginalia field editors converted into a single-open accordion matching the configuration accordion styling
- [x] Staff-side preset search, staff-symbol editing, and axis-offset controls extracted into focused child components
- [x] Page-margin editor normalized onto shared directional controls with unified button/input sizing
- [x] Native number-input spinner controls removed from custom stepper workflows
- [x] Debug frame borders updated to orange dashed outlines for consistency with other debug rendering
- [x] Modal close control switched from a font glyph to an SVG icon
- [x] Saved preset snapshot serialization fixed by cloning staff/system arrays before IndexedDB persistence

### v0.1.7
- [x] Per-staff clef support rendered directly on VexFlow staves
- [x] Per-staff clef selection, annotation, X/Y offset, and scale controls in the UI
- [x] Clef glyph sizing tied to each staff's active spatium instead of a fixed global size
- [x] Per-staff spatium override support with dedicated staff-metrics utilities
- [x] Shared stave-modifier helper introduced for clef and time-signature setup
- [x] Focused unit tests added for staff metrics, clef modifiers, and page-level system spacing
- [x] Presets sidebar reorganized into collapsible folders with single-open accordion behavior
- [x] `My Presets` folder added as the default save destination for user templates
- [x] Empty `x-line Example` presets converted into true empty-stave templates without names, groups, clefs, or barlines
- [x] Built-in chamber and orchestra templates retuned for 80-point page margins and improved first-page fill
- [x] `Regular Orchestra` typography normalized to 18px labels with -2 horizontal offset
- [x] Chamber and orchestra presets updated to use spread layout consistently where page-filling auto spacing is expected
- [x] Page-level auto-spacing now distributes leftover height between systems, not only within systems
- [x] Instrument-name symbol insertion row added for staff and group naming fields
- [x] Brackets and instrument-name panels visually aligned and wording cleaned up

### v0.1.6
- [x] `Space after group` corrected to add vertical space after a group instead of replacing the inter-staff gap inside the group
- [x] Group spacing updates now target the specific group by `id` instead of indirectly by raw `endStaffIndex`
- [x] Shared staff-gap utility module introduced for base gaps, group gap extras, normalization, and sequence generation
- [x] Focused unit tests added for additive group-spacing behavior and explicit-gap interaction
- [x] Large Orchestra preset spacing data cleaned up to avoid doubled family spacing under the corrected gap model
- [x] Group full-name and abbreviation fields aligned to the same `2/3` + `1/3` proportions used in instrument-name editing

### v0.1.5
- [x] Dual VexFlow render backends with live Canvas / SVG switching
- [x] SVG set as the default render mode for the application
- [x] Shared zoom/scaling path for Canvas and SVG rendering
- [x] Removal of the SVG preview border and SVG-specific page chrome artifacts
- [x] Reusable modal shell with `header`, `main`, and `footer` slots
- [x] Dedicated `InfoModal` built on the shared base modal
- [x] Save preset dialog migrated onto the shared modal shell
- [x] Bracket help moved from inline text into a reusable modal workflow
- [x] Icon-based bracket picker with one-row layout and tooltips
- [x] Group cards in the brackets sidebar collapsed by default
- [x] Existing group cards made collapsible with numbered headers
- [x] Group label and abbreviation fields aligned into a shared row layout
- [x] Group start/end staff selectors for editing group reach after creation
- [x] Per-group label offset controls on both X and Y axes
- [x] Per-staff name offset controls on both X and Y axes
- [x] Staff cards made collapsible and collapsed by default on initial load
- [x] Sidebar-hover staff highlight overlay on the rendered page
- [x] Sidebar-hover bracket highlight overlay rendered as a green dashed rectangle in SVG and Canvas
- [x] Custom connector geometry controls exposed for all supported custom variants
- [x] Explicit custom variant selectors for brace, bracket, single-line, and double-line connectors
- [x] Per-group invisible connector option that hides the bracket/brace across all systems
- [x] Group definitions normalized and synchronized as shared score-wide data across all systems
- [x] New groups render on every system instead of only on the first system
- [x] Group updates, deletes, invisibility, and resizing propagate consistently across all systems
- [x] Bracket placement supports multiple groups on the same system without earlier groups blocking stave clicks
- [x] Hit detection can prioritize stave targets over bracket targets during bracket placement
- [x] Bracket creation state machine finalizes the second click correctly
- [x] Bracket creation state resets cleanly after each completed group
- [x] Reactive-clone fix for repeated bracket creation after the first group exists
- [x] System indentation controls moved to Page Settings and shown only when groups exist
- [x] System indentation logic fixed to work even when no instrument or group names are visible
- [x] `Systems per page` renamed to `Number of Systems`
- [x] Page Settings control rows aligned structurally with the system spacing control pattern
- [x] `Spatium` explicitly labeled as the staff-line spacing control
- [x] Instrument Names formatting copy improved with `...or choose custom name`
- [x] Abbreviated instrument-name style default changed from italic to normal
- [x] Default instrument-name and group-name font sizing raised to `24px`
- [x] Default instrument/group name horizontal offset shifted left for clearer bracket clearance
- [x] Large Orchestra template instrument-name first-line size set to `16px`
- [x] Large Orchestra template group-name text sizes set to `16px`
- [x] Piano Solo template group-name font size set to `24px`
- [x] Piano Solo template first-system indentation and group-label offset refined
- [x] Composer / arranger marginalia prefixes vertically aligned more cleanly with their content
- [x] Bracket sidebar terminology cleanup (`Bracket Type`, `System indentations`, improved empty states)
- [x] SVG bracket highlight rendering fixed to draw explicit dashed geometry instead of non-visible `rect(...)` output
- [x] Release implementation plan captured in `.claude/plans/implement-svg-option.md`

### v0.1.4
- [x] Connector renderer registry with native and custom connector variants
- [x] Reusable `custom-brace-v1` with per-instance geometry options
- [x] Reusable custom `SINGLE` and `DOUBLE` vertical-line connectors with explicit offset, thickness, and gap control
- [x] Brackets sidebar renderer controls for native/custom braces and brackets
- [x] Brackets sidebar geometry controls for custom connectors
- [x] Single-staff connector placement and resizing
- [x] Large Orchestra template piano brace using `custom-brace-v1` width `6`
- [x] Large Orchestra template harp braces using `custom-brace-v1` width `8`
- [x] Large Orchestra custom bracket settings with lighter engraved defaults
- [x] New built-in templates for `Piano Solo`, `2 Pianos`, `Voice and Piano`, `Large Orchestra`, and `Regular Orchestra`
- [x] Keyboard templates using group-based labels instead of duplicated per-staff piano labels
- [x] Separate full-name and abbreviated-name visibility controls for both staves and groups
- [x] Group abbreviation field and group text-size control
- [x] Spread-evenly templates loading in true auto-spacing mode
- [x] Spread mode preserving explicit staff and group spacing overrides
- [x] Human-facing staff/group gap model (`gapAfter` and `spaceAfter`) with legacy gap-array fallback
- [x] Instrument and group names positioned relative to rendered staves/connectors
- [x] Desk-list spacing normalization (`1, 2` instead of `1 ,2`)
- [x] Technical documentation for connector architecture, custom connector reuse, and standalone HTML integration
- [x] External template documentation for future JSON-based template import/export

### v0.1.3
- [x] Marginalia show / hide toggle that disables rendering without clearing content
- [x] Shared icon-based text-style toolbar with tooltips
- [x] Multi-select text styling for instrument names
- [x] Multi-select text styling for marginalia content and prefix labels
- [x] Multi-select text styling for bracket group names
- [x] Canvas-rendered underline and strike-through decorations
- [x] Corrected underline gap and strike-through vertical alignment
- [x] Composer moved before lyricist in the marginalia sidebar

### v0.1.2
- [x] Viewport-locked editing shell with no page-level scrolling
- [x] Actual viewport-based canvas sizing using the `#staff-container` region
- [x] Drag-to-pan support for oversized canvas layouts
- [x] Left-edge-safe horizontal overflow handling for oversized pages
- [x] Minimal internal canvas viewport scrollbars
- [x] Two-line format / stave summary below the app title

### v0.0.1
- [x] Staff paper generator with VexFlow 5.0
- [x] Paper size selection (A4, A3, A5, Letter, Legal, Tabloid)
- [x] Portrait and landscape orientation
- [x] Staves per page configuration (presets + custom)
- [x] Barline toggle control
- [x] Staff line spacing (spatium) control (4-20px)
- [x] Print functionality
- [x] Fixed camelCase property name issue (spacingBetweenLinesPx)

### v0.0.2
- [x] 4-direction margin controls with input fields
- [x] Auto-recalculating inter-stave spacing
- [x] Visual margin guides on canvas (blue dashed rectangle)
- [x] Enhanced print functionality with dynamic @page rules
- [x] Unlimited margin values (0 to infinite)

## Planned Complex Features 🚀

### Individual Stave Spacing Controls (HIGH COMPLEXITY)
- [ ] Add interactive buttons/controls on each stave in canvas
- [ ] Store per-stave adjustments (top/bottom/left/right offsets)
- [ ] Implement per-stave offset storage system
- [ ] Create UI for selecting and editing individual staves
- [ ] Add "unset" button to remove individual adjustments
- [ ] Recalculate global spacing while respecting individual offsets
- [ ] Update auto-spacing algorithm to account for custom offsets

**Technical Requirements:**
- Canvas interaction system (click detection on staves)
- Per-stave state management (Map or Array of offsets)
- Complex layout recalculation:
  - When top/bottom offset changed: only affect adjacent stave
  - When global spacing changed: preserve relative individual adjustments
  - When left/right offset changed: only affect that stave's horizontal position
- Visual indicators for staves with custom spacing
- Interface buttons attached to each stave (floating controls?)

**Implementation Steps:**
1. Add click detection on canvas staves
2. Create stave selection state
3. Show floating control panel for selected stave
4. Implement per-stave offset storage (Map<staveIndex, offsets>)
5. Update rendering to apply individual offsets
6. Modify calculateStaffConfig to respect individual adjustments
7. Add visual indicators (different color for modified staves?)
8. Implement "unset" functionality
9. Test edge cases (many adjustments, extreme values, etc.)

## Future Enhancements 💡

### Version 0.0.3+ Ideas
- [ ] Additional paper sizes (custom dimensions)
- [ ] Line thickness options
- [ ] Save/load configurations (localStorage or JSON export)
- [ ] PDF export (direct download without print dialog)
- [ ] Undo/redo functionality
- [ ] Keyboard shortcuts
- [ ] Dark mode
- [ ] Staff templates library
- [ ] Measure lines and bar numbering
- [ ] Custom staff labels

## Known Issues 🐛
- None currently identified

## Notes 📝
- VexFlow 5.0 uses camelCase property names
- Complete stave-box height: `(4 visible intervals + spaceAboveStaffLn + spaceBelowStaffLn) × spatium`
- Minimum spacing constraint: `max(5px, staffHeight × 0.2)`
- Spread mode: preserves explicit staff/group gaps and distributes only the remaining vertical space
- Adaptive fitting keeps requested staff/system counts intact and reduces effective gaps or staff metrics only when the available page height requires it
- `spaceAboveStaffLn` and `spaceBelowStaffLn` are part of each stave's reserved height; `interStaveSpacing` is additional space between complete stave boxes
- Align-top mode: fixed spacing from top margin
- Native VexFlow brace width is hardcoded internally; the custom connector path exists to avoid patching VexFlow directly
- Connector variants are selected per group through `connectorType`, `connectorVariant`, and `connectorOptions`
- External templates should prefer `staves[].gapAfter` and `groups[].spaceAfter` over raw `layout.customStaffGaps`

---
Last Updated: 2026-08-07
