# Instrument Names Feature - Implementation Plan

## Research Summary

### VexFlow Capabilities

VexFlow **natively supports** adding text labels to staves via:

1. **`Stave.setText(text, position, options)`** — High-level API
   - `text`: The string to display
   - `position`: Uses `StaveModifier.Position` enum (LEFT, RIGHT, ABOVE, BELOW)
   - `options`: Object with `shift_x`, `shift_y`, `justification`

2. **`StaveText` class** — Low-level API (created internally by `setText`)
   - Full control over positioning, font, and styling
   - Added via `stave.addModifier(staveText)`

### Position Constants

```javascript
import { StaveModifier } from 'vexflow'

StaveModifier.Position.LEFT   // Instrument names typically here
StaveModifier.Position.RIGHT  // End-of-staff labels
StaveModifier.Position.ABOVE  // Tempo, expression markings
StaveModifier.Position.BELOW  // Lyrics, dynamics
```

### Text Rendering

- VexFlow calculates `x` and `y` coordinates based on position
- For LEFT/RIGHT: Text is vertically centered on the staff
- Supports `shift_x` and `shift_y` for fine-tuning
- Font can be set via `setFont(family, size, weight, style)`

**Conclusion: YES, this feature is fully possible with VexFlow's native API.**

---

## Architecture Analysis

### Current State

The app currently:
- Uses a simple `staffCount` number (e.g., 10 staves)
- All staves are anonymous (no names/identity)
- Staves are rendered in a loop with index-only differentiation

### Required Changes

To support instrument names, we need to shift from:
```javascript
// Current: Just a count
staffCount = 10
```

To:
```javascript
// New: Array of staff definitions
staves = [
  { id: 'staff-1', fullName: 'Violin I', abbreviation: 'Vl. I' },
  { id: 'staff-2', fullName: 'Violin II', abbreviation: 'Vl. II' },
  // ...
]
```

---

## Data Model (As Implemented)

### Staff Definition Object

```javascript
{
  id: string,              // Unique identifier (e.g., 'staff-0', 'staff-1')
  fullName: string,        // "Violin I", "Clarinet in Bb"
  abbreviation: string,    // "Vl. I", "Cl."
  secondLine: string,      // For two-line names: "in Bb"
  secondLineAbbr: string,  // Abbreviated second line: "Bb"
  showName: boolean,       // Whether to display name (default: true)
}
```

### Global Settings for Instrument Names

```javascript
{
  showInstrumentNames: boolean,           // Master toggle
  nameDisplayMode: 'full' | 'abbreviated', // Display mode selector
  autoIndentForNames: boolean,            // Auto-calculate indent from longest name
  nameDistanceSpatium: number,            // Distance from staff in spatium units (default: 1.5)
  instrumentNamesAccordionOpen: boolean,  // UI accordion state
  
  // First line typography
  nameFontFamily: string,    // 'serif' | 'sans-serif' | 'Bravura Text'
  nameFontSize: number,      // In pixels (default: 16)
  nameFontWeight: string,    // 'normal' | 'bold'
  nameFontStyle: string,     // 'normal' | 'italic'
  
  // Second line typography
  secondLineFontFamily: string,  // 'serif' | 'sans-serif' | 'Bravura Text'
  secondLineFontSize: number,    // In pixels (default: 12)
  secondLineFontWeight: string,  // 'normal' | 'bold'
  secondLineFontStyle: string,   // 'normal' | 'italic' (default: 'italic')
  
  // Second line behavior in abbreviated mode
  useSecondLineInAbbr: boolean,    // Show second line when abbreviated
  moveSecondLineToFirst: boolean,  // Combine onto single line when abbreviated
}
```

---

## Edge Cases & Layout Considerations

### 1. Portrait ↔ Landscape Orientation Change

**Problem:** When switching from portrait to landscape:
- Staff width increases
- Staff count may remain the same
- Instrument names should still be visible

**Solution:**
- Names are attached to staves via VexFlow modifiers
- When orientation changes, `drawStaves()` is re-called
- Names are re-rendered at correct positions automatically
- The `config.marginLeft` already provides space; may need to increase

