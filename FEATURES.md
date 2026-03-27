# Feature Tracking

## Completed Features ✅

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

### Current Session
- [x] Hold-to-increment buttons (500ms delay, 100ms repeat)
- [x] Toggleable side drawer for configuration (400px wide)
- [x] Vertical alignment toggle (spread evenly vs align from top)
- [x] Template structure fixes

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
- Spread mode: distributes staves evenly across usable height
- Align-top mode: fixed spacing from top margin

---
Last Updated: 2026-03-27
