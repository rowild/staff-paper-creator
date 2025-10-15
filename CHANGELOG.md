# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

[0.0.1]: https://github.com/rowild/paper-formats-with-css/releases/tag/v0.0.1
