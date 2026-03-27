# Feature Tracking

## Completed Features ✅

### Current Workspace
- [x] Release documentation for external template structure and connector architecture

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

### UI Improvements (In Progress)
- [ ] Fix sidebar toggle position (move to right or adjust placement)
- [ ] Improve layout: one row per control (Barlines, Alignment, Spatium)
- [ ] Move Print button outside sidebar, next to toggle button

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
- [ ] Staff type selection (treble, bass, percussion clefs)
- [ ] Save/load configurations (localStorage or JSON export)
- [ ] PDF export (direct download without print dialog)
- [ ] Multiple page support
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
- Staff height formula: `(5 + 4) × spatium = 9 × spatium`
- Minimum spacing constraint: `max(5px, staffHeight × 0.2)`
- Spread mode: preserves explicit staff/group gaps and distributes only the remaining vertical space
- Align-top mode: fixed spacing from top margin
- Native VexFlow brace width is hardcoded internally; the custom connector path exists to avoid patching VexFlow directly
- Connector variants are selected per group through `connectorType`, `connectorVariant`, and `connectorOptions`
- External templates should prefer `staves[].gapAfter` and `groups[].spaceAfter` over raw `layout.customStaffGaps`

---
Last Updated: 2026-03-27