**No "disappearing into nirvana" risk** because:
- Names are part of the staff rendering, not separate floating elements
- They're recalculated on every render

### 2. Very Long Instrument Names

**Problem:** "Clarinet in B-flat (transposing)" is very long

**Solutions:**
1. **Auto-indent:** Measure longest name, add to left margin
2. **Truncation with ellipsis:** For extremely long names
3. **User control:** Manual left margin adjustment already exists

**Implementation:**
```javascript
// Measure text width before rendering
const longestName = staves.reduce((max, s) => 
  Math.max(max, ctx.measureText(s.fullName).width), 0
)
const autoIndent = longestName + 10 // 10px padding
```

### 3. No Staves Defined (Empty State)

**Problem:** User hasn't defined any instrument names yet

**Solution:** 
- Staves default to empty name: `{ fullName: '', abbreviation: '' }`
- If `showInstrumentNames` is true but all names are empty, show nothing
- Alternatively: Show "Staff 1", "Staff 2" as placeholder names

### 4. Changing Staff Count

**Problem:** User increases staves from 4 to 10

**Solution:**
- New staves are added with default empty definitions
- UI allows editing each staff's name
- Staff definitions array grows/shrinks with `staffCount`

**Implementation:**
```javascript
watch(staffCount, (newCount, oldCount) => {
  if (newCount > oldCount) {
    // Add new staff definitions
    for (let i = oldCount; i < newCount; i++) {
      staves.value.push({
        id: `staff-${i + 1}`,
        fullName: '',
        abbreviation: '',
        showName: true,
      })
    }
  } else {
    // Remove excess staff definitions (from end)
    staves.value = staves.value.slice(0, newCount)
  }
})
```

### 5. First System vs Subsequent Systems (Multi-page)

**Problem:** First system shows full names, subsequent show abbreviations

**Current scope:** Single page only (multi-page is Feature 6)

