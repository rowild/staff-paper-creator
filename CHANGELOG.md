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

## [Unreleased]

### Planned Features
- Additional paper sizes
- Margin controls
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