**For now:**
- `nameDisplayMode: 'full'` shows full names
- `nameDisplayMode: 'abbreviated'` shows abbreviations
- `nameDisplayMode: 'auto'` = full (since there's only one "system" per page)

**Future-proofing:**
- When multi-page is added, 'auto' will need page/system context
- Store `isFirstSystem` flag per staff render call

### 6. Name Overlapping Staff Lines

**Problem:** Text might overlap with the staff if positioned poorly

**Solution:**
- VexFlow's `Position.LEFT` places text to the left of the staff start
- Use `shift_x` with negative value to push further left
- The left margin (`marginLeft`) provides the canvas space

### 7. Print Rendering

**Consideration:** Names must appear in print output

**Non-issue:** Since we draw on canvas, and canvas is what gets printed, names will automatically be included.

---

## UI Design

### Configuration Panel Additions

```
┌─────────────────────────────────────┐
│ Configuration                        │
├─────────────────────────────────────┤
│ ...existing controls...              │
│                                      │
│ ┌─ Instrument Names ───────────────┐│
│ │                                  ││
│ │ Show names  [===●===] ON         ││
│ │                                  ││
│ │ Display mode:                    ││
│ │ [Full names        ▼]            ││
│ │                                  ││
│ │ ┌─ Staff Names ────────────────┐ ││
│ │ │ 1. [Violin I    ] [Vl. I   ] │ ││
│ │ │ 2. [Violin II   ] [Vl. II  ] │ ││
│ │ │ 3. [Viola       ] [Vla.    ] │ ││
│ │ │ 4. [Violoncello ] [Vc.     ] │ ││
│ │ │ ...scrollable if many staves ││
│ │ └──────────────────────────────┘ ││
│ │                                  ││
│ │ Auto-indent for names [●]        ││
│ └──────────────────────────────────┘│
└─────────────────────────────────────┘
```

### Staff Name Editor

Each row has:
- Staff number (read-only)
- Full name input (text)
- Abbreviation input (text)
- Optional: "Copy to abbrev" button (auto-abbreviate)

---

## Implementation Steps ✅ ALL COMPLETED

### Phase 1: Data Model ✅

1. [x] Create `staves` ref as array of staff definition objects
2. [x] Sync `staves` array length with `staffCount` (watcher)
3. [x] Add global settings: `showInstrumentNames`, `nameDisplayMode`
4. [x] Add `secondLine` and `secondLineAbbr` fields for two-line names

### Phase 2: Rendering ✅

5. [x] Custom canvas 2D text rendering (more flexible than VexFlow's text API)
6. [x] In `redrawStaffPaper()`, draw names using native canvas context:
   - Right-aligned text to the left of each staff
   - Vertical centering on staff
   - Configurable distance from staff in spatium units
   - Support for two-line names with separate typography
7. [x] Test rendering with sample names - works correctly

### Phase 3: UI Controls ✅

8. [x] Add "Instrument Names" collapsible accordion in sidebar
9. [x] Add master toggle for `showInstrumentNames`
10. [x] Add dropdown for `nameDisplayMode` (Full names / Abbreviated)
11. [x] Add staff name list with inputs for each staff
12. [x] Add auto-indent toggle
13. [x] Add distance control in spatium units

### Phase 4: Layout Adjustments ✅

14. [x] Calculate longest name width using `computeNameIndent()`
15. [x] Auto-adjust left margin via `effectiveMarginLeft` computed
16. [x] Names stay within canvas bounds

### Phase 5: Polish ✅

17. [x] Add full font configuration:
    - First line: family, size, weight, style
    - Second line: family, size, weight, style
18. [x] Add 40+ preset instrument names (INSTRUMENT_PRESETS)
19. [x] Add auto-abbreviation generator (`generateAbbreviation()`)
20. [x] Test all orientation/paper size combinations ✅
21. [x] Proper watch() configuration for reactive updates

### Bonus Features Added

22. [x] Two-line name support (e.g., "Clarinet" + "in Bb")
23. [x] Second line visibility options in abbreviated mode
24. [x] Move second line to first line option
25. [x] Per-staff preset selector dropdown

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| VexFlow text positioning edge cases | Medium | Low | Test with various name lengths; use shift_x adjustment |
| Performance with many staves | Low | Low | Text rendering is fast; already handle many staves |
| UI complexity | Medium | Medium | Start with simple inputs; enhance later |
| Data persistence (refresh loses names) | High | High | Address in Feature 7 (Save/Load); for now, accept this limitation |

---

## User Decisions (Confirmed)

1. **Empty names:** Show nothing (no placeholder text like "Staff 1")

2. **Preset instruments:** YES — Provide dropdown with common instruments

3. **Font control:** Full control (family, size, weight, style), but **global** (not per-staff)

4. **Auto-abbreviation:** YES — Auto-generate abbreviations from full names

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/App.vue` | Add staves array, UI controls, modify drawStaves() |
| `src/js/paperUtils.js` | Possibly add name width calculation helper |
| `src/css/app.css` | Styles for staff name editor (if needed) |

---

## Estimated Effort

| Phase | Time Estimate |
|-------|---------------|
| Phase 1: Data Model | 30 min |
| Phase 2: Rendering | 45 min |
| Phase 3: UI Controls | 1.5 hr |
| Phase 4: Layout Adjustments | 45 min |
| Phase 5: Polish | 1 hr |
| **Total** | **~4.5 hours** |

---

## Acceptance Criteria ✅ ALL MET

1. ✅ User can toggle instrument names on/off
2. ✅ User can enter full name and abbreviation for each staff
3. ✅ Names render correctly to the left of each staff
4. ✅ Names are included in print output
5. ✅ Switching orientation doesn't cause names to disappear
6. ✅ Long names don't overflow or overlap staves (auto-indent)
7. ✅ Empty names result in no text rendered (no "undefined" or errors)

### Additional Acceptance Criteria (Bonus Features)

8. ✅ Preset instruments can be selected from dropdown
9. ✅ Auto-abbreviation works when typing full name
10. ✅ Two-line names display correctly
11. ✅ Second line typography is independently configurable
12. ✅ Second line visibility toggles work in abbreviated mode
